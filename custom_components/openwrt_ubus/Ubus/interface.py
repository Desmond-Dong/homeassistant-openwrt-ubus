"""Client for the OpenWrt ubus API."""
import asyncio
import json
import logging
import time
from typing import Any

import aiohttp

from ..security_utils import redact_sensitive_data

from .const import (
    API_DEF_DEBUG,
    API_DEF_SESSION_ID,
    API_ERROR,
    API_MESSAGE,
    API_SESSION_METHOD_LOGIN,
    API_PARAM_PASSWORD,
    API_PARAM_USERNAME,
    API_RESULT,
    API_RPC_CALL,
    API_RPC_LIST,
    API_RPC_VERSION,
    API_SUBSYS_SESSION,
    API_UBUS_RPC_SESSION,
    API_UBUS_RPC_SESSION_EXPIRES,
    API_SESSION_METHOD_LIST,
    HTTP_STATUS_OK,
    UBUS_ERROR_SUCCESS,
    UBUS_ERROR_PERMISSION_DENIED,
    _get_error_message,
    API_SESSION_METHOD_DESTROY,
)

_LOGGER = logging.getLogger(__name__)


class PreparedCall:
    def __init__(
        self,
        rpc_method: str,
        subsystem: str | None = None,
        method: str | None = None,
        params: dict | None = None,
        rpc_id: str | None = None,
    ):
        self.rpc_method = rpc_method
        self.subsystem = subsystem
        self.method = method
        self.params = params
        self.id = rpc_id


class RPCError(RuntimeError):
    """Custom exception for RPC errors."""

    pass


class Ubus:
    """Interacts with the OpenWrt ubus API."""

    def __init__(
        self,
        url,
        hostname: str,
        username,
        password,
        session: aiohttp.ClientSession,
        timeout,
        verify,
    ):
        """Init OpenWrt ubus API."""
        self.url = url
        self.hostname = hostname
        self.username = username
        self.password = password
        self.session = session
        self.timeout = timeout
        self.verify = verify

        self.debug_api = API_DEF_DEBUG
        self.session_id: str | None = None
        self.session_expire = 0
        self._session_created_internally = False
        self._connect_lock = asyncio.Lock()

    def set_session(self, session):
        self.session = session

    async def logout(self):
        """Clear the current session ID."""
        await self._api_call(
            API_RPC_CALL,
            API_SUBSYS_SESSION,
            API_SESSION_METHOD_DESTROY,
        )
        self.session_id = None
        self.session_expire = 0

    def _ensure_session(self):
        if self.session is None:
            self.session = aiohttp.ClientSession()
            self._session_created_internally = True

    async def _ensure_session_is_valid(self):
        """Ensure session is still valid, serialising reconnect attempts with a lock."""
        # Refresh slightly before the session actually expires so an in-flight
        # call never uses a sid that rpcd has already discarded.
        if self.session_expire <= (time.time() + 15):
            async with self._connect_lock:
                # Double-check: another coroutine may have reconnected while we waited
                if self.session_expire <= (time.time() + 15):
                    await self.connect()

    async def api_call(
        self,
        rpc_method: str,
        subsystem: str | None = None,
        method: str | None = None,
        params: dict | None = None,
    ) -> dict | list | None:
        """Perform API call."""
        await self._ensure_session_is_valid()
        return await self._api_call(rpc_method, subsystem, method, params)

    async def batch_call(self, rpcs: list[PreparedCall]) -> list[tuple[str, dict | list | None | Exception]] | None:
        """Execute multiple API calls in a single batch request."""
        await self._ensure_session_is_valid()
        return await self._batch_call(rpcs)

    async def _batch_call(self, rpcs: list[PreparedCall]) -> list[tuple[str, dict | list | None | Exception]] | None:
        self._ensure_session()

        if not rpcs:
            return []

        # Work on a copy: the session-refresh call is appended below and must
        # not mutate the caller's list.
        rpcs = list(rpcs)

        if rpcs[0].subsystem != API_SUBSYS_SESSION:
            rpcs.append(
                PreparedCall(  # Session list call for getting the session expiration
                    rpc_method=API_RPC_CALL,
                    subsystem=API_SUBSYS_SESSION,
                    method=API_SESSION_METHOD_LIST,
                    rpc_id="refresh_expiration",
                )
            )

        rpc_calls = []
        for rpc in rpcs:
            if rpc.rpc_method == API_RPC_LIST:
                # uhttpd's list request takes an array of object paths (or
                # no params for "list all").  Do not send the session id as a
                # path: it is not an ubus object and only works by accident.
                params: list[Any] = [rpc.subsystem] if rpc.subsystem else []
            else:
                params = [self.session_id or API_DEF_SESSION_ID, rpc.subsystem]
                if rpc.method:
                    params.append(rpc.method)

                if rpc.params:
                    params.append(rpc.params)
                else:
                    params.append({})
            rpc_call = {
                "jsonrpc": API_RPC_VERSION,
                "method": rpc.rpc_method,
                "params": params,
            }
            if rpc.id is not None:
                rpc_call["id"] = rpc.id
            rpc_calls.append(rpc_call)

        response = None
        retries_left = 5
        while retries_left > 0:
            try:
                response = await self.session.post(
                    url=self.url,
                    server_hostname=self.hostname,
                    data=json.dumps(rpc_calls),
                    timeout=self.timeout,
                    verify_ssl=self.verify,
                )
                break
            except asyncio.CancelledError:
                # Task shutdown is a real cancellation: never swallow it.
                raise
            except (aiohttp.ClientConnectionError, asyncio.TimeoutError) as e:
                # Connection reset / request timeout are transient: retry.
                _LOGGER.warning("Connection error when calling API: %s", e)
                retries_left -= 1
                if retries_left == 0:
                    raise ConnectionError(f"Failed to connect to API after multiple attempts: {e}")
                else:
                    _LOGGER.debug("Retrying API call... (%d retries left)", retries_left)
                    await asyncio.sleep(5-retries_left)  # Brief pause before retrying
            except Exception as e:
                _LOGGER.error("Unexpected error when calling API: %r", e)
                raise ConnectionError(f"Unexpected error when calling API: {e!r}")

        if response.status != HTTP_STATUS_OK:
            _LOGGER.warning(
                "Unexpected HTTP status from ubus API: %s", response.status
            )
            return None

        responses = await response.json()

        if self.debug_api:
            _LOGGER.debug(
                'batch call: status="%s" response="%s"',
                response.status,
                redact_sensitive_data(responses),
            )

        # For batch calls, the response is an array of responses.  Match
        # responses back to requests by id when available (falling back to
        # request order for requests without an id) instead of trusting the
        # response array to have exactly the same order as the request.
        if isinstance(responses, list):
            results: list[tuple[str, dict | list | None | Exception]] = []
            request_indices_by_id: dict[Any, list[int]] = {}
            for idx, rpc in enumerate(rpcs):
                if rpc.id is not None:
                    request_indices_by_id.setdefault(rpc.id, []).append(idx)

            used_indices: set[int] = set()
            next_sequential = 0
            for response in responses:
                if not isinstance(response, dict):
                    _LOGGER.debug("Ignoring non-object response entry: %s", response)
                    continue

                response_id = response.get("id")
                request_index = None
                if response_id is not None and response_id in request_indices_by_id:
                    for candidate in request_indices_by_id[response_id]:
                        if candidate not in used_indices:
                            request_index = candidate
                            break
                if request_index is None:
                    while next_sequential < len(rpcs) and next_sequential in used_indices:
                        next_sequential += 1
                    if next_sequential < len(rpcs):
                        request_index = next_sequential
                        next_sequential += 1
                if request_index is None:
                    _LOGGER.debug("Ignoring unexpected extra response entry: %s", response)
                    continue

                used_indices.add(request_index)
                rpc = rpcs[request_index]
                result_id = rpc.id if rpc.id is not None else (response_id if response_id is not None else "")

                def _append_result(_result: dict | list | None | Exception):
                    results.append((result_id, _result))

                if API_ERROR in response:
                    subsystem = rpc.subsystem
                    method = rpc.method
                    error_message = response[API_ERROR].get(API_MESSAGE, "Unknown error")
                    error_code = response[API_ERROR].get("code", -1)

                    # Special handling for permission errors
                    if error_code == -32002 or "Access denied" in error_message:
                        _LOGGER.debug(
                            "Permission denied when calling %s.%s: %s (code: %d) [session_id: %s]",
                            subsystem,
                            method,
                            error_message,
                            error_code,
                            self.session_id,
                        )
                        _append_result(
                            PermissionError(
                                f"Permission denied for {subsystem}.{method}: {error_message} (code: {error_code})"
                            )
                        )
                    else:
                        # General error handling
                        if "not found" in error_message.lower() or error_code == -32000:
                            _LOGGER.debug(
                                "API call failed for %s.%s: %s (code: %d) [session_id: %s]",
                                subsystem,
                                method,
                                error_message,
                                error_code,
                                self.session_id,
                            )
                        else:
                            _LOGGER.error(
                                "API call failed for %s.%s: %s (code: %d) [session_id: %s]",
                                subsystem,
                                method,
                                error_message,
                                error_code,
                                self.session_id,
                            )
                        _append_result(
                            ConnectionError(
                                f"API call failed for {subsystem}.{method}: {error_message} (code: {error_code})"
                            )
                        )
                else:
                    result = response.get(API_RESULT)
                    if rpc.rpc_method == API_RPC_CALL:
                        if isinstance(result, list):
                            if not result:
                                _append_result(None)
                                continue
                            error_code = result[0]
                            error_msg = _get_error_message(error_code)
                            if len(result) == 2:
                                if error_code == UBUS_ERROR_SUCCESS:
                                    _append_result(result[1])
                                elif error_code == UBUS_ERROR_PERMISSION_DENIED:
                                    _append_result(
                                        PermissionError(
                                            f"Permission denied for ubus call "
                                            f"{rpc.subsystem}.{rpc.method} ({error_msg})"
                                        )
                                    )
                                else:
                                    _append_result(
                                        RPCError(
                                            f"API call failed with error code {error_code} ({error_msg}): {result[1]}"
                                        )
                                    )
                            elif len(result) == 1:
                                if error_code == UBUS_ERROR_SUCCESS:
                                    _append_result(None)
                                elif error_code == UBUS_ERROR_PERMISSION_DENIED:
                                    _append_result(
                                        PermissionError(
                                            f"Permission denied for ubus call "
                                            f"{rpc.subsystem}.{rpc.method} ({error_msg})"
                                        )
                                    )
                                else:
                                    _append_result(
                                        RPCError(
                                            f"API call failed with error code {error_code} ({error_msg}): No error message"
                                        )
                                    )
                            else:
                                _append_result(ConnectionError(f"Unexpected API call result format: {result}"))
                        elif isinstance(result, dict) or result is None:
                            # Non-legacy uhttpd endpoints return the ubus
                            # result table directly instead of [code, data].
                            _append_result(result)
                        else:
                            _append_result(ConnectionError(f"Unexpected API call result format: {result}"))
                    else:
                        _append_result(result)

            # The session refresh call is identified by its id, not by its
            # position in the response array.
            refresh_index = next(
                (i for i, (result_id, _) in enumerate(results) if result_id == "refresh_expiration"),
                None,
            )
            if refresh_index is not None:
                session_response = results.pop(refresh_index)[1]
                if isinstance(session_response, Exception):
                    try:
                        raise session_response
                    except (RPCError, PermissionError) as e:
                        _LOGGER.debug("Failed to retrieve session expiration: %s [session_id: %s]", e, self.session_id)
                elif isinstance(session_response, list):
                    raise ConnectionError(f"Unexpected session API response format: {session_response}")
                elif isinstance(session_response, dict):
                    try:
                        expires = int(session_response.get("expires", 0) or 0)
                    except (TypeError, ValueError):
                        expires = 0
                    if expires > 0:
                        self.session_expire = time.time() + expires

            return results
        else:
            raise ConnectionError(f"Unexpected API response format: {responses}")

    async def _api_call(
        self,
        rpc_method: str,
        subsystem: str | None = None,
        method: str | None = None,
        params: dict | None = None,
    ) -> dict | list | None:
        if self.debug_api:
            _LOGGER.debug(
                'api call: rpc_method="%s" subsystem="%s" method="%s" params="%s"',
                rpc_method,
                subsystem,
                method,
                redact_sensitive_data(params),
            )

        results = await self._batch_call(
            [
                PreparedCall(
                    rpc_method=rpc_method,
                    subsystem=subsystem,
                    method=method,
                    params=params,
                ),
            ]
        )
        if not results:
            return None

        _, response = results[0]
        if isinstance(response, Exception):
            raise response

        return response

    def api_debugging(self, debug_api):
        self.debug_api = debug_api
        return self.debug_api

    def https_verify(self, verify):
        self.verify = verify
        return self.verify

    async def connect(self):
        """Connect to OpenWrt ubus API."""
        # Destroy the existing session on rpcd before creating a new one to
        # avoid orphaned sessions accumulating in rpcd memory.
        if self.session_id is not None:
            try:
                await self._api_call(
                    API_RPC_CALL,
                    API_SUBSYS_SESSION,
                    API_SESSION_METHOD_DESTROY,
                )
            except Exception:
                pass  # Best-effort cleanup; ignore errors (session may already be gone)

        self.session_expire = 0
        self.session_id = None

        login = await self._api_call(
            API_RPC_CALL,
            API_SUBSYS_SESSION,
            API_SESSION_METHOD_LOGIN,
            {
                API_PARAM_USERNAME: self.username,
                API_PARAM_PASSWORD: self.password,
            },
        )
        if login and API_UBUS_RPC_SESSION in login:
            self.session_id = login[API_UBUS_RPC_SESSION]
            self.session_expire = time.time() + int(login[API_UBUS_RPC_SESSION_EXPIRES])
        else:
            self.session_id = None

        return self.session_id

    async def close(self):
        try:
            await self.logout()
        except Exception as exc:
            _LOGGER.debug("Error destroying ubus session during close: %s", exc)

        if self.session and not self.session.closed and self._session_created_internally:
            await self.session.close()
            self.session = None
            self._session_created_internally = False