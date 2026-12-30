"""Extended Ubus client with specific OpenWrt functionality."""

import logging
import time

from .Ubus import Ubus
from .Ubus.interface import PreparedCall
from .const import (
    API_METHOD_EXEC,
    API_RPC_CALL,
    API_RPC_LIST,
    API_PARAM_CONFIG,
    API_PARAM_PATH,
    API_PARAM_TYPE,
    API_SUBSYS_DHCP,
    API_SUBSYS_FILE,
    API_SUBSYS_HOSTAPD,
    API_SUBSYS_IWINFO,
    API_SUBSYS_SYSTEM,
    API_SUBSYS_UCI,
    API_SUBSYS_QMODEM,
    API_SUBSYS_RC,
    API_SUBSYS_WIRELESS,
    API_METHOD_BOARD,
    API_METHOD_GET,
    API_METHOD_GET_AP,
    API_METHOD_GET_CLIENTS,
    API_METHOD_GET_STA,
    API_METHOD_GET_QMODEM,
    API_METHOD_INFO,
    API_METHOD_READ,
    API_METHOD_DEL_CLIENT,
    API_METHOD_LIST,
    API_METHOD_INIT,
    API_METHOD_REBOOT,
    API_METHOD_SET,
    API_METHOD_COMMIT,
    DEFAULT_BAN_TIME_MS,
    DEFAULT_DEAUTH_REASON,
)

_LOGGER = logging.getLogger(__name__)

# Interface -> SSID mappings rarely change; refresh them periodically so
# renamed interfaces or changed SSIDs are picked up without an HA restart.
_SSID_MAPPING_CACHE_TTL = 300


class ExtendedUbus(Ubus):
    """Extended Ubus client with specific OpenWrt functionality."""

    def __init__(self, url, hostname, username, password, session, timeout, verify):
        super().__init__(url, hostname, username, password, session, timeout, verify)
        self._interface_to_ssid_cache = {}  # Cache for interface->SSID mapping
        self._interface_to_ssid_cache_time = 0.0

    async def get_interface_to_ssid_mapping(self):
        """Get mapping of physical interface names to SSIDs.

        Tries network.wireless status first (netifd runtime data).
        Falls back to querying iwinfo info for all AP devices when netifd
        fails - this is reliable because iwinfo is the same source used
        to populate the AP sensor entities.

        Keys are stored in both bare form ("phy0-ap0") and with the
        hostapd prefix ("hostapd.phy0-ap0") so lookups succeed in both
        iwinfo and hostapd wireless_software modes.
        """
        # Check cache first
        if self._interface_to_ssid_cache and (
            time.time() - self._interface_to_ssid_cache_time < _SSID_MAPPING_CACHE_TTL
        ):
            return self._interface_to_ssid_cache

        mapping = {}
        primary_permission_error = None
        fallback_permission_error = None

        # --- Primary: netifd runtime status ---
        try:
            result = await self.api_call(API_RPC_CALL, API_SUBSYS_WIRELESS, "status", {})
            if result:
                for _radio_name, radio_data in result.items():
                    if isinstance(radio_data, dict) and "interfaces" in radio_data:
                        for interface in radio_data["interfaces"]:
                            ifname = interface.get("ifname")
                            ssid = interface.get("config", {}).get("ssid")
                            if ifname and ssid:
                                mapping[ifname] = ssid
                                mapping[f"hostapd.{ifname}"] = ssid
                                _LOGGER.debug("Mapped interface %s to SSID %s", ifname, ssid)
        except PermissionError as exc:
            primary_permission_error = exc
            _LOGGER.debug("network.wireless status permission denied: %s", exc)
        except Exception as primary_exc:
            _LOGGER.debug(
                "network.wireless status unavailable (%s), trying iwinfo fallback", primary_exc
            )

        # --- Fallback: iwinfo info for all AP devices (batched) ---
        if not mapping:
            try:
                ap_result = await self.api_call(API_RPC_CALL, API_SUBSYS_IWINFO, API_METHOD_GET_AP)
                ap_devices = self.parse_ap_devices(ap_result)
                ap_info_data = await self.get_all_ap_info_batch(ap_devices)
                for ifname, info in ap_info_data.items():
                    ssid = info.get("ssid") if isinstance(info, dict) else None
                    if ssid:
                        mapping[ifname] = ssid
                        mapping[f"hostapd.{ifname}"] = ssid
                        _LOGGER.debug(
                            "iwinfo fallback: mapped interface %s to SSID %s", ifname, ssid
                        )
            except PermissionError as exc:
                fallback_permission_error = exc
                _LOGGER.debug("iwinfo SSID fallback permission denied: %s", exc)
            except Exception as iwinfo_exc:
                _LOGGER.debug("iwinfo SSID fallback also unavailable: %s", iwinfo_exc)

        if mapping:
            self._interface_to_ssid_cache = mapping
            self._interface_to_ssid_cache_time = time.time()
            return mapping

        if primary_permission_error is not None:
            raise primary_permission_error
        if fallback_permission_error is not None:
            raise fallback_permission_error

        _LOGGER.debug(
            "Could not resolve interface-to-SSID mapping via netifd or iwinfo; "
            "AP entities will use raw interface names as SSID labels"
        )
        return mapping


    async def file_read(self, path):
        """Read file content."""
        return await self.api_call(
            API_RPC_CALL,
            API_SUBSYS_FILE,
            API_METHOD_READ,
            {API_PARAM_PATH: path},
        )
    
    async def file_exec(self, command, params=None):
        """Execute a command through ubus file.exec."""
        return await self.api_call(
            API_RPC_CALL,
            API_SUBSYS_FILE,
            API_METHOD_EXEC,
            {
                "command": command,
                "params": params or [],
            },
        )

    async def get_ethers_mapping(self):
        """Read /etc/ethers file to get MAC to hostname mapping."""
        try:
            result = await self.file_read("/etc/ethers")
            if not result or "data" not in result:
                return {}

            mapping = {}
            for line in result["data"].splitlines():
                line = line.strip()
                if not line or line.startswith("#"):
                    continue

                parts = line.split()
                if len(parts) >= 2:
                    mac = parts[0].upper()
                    hostname = parts[1]
                    mapping[mac] = {
                        "hostname": hostname,
                        "ip": hostname,  # Use hostname as fallback for IP field
                    }
                    _LOGGER.debug("Added ethers mapping: %s -> %s", mac, hostname)

            return mapping

        except PermissionError:
            raise
        except Exception as exc:
            _LOGGER.debug("Error reading /etc/ethers: %s", exc)
            return {}

    async def get_conntrack_count(self):
        """Read connection tracking count from /proc/sys/net/netfilter/nf_conntrack_count."""
        try:
            result = await self.file_read("/proc/sys/net/netfilter/nf_conntrack_count")
            if result and "data" in result:
                # Convert the data to an integer
                return int(result["data"].strip())
            return None
        except PermissionError:
            raise
        except Exception as exc:
            _LOGGER.debug("Error reading connection tracking count: %s", exc)
            return None

    async def get_system_temperatures(self) -> dict:
        """Read system temperature sensors, trying multiple discovery paths.

        Strategy 1 — /sys/class/hwmon/ (standard Linux hwmon):
          Each hwmon* entry is typically a *symlink* on most kernels, not a
          plain directory. The previous implementation skipped all symlinks
          (``entry["type"] != "directory"``), so it silently found nothing.
          We now accept both "directory" and "symlink" entry types.

        Strategy 2 — /sys/class/thermal/ (common on ARM/MIPS routers):
          Qualcomm, MediaTek, and similar SoCs expose temperatures through
          thermal_zone* entries rather than hwmon. Used as a fallback when
          hwmon yields no results.
        """
        hwmon_error = None
        try:
            temperatures = await self._get_hwmon_temperatures()
        except PermissionError as exc:
            hwmon_error = exc
            temperatures = {}
        if not temperatures:
            _LOGGER.debug("No hwmon temperatures found, trying thermal_zone fallback")
            try:
                temperatures = await self._get_thermal_zone_temperatures()
            except PermissionError:
                if hwmon_error is not None:
                    raise hwmon_error
                raise
        if not temperatures and hwmon_error is not None:
            # Both paths yielded no data; surface the hwmon permission error so
            # the data manager can log the ACL hint once.
            raise hwmon_error
        if not temperatures:
            if not getattr(self, "_temp_warning_logged", False):
                _LOGGER.debug(
                    "No temperature sensors found on this device. "
                    "Checked /sys/class/hwmon/ and /sys/class/thermal/."
                )
                self._temp_warning_logged = True
        return temperatures

    async def _get_hwmon_temperatures(self) -> dict:
        """Read temperatures from /sys/class/hwmon/*/temp*_input."""
        try:
            list_result = await self.api_call(
                API_RPC_CALL,
                API_SUBSYS_FILE,
                "list",
                {"path": "/sys/class/hwmon/"},
            )
            _LOGGER.debug("hwmon list result: %s", list_result)
            if not list_result or "entries" not in list_result:
                _LOGGER.debug("hwmon: no entries returned")
                return {}

            temperatures: dict = {}
            for entry in list_result["entries"]:
                if not isinstance(entry, dict):
                    continue
                # /sys/class entries are *symlinks* on most kernels — accept both
                if entry.get("type") not in ("directory", "symlink", "link"):
                    continue

                hwmon_dir = entry.get("name")
                if not hwmon_dir:
                    continue
                hwmon_path = f"/sys/class/hwmon/{hwmon_dir}"

                try:
                    # Read optional name file for a friendly sensor label
                    sensor_name = hwmon_dir  # safe default
                    try:
                        name_result = await self.file_read(f"{hwmon_path}/name")
                    except PermissionError:
                        raise
                    except Exception as exc:
                        _LOGGER.debug("hwmon: could not read %s/name: %s", hwmon_path, exc)
                        name_result = None
                    _LOGGER.debug("hwmon %s/name => %s", hwmon_path, name_result)
                    if name_result and "data" in name_result:
                        friendly_name = name_result["data"].strip()
                        if friendly_name:
                            sensor_name = friendly_name

                    # Discover all temp*_input files in this hwmon directory.
                    temp_files: list[str] = []
                    try:
                        dir_result = await self.api_call(
                            API_RPC_CALL,
                            API_SUBSYS_FILE,
                            "list",
                            {"path": hwmon_path},
                        )
                        if isinstance(dir_result, dict) and isinstance(dir_result.get("entries"), list):
                            for temp_entry in dir_result["entries"]:
                                if not isinstance(temp_entry, dict):
                                    continue
                                temp_name = temp_entry.get("name", "")
                                if temp_name.startswith("temp") and temp_name.endswith("_input"):
                                    temp_files.append(temp_name)
                    except PermissionError:
                        raise
                    except Exception as exc:
                        _LOGGER.debug("hwmon: could not list %s: %s", hwmon_path, exc)

                    if not temp_files:
                        temp_files = ["temp1_input"]

                    for temp_name in sorted(temp_files):
                        temp_path = f"{hwmon_path}/{temp_name}"
                        try:
                            temp_result = await self.file_read(temp_path)
                            _LOGGER.debug("hwmon %s => %s", temp_path, temp_result)
                            if not (temp_result and "data" in temp_result):
                                _LOGGER.debug("hwmon: no data field in temp result: %s", temp_result)
                                continue

                            label = sensor_name
                            if temp_name != "temp1_input":
                                label = f"{sensor_name}-{temp_name[:-len('_input')]}"
                            if label in temperatures:
                                label = f"{label}-{hwmon_dir}"
                            temperatures[label] = int(temp_result["data"].strip()) / 1000.0
                        except PermissionError:
                            raise
                        except Exception as exc:
                            _LOGGER.debug("hwmon: error reading %s: %s", temp_path, exc)

                except PermissionError:
                    raise
                except Exception as exc:
                    _LOGGER.debug("hwmon: skipping %s: %s", hwmon_path, exc)

            return temperatures
        except PermissionError:
            raise
        except Exception as exc:
            _LOGGER.debug("hwmon: error listing /sys/class/hwmon/: %s", exc)
            return {}

    async def _get_thermal_zone_temperatures(self) -> dict:
        """Read temperatures from /sys/class/thermal/thermal_zone*/temp.

        Common on ARM/MIPS SoCs (Qualcomm IPQ, MediaTek MT76xx, etc.).
        Each thermal_zone has a 'temp' file (milli-°C) and an optional
        'type' file with a human-readable label.
        """
        try:
            list_result = await self.api_call(
                API_RPC_CALL,
                API_SUBSYS_FILE,
                "list",
                {"path": "/sys/class/thermal/"},
            )
            _LOGGER.debug("thermal list result: %s", list_result)
            if not list_result or "entries" not in list_result:
                _LOGGER.debug("thermal: no entries returned")
                return {}

            temperatures: dict = {}
            for entry in list_result["entries"]:
                if not isinstance(entry, dict):
                    continue
                zone_name = entry.get("name", "")
                if not zone_name.startswith("thermal_zone"):
                    continue
                # Accept both symlinks and directories (same kernel behaviour as hwmon)
                if entry.get("type") not in ("directory", "symlink", "link"):
                    continue

                zone_path = f"/sys/class/thermal/{zone_name}"
                try:
                    # Read optional type file for a friendly label
                    sensor_name = zone_name  # safe default
                    try:
                        type_result = await self.file_read(f"{zone_path}/type")
                    except PermissionError:
                        raise
                    except Exception as exc:
                        _LOGGER.debug("thermal: could not read %s/type: %s", zone_path, exc)
                        type_result = None
                    _LOGGER.debug("thermal %s/type => %s", zone_path, type_result)
                    if type_result and "data" in type_result:
                        raw_type = type_result["data"].strip()
                        # Append zone index to avoid duplicates (e.g. "cpu-0", "cpu-1")
                        zone_index = zone_name.replace("thermal_zone", "")
                        if raw_type:
                            sensor_name = f"{raw_type}-{zone_index}" if zone_index else raw_type

                    # Read temperature (sysfs thermal ABI is milli-°C)
                    try:
                        temp_result = await self.file_read(f"{zone_path}/temp")
                    except PermissionError:
                        raise
                    except Exception as exc:
                        _LOGGER.debug("thermal: could not read %s/temp: %s", zone_path, exc)
                        temp_result = None
                    _LOGGER.debug("thermal %s/temp => %s", zone_path, temp_result)
                    if temp_result and "data" in temp_result:
                        temp_c = int(temp_result["data"].strip()) / 1000.0
                        if sensor_name in temperatures:
                            sensor_name = f"{sensor_name}-{zone_name}"
                        temperatures[sensor_name] = temp_c
                    else:
                        _LOGGER.debug("thermal: no data field in temp result: %s", temp_result)

                except PermissionError:
                    raise
                except Exception as exc:
                    _LOGGER.debug("thermal: skipping %s: %s", zone_path, exc)

            return temperatures

        except PermissionError:
            raise
        except Exception as exc:
            _LOGGER.debug("thermal: error listing /sys/class/thermal/: %s", exc)
            return {}

    async def get_dhcp_clients_count(self, dhcp_software: str = "dnsmasq"):
        """Count active DHCP clients for dnsmasq or odhcpd."""
        try:
            if dhcp_software == "odhcpd":
                result = await self.get_dhcp_method("ipv4leases")
                if not isinstance(result, dict):
                    return 0
                count = 0
                for device in (result.get("device") or {}).values():
                    if not isinstance(device, dict):
                        continue
                    leases = device.get("leases", [])
                    if isinstance(leases, list):
                        count += len(leases)
                return count

            if dhcp_software == "none":
                return 0

            leasefile = "/tmp/dhcp.leases"
            try:
                uci_result = await self.get_uci_config("dhcp", "dnsmasq")
                if isinstance(uci_result, dict) and "values" in uci_result:
                    values = uci_result["values"]
                    if isinstance(values, dict):
                        first = next(iter(values.values()), {})
                        if isinstance(first, dict):
                            leasefile = first.get("leasefile") or leasefile
            except PermissionError:
                raise
            except Exception as exc:
                _LOGGER.debug("Could not read dnsmasq leasefile setting: %s", exc)

            result = await self.file_read(leasefile)
            if result and "data" in result:
                return sum(1 for line in result["data"].splitlines() if line.strip())
            return 0
        except PermissionError:
            raise
        except Exception as exc:
            _LOGGER.debug("Error reading DHCP leases: %s", exc)
            return 0

    async def get_dhcp_method(self, method):
        """Get DHCP method."""
        return await self.api_call(API_RPC_CALL, API_SUBSYS_DHCP, method)

    async def get_hostapd(self):
        """Get hostapd data."""
        return await self.api_call(API_RPC_LIST, API_SUBSYS_HOSTAPD)

    async def get_uci_config(self, _config, _type):
        """Get UCI config."""
        return await self.api_call(
            API_RPC_CALL,
            API_SUBSYS_UCI,
            API_METHOD_GET,
            {
                API_PARAM_CONFIG: _config,
                API_PARAM_TYPE: _type,
            },
        )

    async def uci_get_option(self, config: str, section: str | None = None, option: str | None = None):
        """Get a specific UCI option value."""
        params: dict = {API_PARAM_CONFIG: config}
        if section is not None:
            params["section"] = section
        if option is not None:
            params["option"] = option
        return await self.api_call(
            API_RPC_CALL,
            API_SUBSYS_UCI,
            API_METHOD_GET,
            params,
        )

    async def uci_set_option(self, config: str, section: str, option: str, value):
        """Set a specific UCI option value.

        Args:
            config: UCI config name (e.g., "firewall")
            section: Section name or type/index
            option: Option key to set
            value: Option value - may be a string or list of strings for UCI list-type options.
                   Lists are passed through as JSON arrays to ubus.

        Note:
            Call `uci_commit_config()` after calling this method to write changes to disk.
            Consider calling `service_action()` to restart affected services (e.g., restart
            "dnsmasq" after changing DHCP configuration, or "network" after interface changes).
        """
        params = {
            "config": config,
            "section": section,
            "values": {
                option: value,
            },
        }
        return await self.api_call(
            API_RPC_CALL,
            API_SUBSYS_UCI,
            API_METHOD_SET,
            params,
        )

    async def uci_commit_config(self, config: str):
        """Commit changes to a UCI config."""
        params = {
            "config": config,
        }
        return await self.api_call(
            API_RPC_CALL,
            API_SUBSYS_UCI,
            API_METHOD_COMMIT,
            params,
        )

    async def uci_network_interface(self, section: str, option: str):
        """network_interface

        used for working on the network.interface entry

        Args:
            section: network.interface.wwan.
            option: up/down

        Returns:
            The result of the ubus API call or raises on errors from ``api_call``.
        """
        try:
            _LOGGER.debug("Calling UCI call network")
            return await self.api_call(API_RPC_CALL, section, option)
        except Exception as exc:
            _LOGGER.error("UCI call %s failed: %s", section, exc)
            raise

    async def list_modem_ctrl(self):
        """List available modem_ctrl subsystems."""
        return await self.api_call(API_RPC_LIST, API_SUBSYS_QMODEM)

    async def get_qmodem_info(self):
        """Get QModem info."""
        return await self.api_call(API_RPC_CALL, API_SUBSYS_QMODEM, API_METHOD_GET_QMODEM)

    async def get_system_method(self, method):
        """Get system method."""
        return await self.api_call(API_RPC_CALL, API_SUBSYS_SYSTEM, method)

    async def system_board(self):
        """System board."""
        return await self.get_system_method(API_METHOD_BOARD)

    async def system_info(self):
        """System info."""
        return await self.get_system_method(API_METHOD_INFO)

    async def system_stat(self):
        """Kernel system statistics."""
        return await self.file_read("/proc/stat")
    


    async def system_reboot(self):
        """Trigger a system reboot."""
        return await self.api_call(API_RPC_CALL, API_SUBSYS_SYSTEM, API_METHOD_REBOOT, {})

    # iwinfo specific methods
    async def get_ap_devices(self):
        """Get access point devices."""
        return await self.api_call(API_RPC_CALL, API_SUBSYS_IWINFO, API_METHOD_GET_AP)

    async def get_root_partition_info(self):
        """Get root partition information (total, free, used, avail in MB)."""
        try:
            result = await self.api_call(API_RPC_CALL, API_SUBSYS_SYSTEM, API_METHOD_INFO)
            _LOGGER.debug("system info raw result: %s", result)
            if result and "root" in result:
                # Convert KB to MB
                try:
                    return {
                        "total": result["root"]["total"] / 1024,
                        "free": result["root"]["free"] / 1024,
                        "used": result["root"]["used"] / 1024,
                        "avail": result["root"]["avail"] / 1024,
                    }
                except Exception as exc:
                    _LOGGER.debug("Error parsing root partition values: %s", exc)
                    return {"total": 0, "free": 0, "used": 0, "avail": 0}
            return {"total": 0, "free": 0, "used": 0, "avail": 0}
        except Exception as exc:
            _LOGGER.error("Failed to get root partition info: %s", exc)
            return {"total": 0, "free": 0, "used": 0, "avail": 0}

    def parse_sta_devices(self, result):
        """Parse station devices from the ubus result."""
        sta_devices = []
        if not result:
            return sta_devices

        # Handle different response formats from iwinfo
        if isinstance(result, list):
            # Direct list format - normalize MAC addresses to uppercase
            sta_devices.extend(
                device["mac"].upper() for device in result if isinstance(device, dict) and "mac" in device
            )
        elif isinstance(result, dict):
            # Dictionary format with "results" key - normalize MAC addresses to uppercase
            sta_devices.extend(
                device["mac"].upper()
                for device in (result.get("results") or [])
                if isinstance(device, dict) and "mac" in device
            )
        return sta_devices

    def parse_sta_statistics(self, result):
        """Parse detailed station statistics from the ubus result."""
        sta_statistics = {}
        if not result:
            return sta_statistics

        # Handle different response formats from iwinfo
        devices_list = []
        if isinstance(result, list):
            # Direct list format
            devices_list = result
        elif isinstance(result, dict):
            # Dictionary format with "results" key
            devices_list = result.get("results") or []
        else:
            _LOGGER.warning(
                "Unexpected result type in parse_sta_statistics: %s",
                type(result).__name__,
            )
            return sta_statistics

        # iwinfo format - each device has detailed statistics
        for device in devices_list:
            if isinstance(device, dict) and "mac" in device:
                # Normalize MAC address to uppercase for consistent lookups
                mac = device["mac"].upper()
                sta_statistics[mac] = device
            else:
                _LOGGER.debug("Invalid device format: %s", device)

        return sta_statistics

    def parse_ap_devices(self, result):
        """Parse access point devices from the ubus result."""
        if not isinstance(result, dict):
            return []
        devices = result.get("devices", [])
        return list(devices) if isinstance(devices, list) else []

    def parse_ap_info(self, result, ap_device):
        """Parse access point information from the ubus result."""
        if not result:
            return {}

        # The result should contain the AP information directly
        ap_info = dict(result)
        ap_info["device"] = ap_device  # Add device name for identification

        # Set device name based on SSID and mode
        if "ssid" in ap_info and "mode" in ap_info:
            ssid = ap_info["ssid"]
            mode = ap_info["mode"].lower() if ap_info["mode"] else "unknown"
            ap_info["device_name"] = f"{ssid}({mode})"
        else:
            ap_info["device_name"] = ap_device

        return ap_info

    # hostapd specific methods
    def parse_hostapd_sta_devices(self, result):
        """Parse station devices from hostapd ubus result."""
        sta_devices = []
        if not result or not isinstance(result, dict):
            return sta_devices

        clients = result.get("clients", {})
        if not isinstance(clients, dict):
            return sta_devices
        for key, device in clients.items():
            if isinstance(device, dict) and device.get("authorized"):
                # hostapd uses lowercase MAC keys (MACSTR); normalize them to
                # match the rest of the integration.
                sta_devices.append(key.upper())
        return sta_devices

    def parse_hostapd_sta_statistics(self, result):
        """Parse detailed station statistics from hostapd ubus result."""
        sta_statistics = {}
        if not result or not isinstance(result, dict):
            return sta_statistics

        # hostapd format - each device has detailed statistics keyed by a
        # lowercase MAC address; normalize to uppercase for lookups.
        clients = result.get("clients", {})
        if not isinstance(clients, dict):
            return sta_statistics
        for mac, device in clients.items():
            if isinstance(device, dict) and device.get("authorized"):
                sta_statistics[mac.upper()] = device
        return sta_statistics

    async def get_all_sta_data_batch(self, ap_devices: list[str], is_hostapd=False):
        """Get station data for all AP devices using batch call."""
        if not ap_devices:
            return {}

        # Build API calls for all AP devices
        prepared_calls: list[PreparedCall] = []
        for ap_device in ap_devices:
            if is_hostapd:
                # For hostapd, ap_device is the hostapd interface name
                api_call = PreparedCall(
                    rpc_method=API_RPC_CALL,
                    subsystem=ap_device,
                    method=API_METHOD_GET_CLIENTS,
                    params=None,
                    rpc_id=ap_device,
                )
            else:
                # For iwinfo, ap_device is the wireless interface name
                api_call = PreparedCall(
                    rpc_method=API_RPC_CALL,
                    subsystem=API_SUBSYS_IWINFO,
                    method=API_METHOD_GET_STA,
                    params={"device": ap_device},
                    rpc_id=ap_device,
                )
            prepared_calls.append(api_call)

        # Execute batch call
        results = await self.batch_call(prepared_calls)
        if not results:
            return {}

        sta_data = {}
        permission_error = None
        for ap_device, result in results:
            try:
                if isinstance(result, dict) and result:
                    if is_hostapd:
                        sta_data[ap_device] = {
                            "devices": self.parse_hostapd_sta_devices(result),
                            "statistics": self.parse_hostapd_sta_statistics(result),
                        }
                    else:
                        sta_data[ap_device] = {
                            "devices": self.parse_sta_devices(result),
                            "statistics": self.parse_sta_statistics(result),
                        }
                elif isinstance(result, PermissionError):
                    _LOGGER.debug("Permission denied in batch call for %s: %s", ap_device, result)
                    permission_error = permission_error or result
                    continue
                elif isinstance(result, Exception):
                    _LOGGER.error("Exception in batch call for %s: %s", ap_device, result)
                    continue
                else:
                    _LOGGER.debug("Unexpected result type for %s: %s", ap_device, type(result))
                    continue
            except (IndexError, KeyError) as exc:
                _LOGGER.debug("Error parsing sta data index %s: %s", ap_device, exc)
        if not sta_data and permission_error is not None:
            raise permission_error
        return sta_data

    async def get_all_ap_info_batch(self, ap_devices: list[str]):
        """Get AP info for all AP devices using batch call."""
        if not ap_devices:
            return {}

        # Build API calls for all AP devices
        prepared_calls: list[PreparedCall] = []
        for ap_device in ap_devices:
            prepared_calls.append(
                PreparedCall(
                    rpc_method=API_RPC_CALL,
                    subsystem=API_SUBSYS_IWINFO,
                    method=API_METHOD_INFO,
                    params={"device": ap_device},
                    rpc_id=ap_device,
                )
            )

        # Execute batch call
        results = await self.batch_call(prepared_calls)
        if not results:
            return {}

        ap_info_data = {}
        permission_error = None
        for ap_device, result in results:
            try:
                if isinstance(result, dict) and result:
                    # Only add AP if it has an SSID
                    if (ap_info := self.parse_ap_info(result, ap_device)) and ap_info.get("ssid"):
                        ap_info_data[ap_device] = ap_info
                        _LOGGER.debug(
                            "AP info fetched for device %s with SSID %s",
                            ap_device,
                            ap_info.get("ssid"),
                        )
                    else:
                        _LOGGER.debug("Skipping AP device %s - no SSID found", ap_device)
                elif isinstance(result, PermissionError):
                    _LOGGER.debug("Permission denied in batch call for %s: %s", ap_device, result)
                    permission_error = permission_error or result
                    continue
                elif isinstance(result, Exception):
                    _LOGGER.error("Exception in batch call for %s: %s", ap_device, result)
                    continue
                else:
                    _LOGGER.debug("Unexpected result type for %s: %s", ap_device, type(result))
                    continue
            except (IndexError, KeyError) as exc:
                _LOGGER.debug("Error parsing AP info for %s: %s", ap_device, exc)

        if not ap_info_data and permission_error is not None:
            raise permission_error
        return ap_info_data

    # RC (service control) specific methods
    async def list_services(self, include_status=False):
        """List available services, optionally including their status."""
        service_list_result = await self.api_call(API_RPC_CALL, API_SUBSYS_RC, API_METHOD_LIST)
        if not include_status:
            return service_list_result

        if not isinstance(service_list_result, dict) or not service_list_result:
            _LOGGER.debug("Failed to get service list from RC")
            return {}

        _LOGGER.debug("Got service list: %s", service_list_result)

        # rpcd's rc list already returns start/enabled/running for every
        # service.  Calling it again per service used to re-run every init
        # script (the cause of the redundant double query); only query procd
        # to augment running status when needed.
        try:
            procd_services = await self.api_call(API_RPC_CALL, "service", API_METHOD_LIST) or {}
        except Exception as exc:
            _LOGGER.debug("Could not get procd service list: %s", exc)
            procd_services = {}
        if not isinstance(procd_services, dict):
            procd_services = {}

        services_with_status = {}
        for service_name, service_status in service_list_result.items():
            services_with_status[service_name] = self._parse_service_status(
                service_status, service_name, procd_services
            )

        _LOGGER.debug("Final services with status: %s", services_with_status)
        return services_with_status

    def _parse_service_status(self, status_data, service_name, procd_services=None):
        """Parse service status from RC API response and augment with procd status."""
        _LOGGER.debug(
            "Parsing service status for %s: %s (type: %s)",
            service_name,
            status_data,
            type(status_data),
        )

        if not status_data:
            _LOGGER.debug("Service %s: No status data, returning disabled", service_name)
            return {"running": False, "enabled": False}

        # OpenWrt RC list returns a dict with service properties:
        # {"start": 99, "enabled": true, "running": false}
        if isinstance(status_data, dict):
            _LOGGER.debug(
                "Service %s: Dict status keys=%s",
                service_name,
                list(status_data.keys()),
            )

            # Extract running and enabled status
            running = status_data.get("running", False)
            enabled = status_data.get("enabled", False)
            start_priority = status_data.get("start", 0)

            # Augment with procd data if it's considered not running by RC.
            # procd omits "instances" for services that have none running
            # (or non-daemon entries), so absence must not imply running.
            if procd_services and not running and service_name in procd_services:
                service_procd = procd_services[service_name]
                if isinstance(service_procd, dict):
                    instances = service_procd.get("instances")
                    if isinstance(instances, dict):
                        for inst in instances.values():
                            if isinstance(inst, dict) and inst.get("running"):
                                running = True
                                break

            _LOGGER.debug(
                "Service %s: running=%s, enabled=%s, start=%s",
                service_name,
                running,
                enabled,
                start_priority,
            )

            result = {
                "running": bool(running),
                "enabled": bool(enabled),
                "start_priority": start_priority,
                "raw_status": status_data,
            }
            _LOGGER.debug("Service %s: Final parsed result=%s", service_name, result)
            return result

        # Fallback for string or other formats (shouldn't happen with RC list)
        if isinstance(status_data, str):
            running = status_data.lower() in ["running", "active", "started"]
            _LOGGER.debug(
                "Service %s: String status '%s', running=%s",
                service_name,
                status_data,
                running,
            )
            return {"running": running, "enabled": running, "status": status_data}

        # Fallback for unexpected formats
        _LOGGER.warning(
            "Service %s: Unexpected status format (type %s): %s",
            service_name,
            type(status_data),
            status_data,
        )
        return {"running": False, "enabled": False, "raw_status": status_data}

    async def service_action(self, service_name, action):
        """Perform action on a service (start, stop, restart)."""
        return await self.api_call(
            API_RPC_CALL,
            API_SUBSYS_RC,
            API_METHOD_INIT,
            {"name": service_name, "action": action},
        )

    async def check_hostapd_available(self):
        """Check if hostapd service is available via ubus list."""
        try:
            result = await self.api_call(API_RPC_LIST, "*")
            if not result:
                return False

            # Look for any hostapd.* interfaces in the result
            for interface_name in result.keys():
                if interface_name.startswith("hostapd."):
                    _LOGGER.debug("Found hostapd interface: %s", interface_name)
                    return True

            _LOGGER.debug("No hostapd interfaces found in ubus list")
            return False

        except PermissionError:
            raise
        except Exception as exc:
            _LOGGER.warning("Failed to check hostapd availability: %s", exc)
            return False

    async def kick_device(
        self,
        hostapd_interface: str,
        mac_address: str,
        ban_time: int = DEFAULT_BAN_TIME_MS,
        reason: int = DEFAULT_DEAUTH_REASON,
    ):
        """Kick a device from the AP interface.

        Args:
            hostapd_interface: The hostapd interface name (e.g. "hostapd.phy0-ap0")
            mac_address: MAC address of the device to kick
            ban_time: Ban time in milliseconds (default: 60000ms = 60s)
            reason: 802.11 deauthentication reason code (default: 5)
        """
        return await self.api_call(
            API_RPC_CALL,
            hostapd_interface,
            API_METHOD_DEL_CLIENT,
            {
                "addr": mac_address,
                "deauth": True,
                "reason": reason,
                "ban_time": ban_time,
            },
        )

    async def get_network_devices(self):
        """Get network device status."""
        return await self.api_call(API_RPC_CALL, "network.device", "status")

    async def get_ip_neighbors(self):
        """Get neighbor table entries (ARP and NDP) using ip neigh commands.

        Returns:
            dict: Dictionary with 'ipv4' and 'ipv6' neighbor entries.  If one
            address family is denied by the ACL the other is still returned;
            a permission_error key carries the exception for logging.
        """
        result = {
            "ipv4": [],
            "ipv6": [],
        }
        permission_errors = []

        for ip_version, flag in (("ipv4", "-4"), ("ipv6", "-6")):
            try:
                cmd_result = await self.api_call(
                    API_RPC_CALL,
                    "file",
                    "exec",
                    {
                        "command": "/sbin/ip",
                        "params": [flag, "neigh", "show"],
                    },
                )
                if not isinstance(cmd_result, dict):
                    continue
                exit_code = cmd_result.get("code", 0)
                if exit_code not in (0, None):
                    _LOGGER.debug(
                        "/sbin/ip %s neigh show exited with code %s: %s",
                        flag,
                        exit_code,
                        cmd_result.get("stderr", ""),
                    )
                    continue
                stdout = cmd_result.get("stdout", "")
                if stdout:
                    result[ip_version] = self._parse_ip_neigh_output(stdout, ip_version)
            except PermissionError as exc:
                permission_errors.append(exc)
                _LOGGER.debug(
                    "Permission denied for '/sbin/ip %s neigh show': %s",
                    flag,
                    exc,
                )
            except Exception as exc:
                _LOGGER.debug("IPv%s neighbor query error: %s", flag[1:], exc)

        if permission_errors:
            result["permission_error"] = permission_errors[0]
            if not result["ipv4"] and not result["ipv6"]:
                result["error"] = "permission_denied"

        _LOGGER.debug(
            "Found %d IPv4 and %d IPv6 neighbors",
            len(result["ipv4"]),
            len(result["ipv6"]),
        )
        return result

    def _parse_ip_neigh_output(self, output, ip_version):
        """Parse output from ip neigh command.

        Args:
            output: Command output string
            ip_version: "ipv4" or "ipv6"

        Returns:
            list: List of neighbor entries with ip, mac, state, and interface
        """
        neighbors = []
        if not output:
            return neighbors

        for line in output.strip().split("\n"):
            if not line.strip():
                continue

            parts = line.split()
            if len(parts) < 4:
                continue

            try:
                entry = {
                    "ip": parts[0],
                    "interface": None,
                    "mac": None,
                    "state": None,
                    "ip_version": ip_version
                }

                # Parse the line: IP dev INTERFACE lladdr MAC STATE
                for i, part in enumerate(parts[1:], 1):
                    if part == "dev" and i + 1 < len(parts):
                        entry["interface"] = parts[i + 1]
                    elif part == "lladdr" and i + 1 < len(parts):
                        entry["mac"] = parts[i + 1].upper()
                    elif part in ["REACHABLE", "STALE", "DELAY", "PROBE", "FAILED", "PERMANENT", "NOARP"]:
                        entry["state"] = part

                # Only add entries with a MAC address
                if entry["mac"]:
                    neighbors.append(entry)

            except Exception as exc:
                _LOGGER.debug("Error parsing neighbor line '%s': %s", line, exc)
                continue

        return neighbors
