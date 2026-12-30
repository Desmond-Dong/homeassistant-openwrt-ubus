"""Support for OpenWrt router system information sensors."""

from __future__ import annotations

from datetime import timedelta
import logging
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    CONF_HOST,
    PERCENTAGE,
    UnitOfInformation,
    UnitOfTime,
    UnitOfTemperature,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from ..const import (
    DOMAIN,
    CONF_USE_HTTPS,
    CONF_PORT,
    DEFAULT_USE_HTTPS,
    CONF_SYSTEM_SENSOR_TIMEOUT,
    DEFAULT_SYSTEM_SENSOR_TIMEOUT,
    build_configuration_url,
)
from ..shared_data_manager import SharedDataUpdateCoordinator

_LOGGER = logging.getLogger(__name__)

SCAN_INTERVAL = timedelta(minutes=2)  # QModem info changes more frequently

SENSOR_DESCRIPTIONS = [
    SensorEntityDescription(
        key="uptime",
        name="Uptime",
        device_class=SensorDeviceClass.DURATION,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfTime.SECONDS,
        suggested_unit_of_measurement=UnitOfTime.HOURS,
        entity_category=None,  # Main sensor, not diagnostic
        icon="mdi:clock-outline",
    ),
    SensorEntityDescription(
        key="conntrack_count",
        name="Connection Count",
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=None,
        icon="mdi:connection",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="load_1",
        name="Load Average (1m)",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:speedometer",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="load_5",
        name="Load Average (5m)",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:speedometer",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="load_15",
        name="Load Average (15m)",
        state_class=SensorStateClass.MEASUREMENT,
        icon="mdi:speedometer",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="cpu_usage",
        name="CPU Usage",
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement="%",
        icon="mdi:cpu-64-bit",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="memory_total",
        name="Total Memory",
        device_class=SensorDeviceClass.DATA_SIZE,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:memory",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="memory_free",
        name="Free Memory",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:memory",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="dhcp_clients_count",
        name="DHCP Clients Count",
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=None,
        icon="mdi:account-multiple",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="memory_buffered",
        name="Buffered Memory",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:memory",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="memory_shared",
        name="Shared Memory",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:memory",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="memory_usage_percent",
        name="Memory Usage",
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=PERCENTAGE,
        icon="mdi:memory",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="swap_total",
        name="Total Swap",
        device_class=SensorDeviceClass.DATA_SIZE,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:harddisk",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="swap_free",
        name="Free Swap",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:harddisk",
        entity_category=None,
    ),
    # Board/Hardware information sensors
    SensorEntityDescription(
        key="board_kernel",
        name="Kernel Version",
        icon="mdi:chip",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="board_hostname",
        name="Hostname",
        icon="mdi:router-network",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="board_model",
        name="Board Model",
        icon="mdi:developer-board",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="board_system",
        name="System",
        icon="mdi:chip",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="root_filesystem_free",
        name="Root Filesystem Free",
        device_class=SensorDeviceClass.DATA_SIZE,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:harddisk",
        entity_category=None,
    ),
    SensorEntityDescription(
        key="root_filesystem_total",
        name="Root Filesystem Total",
        device_class=SensorDeviceClass.DATA_SIZE,
        native_unit_of_measurement=UnitOfInformation.MEGABYTES,
        icon="mdi:harddisk",
        entity_category=None,
    ),
]


def _allocate_temperature_keys(
    sensor_names,
    used_keys: set[str] | None = None,
) -> dict[str, str]:
    """Map raw temperature sensor names to unique snake_case keys.

    Names are sorted so key allocation is deterministic across restarts.
    Collisions (for example ``cpu-thermal`` and ``cpu_thermal``) get a
    numeric suffix instead of overwriting each other's entity.
    """
    used = used_keys if used_keys is not None else set()
    mapping: dict[str, str] = {}
    for sensor_name in sorted(sensor_names):
        base = sensor_name.replace("-", "_")
        candidate = base
        suffix = 2
        while candidate in used:
            candidate = f"{base}_{suffix}"
            suffix += 1
        used.add(candidate)
        mapping[sensor_name] = candidate
    return mapping


def _remove_stale_temperature_entities(
    hass: HomeAssistant,
    entry: ConfigEntry,
    current_unique_ids: set[str],
) -> None:
    """Remove leftover temperature entity registry entries from old formats.

    The temperature keys changed across versions (hyphenated hwmon names,
    the thermal_zone fallback's "type-index" names such as
    "sensor3-thermal-3" vs today's "sensor3-thermal"). Registry entries
    left behind by those versions have no live entity and would show
    Unavailable forever, so remove them once at setup.
    """
    entity_registry = er.async_get(hass)
    for entity_entry in er.async_entries_for_config_entry(entity_registry, entry.entry_id):
        unique_id = entity_entry.unique_id or ""
        if entity_entry.domain != "sensor" or entity_entry.platform != DOMAIN:
            continue
        if "_temperature_" not in unique_id or unique_id in current_unique_ids:
            continue
        _LOGGER.info(
            "Removing stale temperature entity %s (unique_id %s no longer generated)",
            entity_entry.entity_id,
            unique_id,
        )
        entity_registry.async_remove(entity_entry.entity_id)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> SharedDataUpdateCoordinator:
    """Set up OpenWrt system sensors from a config entry."""

    # Get shared data manager
    data_manager_key = f"data_manager_{entry.entry_id}"
    data_manager = hass.data[DOMAIN][data_manager_key]

    # Get timeout from configuration (priority: options > data > default)
    timeout = entry.options.get(
        CONF_SYSTEM_SENSOR_TIMEOUT,
        entry.data.get(CONF_SYSTEM_SENSOR_TIMEOUT, DEFAULT_SYSTEM_SENSOR_TIMEOUT),
    )
    scan_interval = timedelta(seconds=timeout)

    # Create coordinator using shared data manager
    coordinator = SharedDataUpdateCoordinator(
        hass,
        data_manager,
        [
            "system_info",
            "system_stat",
            "system_board",
            "conntrack_count",
            "system_temperatures",
            "dhcp_clients_count",
        ],  # Data types this coordinator needs
        f"{DOMAIN}_system_{entry.data[CONF_HOST]}",
        scan_interval,
    )

    # Track known temperature sensors so we can dynamically discover new ones
    known_temperature_sensors: set[str] = set()
    temperature_key_map: dict[str, str] = {}
    used_temperature_keys: set[str] = set()

    # Fetch initial data
    await coordinator.async_config_entry_first_refresh()

    entities = [SystemInfoSensor(coordinator, description) for description in SENSOR_DESCRIPTIONS]

    # Add temperature sensors dynamically based on available sensors
    temperatures = (coordinator.data or {}).get("system_temperatures")
    if isinstance(temperatures, dict):
        temperature_key_map.update(
            _allocate_temperature_keys(temperatures.keys(), used_temperature_keys)
        )
        for sensor_name, temp_value in temperatures.items():
            # Normalize key to snake_case: kernel names may contain hyphens
            # (e.g. "cpu-thermal-0") which would break the integration's
            # snake_case-only convention for keys and unique_ids.
            normalized_key = temperature_key_map[sensor_name]
            # Normalize display name to Title Case to match existing sensors
            # ("CPU Usage", "Free Memory", etc.). Underscores -> spaces first.
            normalized_name = sensor_name.replace("_", " ").replace("-", " ").title()
            temp_description = SensorEntityDescription(
                key=f"temperature_{normalized_key}",
                name=f"Temperature {normalized_name}",
                device_class=SensorDeviceClass.TEMPERATURE,
                state_class=SensorStateClass.MEASUREMENT,
                native_unit_of_measurement=UnitOfTemperature.CELSIUS,
                icon="mdi:thermometer",
                entity_category=None,
            )
            entities.append(SystemInfoSensor(coordinator, temp_description, sensor_name))
            known_temperature_sensors.add(sensor_name)

        # Temperature keys changed across versions; registry entries left by
        # older formats have no live entity and stay Unavailable forever.
        # Only run with real temperature data so a transient failure cannot
        # wipe valid entries.
        if temperatures:
            current_unique_ids = {
                f"{entry.data[CONF_HOST]}_temperature_{normalized_key}"
                for normalized_key in temperature_key_map.values()
            }
            _remove_stale_temperature_entities(hass, entry, current_unique_ids)

    async def _handle_coordinator_update_async() -> None:
        """Create newly discovered temperature sensors after startup."""
        if not coordinator.data:
            return

        temperatures = coordinator.data.get("system_temperatures", {}) or {}
        if not isinstance(temperatures, dict):
            return
        new_sensor_names = set(temperatures) - known_temperature_sensors
        if not new_sensor_names:
            return

        temperature_key_map.update(
            _allocate_temperature_keys(new_sensor_names, used_temperature_keys)
        )
        new_entities = []
        for sensor_name in sorted(new_sensor_names):
            normalized_key = temperature_key_map[sensor_name]
            normalized_name = sensor_name.replace("_", " ").replace("-", " ").title()
            temp_description = SensorEntityDescription(
                key=f"temperature_{normalized_key}",
                name=f"Temperature {normalized_name}",
                device_class=SensorDeviceClass.TEMPERATURE,
                state_class=SensorStateClass.MEASUREMENT,
                native_unit_of_measurement=UnitOfTemperature.CELSIUS,
                icon="mdi:thermometer",
                entity_category=None,
            )
            new_entities.append(SystemInfoSensor(coordinator, temp_description, sensor_name))
            known_temperature_sensors.add(sensor_name)

        if new_entities:
            async_add_entities(new_entities, True)

    def _handle_coordinator_update() -> None:
        """Schedule dynamic temperature sensor creation on refresh."""
        hass.async_create_task(_handle_coordinator_update_async())

    coordinator.async_add_listener(_handle_coordinator_update)

    async_add_entities(entities, True)

    return coordinator


class SystemInfoSensor(CoordinatorEntity, SensorEntity):
    """Representation of a system information sensor."""

    # raw_data carries the full coordinator dump and changes every poll
    # (uptime, /proc/stat). Keep it live for debugging but never record it,
    # otherwise it forces a new state row + unique attribute blob every update.
    _unrecorded_attributes = frozenset({"raw_data"})

    def __init__(
        self,
        coordinator: SharedDataUpdateCoordinator,
        description: SensorEntityDescription,
        temperature_sensor_name: str | None = None,
    ) -> None:
        """Initialize the sensor."""
        super().__init__(coordinator)
        self.entity_description = description
        self._temperature_sensor_name = temperature_sensor_name
        self._host = coordinator.data_manager.entry.data[CONF_HOST]
        self._attr_unique_id = f"{self._host}_{description.key}"
        self._attr_has_entity_name = True
        self.cpu_idle = None
        self.cpu_total = None

    @property
    def device_info(self) -> DeviceInfo:
        """Return device info for the router."""
        # Try to get board info from coordinator data
        board_model = (
            self.coordinator.data.get("system_board", {}).get("model", "Router") if self.coordinator.data else "Router"
        )
        board_hostname = (
            self.coordinator.data.get("system_board", {}).get("hostname") if self.coordinator.data else None
        )
        board_system = self.coordinator.data.get("system_board", {}).get("system") if self.coordinator.data else None

        # Use hostname for name if available, otherwise use host
        device_name = board_hostname or f"OpenWrt Router ({self._host})"

        return DeviceInfo(
            identifiers={(DOMAIN, self._host)},
            name=device_name,
            manufacturer="OpenWrt",
            model=board_model,
            configuration_url=build_configuration_url(
                self._host,
                self.coordinator.data_manager.entry.data.get(CONF_USE_HTTPS, DEFAULT_USE_HTTPS),
                self.coordinator.data_manager.entry.data.get(CONF_PORT),
            ),
            sw_version=board_system,  # Use system info as software version
        )

    @property
    def native_value(self) -> Any:
        """Return the value reported by the sensor."""
        if not self.coordinator.data:
            return None

        return self._get_sensor_value()

    def _get_sensor_value(self) -> Any:
        """Get the sensor value from coordinator data."""
        key = self.entity_description.key

        # Handle system info data
        system_info = self.coordinator.data.get("system_info", {})
        board_info = self.coordinator.data.get("system_board", {})

        # Map sensor keys to their data sources
        if key == "uptime":
            return system_info.get("uptime")
        elif key in ["load_1", "load_5", "load_15"]:
            load = system_info.get("load", [])
            if isinstance(load, list) and len(load) >= 3:
                load_map = {"load_1": 0, "load_5": 1, "load_15": 2}
                return round(load[load_map[key]] / 65536.0, 2) if key in load_map else None
        elif key == "cpu_usage":
            system_stat = self.coordinator.data.get("system_stat", {}).get("data", "")
            cpu_data = next(
                (line for line in system_stat.splitlines() if line.startswith("cpu ")),
                "",
            ).split()[1:]
            cpu_data = [int(value) for value in cpu_data]
            if len(cpu_data) < 10:
                return None
            cpu_idle = cpu_data[3] + cpu_data[4]
            cpu_total = sum(cpu_data)
            if self.cpu_idle is None or self.cpu_total is None:
                cpu_usage = None
            else:
                cpu_idle_delta = cpu_idle - self.cpu_idle
                cpu_total_delta = cpu_total - self.cpu_total
                cpu_usage = round((1.0 - cpu_idle_delta / cpu_total_delta) * 100) if cpu_total_delta > 0 else None
            self.cpu_total = cpu_total
            self.cpu_idle = cpu_idle
            return cpu_usage
        elif key.startswith("memory_"):
            memory = system_info.get("memory", {})
            if key == "memory_total":
                return round(memory.get("total", 0) / (1024 * 1024), 1) if memory.get("total") else None
            elif key == "memory_free":
                return round(memory.get("free", 0) / (1024 * 1024), 1) if memory.get("free") else None
            elif key == "memory_buffered":
                return round(memory.get("buffered", 0) / (1024 * 1024), 1) if memory.get("buffered") else None
            elif key == "memory_shared":
                return round(memory.get("shared", 0) / (1024 * 1024), 1) if memory.get("shared") else None
            elif key == "memory_usage_percent":
                total = memory.get("total", 0)
                free = memory.get("free", 0)
                if total > 0:
                    used = total - free
                    return round((used / total) * 100, 1)
        elif key.startswith("swap_"):
            swap = system_info.get("swap", {})
            if key == "swap_total":
                return round(swap.get("total", 0) / (1024 * 1024), 1) if "total" in swap else None
            elif key == "swap_free":
                return round(swap.get("free", 0) / (1024 * 1024), 1) if "free" in swap else None
        elif key.startswith("board_"):
            board_key = key.replace("board_", "")
            return board_info.get(board_key)
        elif key == "conntrack_count":
            return self.coordinator.data.get("conntrack_count")
        elif key.startswith("temperature_"):
            temperatures = self.coordinator.data.get("system_temperatures", {})
            if not isinstance(temperatures, dict):
                return None
            if self._temperature_sensor_name is not None:
                return temperatures.get(self._temperature_sensor_name)
            # Fallback for entities constructed without a raw sensor name
            sensor_name = key[12:]
            if sensor_name in temperatures:
                return temperatures[sensor_name]
            return temperatures.get(sensor_name.replace("_", "-"))
        elif key == "dhcp_clients_count":
            return self.coordinator.data.get("dhcp_clients_count")
        elif key == "root_filesystem_total":
            root = self.coordinator.data.get("system_info", {}).get("root", {})
            total = root.get("total")
            return round(total / 1024, 2) if total is not None else None
        elif key == "root_filesystem_free":
            root = self.coordinator.data.get("system_info", {}).get("root", {})
            free = root.get("free")
            return round(free / 1024, 2) if free is not None else None

        return None

    @property
    def available(self) -> bool:
        """Return True if coordinator is available."""
        return self.coordinator.last_update_success

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Return additional state attributes."""
        return {
            "router_host": self._host,
        }
