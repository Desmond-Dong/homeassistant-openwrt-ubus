const REFRESH_MS = 30000;
const PANEL_TAG = "openwrt-ubus-topology-panel";

const STRINGS = {
  en: {
    eyebrow: "OpenWrt",
    title: "OpenWrt Topology",
    subtitle: "Live view of access points, wired and wireless clients",
    refresh: "Refresh",
    refreshing: "Refreshing…",
    auto_refresh: "Auto-refreshes every 30 seconds",
    updated: "Updated",
    entry: "Router",
    loading: "Loading topology…",
    no_data: "No OpenWrt topology data available.",
    error_loading: "Unable to load topology data.",
    retry: "Retry",
    summary_routers: "Routers",
    summary_aps: "Access points",
    summary_wireless: "Wireless clients",
    summary_wired: "Wired clients",
    summary_online: "Online",
    summary_services: "Discovery services",
    graph: "Topology",
    details: "Details",
    legend_router: "Router",
    legend_ap: "Access point",
    legend_wireless: "Wireless client",
    legend_wired: "Wired client",
    legend_offline: "Offline",
    legend_zeroconf: "Zeroconf service",
    legend_ssdp: "SSDP service",
    services_toggle: "Discovery services",
    more_services: "more",
    wired_group: "Wired",
    wireless_direct: "Wireless (router)",
    no_clients: "No clients connected",
    client: "client",
    clients: "clients",
    online: "online",
    offline: "Offline",
    type_router: "Router",
    type_ap: "Access Point",
    type_wireless: "Wireless Client",
    type_wired: "Wired Client",
    host: "Host",
    hostname: "Hostname",
    ip_address: "IP address",
    mac_address: "MAC address",
    connection: "Connection",
    interface: "Interface",
    channel: "Channel",
    channel_prefix: "Ch",
    signal: "Signal",
    confidence: "Confidence",
    clients_connected: "Clients",
    services: "Discovery services",
    service_one: "service",
    service_many: "services",
    port: "Port",
    open_device: "Open device",
    select_hint: "Click a node in the topology to inspect its details.",
    tab_topology: "Topology",
    tab_devices: "Devices",
    tab_aps: "Access Points",
    tab_services: "Services",
    devices_subtitle: "Search, filter and inspect every client",
    search_devices: "Search name, IP or MAC",
    filter_all: "All",
    filter_wireless: "Wireless",
    filter_wired: "Wired",
    filter_online: "Online",
    filter_offline: "Offline",
    col_device: "Device",
    col_type: "Type",
    col_connection: "Connection",
    col_ip: "IP address",
    col_signal_traffic: "Signal / Traffic",
    col_services: "Services",
    col_status: "Status",
    col_actions: "Actions",
    type_wireless_badge: "Wireless",
    type_wired_badge: "Wired",
    locate: "Locate",
    no_devices: "No matching devices",
    aps_subtitle: "Router details, radios and connected clients",
    model: "Model",
    firmware: "Firmware",
    kernel: "Kernel",
    uptime: "Uptime",
    load: "Load average",
    memory: "Memory",
    frequency: "Frequency",
    band: "Band",
    mode: "Mode",
    encryption: "Encryption",
    txpower: "TX power",
    link_state: "Link state",
    ipv6_address: "IPv6 address",
    connected_time: "Connected time",
    traffic: "Traffic",
    noise: "Noise",
    services_subtitle: "Zeroconf and SSDP services discovered on your network",
    no_services: "No discovery services found",
    no_services_hint: "Services appear here when Home Assistant discovers them via Zeroconf or SSDP.",
    unknown_device: "Unknown device",
    service_protocol_zeroconf: "Zeroconf",
    service_protocol_ssdp: "SSDP",
  },
  zh: {
    eyebrow: "OpenWrt",
    title: "OpenWrt 拓扑",
    subtitle: "实时查看接入点、有线与无线客户端",
    refresh: "刷新",
    refreshing: "正在刷新…",
    auto_refresh: "每 30 秒自动刷新",
    updated: "更新时间",
    entry: "路由器",
    loading: "正在加载拓扑…",
    no_data: "没有可用的 OpenWrt 拓扑数据。",
    error_loading: "无法加载拓扑数据。",
    retry: "重试",
    summary_routers: "路由器",
    summary_aps: "接入点",
    summary_wireless: "无线客户端",
    summary_wired: "有线客户端",
    summary_online: "在线",
    summary_services: "发现服务",
    graph: "拓扑图",
    details: "详情",
    legend_router: "路由器",
    legend_ap: "接入点",
    legend_wireless: "无线客户端",
    legend_wired: "有线客户端",
    legend_offline: "离线",
    legend_zeroconf: "Zeroconf 服务",
    legend_ssdp: "SSDP 服务",
    services_toggle: "发现服务",
    more_services: "个",
    wired_group: "有线",
    wireless_direct: "无线（直连路由器）",
    no_clients: "暂无客户端连接",
    client: "个客户端",
    clients: "个客户端",
    online: "在线",
    offline: "离线",
    type_router: "路由器",
    type_ap: "接入点",
    type_wireless: "无线客户端",
    type_wired: "有线客户端",
    host: "主机",
    hostname: "主机名",
    ip_address: "IP 地址",
    mac_address: "MAC 地址",
    connection: "连接",
    interface: "接口",
    channel: "信道",
    channel_prefix: "信道",
    signal: "信号",
    confidence: "置信度",
    clients_connected: "客户端数量",
    services: "发现服务",
    service_one: "个服务",
    service_many: "个服务",
    port: "端口",
    open_device: "打开设备",
    select_hint: "点击拓扑中的节点查看详情。",
    tab_topology: "拓扑",
    tab_devices: "设备",
    tab_aps: "接入点",
    tab_services: "发现服务",
    devices_subtitle: "搜索、筛选并查看所有客户端",
    search_devices: "搜索名称、IP 或 MAC",
    filter_all: "全部",
    filter_wireless: "无线",
    filter_wired: "有线",
    filter_online: "在线",
    filter_offline: "离线",
    col_device: "设备",
    col_type: "类型",
    col_connection: "连接",
    col_ip: "IP 地址",
    col_signal_traffic: "信号 / 流量",
    col_services: "服务",
    col_status: "状态",
    col_actions: "操作",
    type_wireless_badge: "无线",
    type_wired_badge: "有线",
    locate: "定位",
    no_devices: "没有匹配的设备",
    aps_subtitle: "路由器信息、射频与已连接客户端",
    model: "型号",
    firmware: "固件",
    kernel: "内核",
    uptime: "运行时间",
    load: "平均负载",
    memory: "内存",
    frequency: "频率",
    band: "频段",
    mode: "模式",
    encryption: "加密方式",
    txpower: "发射功率",
    link_state: "链路状态",
    ipv6_address: "IPv6 地址",
    connected_time: "连接时长",
    traffic: "流量",
    noise: "噪声",
    services_subtitle: "在网络中发现的 Zeroconf 与 SSDP 服务",
    no_services: "未发现服务",
    no_services_hint: "当 Home Assistant 通过 Zeroconf 或 SSDP 发现服务时会显示在这里。",
    unknown_device: "未知设备",
    service_protocol_zeroconf: "Zeroconf",
    service_protocol_ssdp: "SSDP",
  },
};

const SVG_PAD = 32;
const ROUTER_W = 240;
const ROUTER_H = 84;
const ROUTER_TOP = 20;
const GROUPS_TOP = 190;
const GROUP_HEADER_H = 54;
const GROUP_PAD = 14;
const GROUP_GAP = 44;
const CARD_W = 172;
const CARD_H = 62;
const CARD_GAP = 10;
const GROUP_COLS = 3;
const CHIP_H = 20;
const CHIP_GAP = 4;
const CHIP_TOP_GAP = 10;
const MAX_VISIBLE_SERVICES = 2;

const navigateToPath = (path) => {
  window.history.pushState(null, "", path);
  window.dispatchEvent(new Event("location-changed", { bubbles: true, composed: true }));
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return character;
    }
  });
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function hasValue(value) {
  return value !== null && value !== undefined && value !== "";
}

function truncate(value, maxLength = 22) {
  const text = String(value ?? "");
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, Math.max(1, maxLength - 1))}…`;
}

function textWidth(text, fontSize = 11) {
  let width = 0;
  for (const character of String(text ?? "")) {
    width += character.charCodeAt(0) > 255 ? fontSize * 1.05 : fontSize * 0.58;
  }
  return width;
}

function kv(label, valueHtml) {
  if (!hasValue(valueHtml)) {
    return "";
  }
  return `<div class="kv"><dt>${escapeHtml(label)}</dt><dd>${valueHtml}</dd></div>`;
}

function isOffline(node) {
  return node?.connected === false || node?.status === "offline";
}

function wiredInterface(node) {
  if (node?.interface) {
    return node.interface;
  }
  const parts = String(node?.secondary || "")
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

function sortDevices(devices) {
  return [...devices].sort((a, b) => {
    const aOffline = isOffline(a) ? 1 : 0;
    const bOffline = isOffline(b) ? 1 : 0;
    if (aOffline !== bOffline) {
      return aOffline - bOffline;
    }
    return String(a.label || "").localeCompare(String(b.label || ""));
  });
}

function serviceCountLabel(count, t) {
  return `${count} ${count === 1 ? t("service_one") : t("service_many")}`;
}

function serviceProtocol(service) {
  return service?.type === "protocol_ssdp" ? "ssdp" : "zeroconf";
}

function serviceShortName(service) {
  let name = String(service?.label || service?.discovery_type || "Service")
    .replace(/\s*\((zeroconf|ssdp|dlna\/ssdp|upnp\/ssdp)\)\s*$/i, "")
    .replace(/\.$/, "");
  if (service?.type !== "protocol_ssdp") {
    name = name.replace(/\.local$/i, "");
    const discoveryType = String(service?.discovery_type || "").toLowerCase();
    if (discoveryType && name.toLowerCase().endsWith(`.${discoveryType}`)) {
      name = name.slice(0, -(discoveryType.length + 1));
    }
    name = name.replace(/\._[^.\s]+\._(?:tcp|udp)$/i, "");
  }
  return name;
}

function serviceChipLabel(service) {
  const name = serviceShortName(service);
  return hasValue(service?.port) ? `${name} :${service.port}` : name;
}

function formatDuration(seconds) {
  const total = Number(seconds);
  if (!Number.isFinite(total) || total < 0) {
    return "";
  }
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = Math.floor(total % 60);
  if (days) {
    return `${days}d ${hours}h`;
  }
  if (hours) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

function formatBytes(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    return "";
  }
  const units = ["B", "KB", "MB", "GB", "TB"];
  let index = 0;
  let size = num;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  const text = index === 0 || size >= 100 ? Math.round(size) : size.toFixed(1);
  return `${text} ${units[index]}`;
}

function bytesValue(value) {
  if (typeof value === "number") {
    return value;
  }
  if (value && typeof value === "object" && typeof value.bytes === "number") {
    return value.bytes;
  }
  return null;
}

function formatTraffic(node) {
  const parts = [];
  const rx = bytesValue(node?.rx);
  const tx = bytesValue(node?.tx);
  if (rx !== null) {
    parts.push(`↓ ${formatBytes(rx)}`);
  }
  if (tx !== null) {
    parts.push(`↑ ${formatBytes(tx)}`);
  }
  return parts.join("  ");
}

function formatLoad(load) {
  if (!Array.isArray(load) || load.length < 3) {
    return "";
  }
  return load
    .slice(0, 3)
    .map((value) => (Number(value) / 65536).toFixed(2))
    .join(" / ");
}

function formatMemory(memory) {
  if (!memory || typeof memory !== "object") {
    return "";
  }
  const total = Number(memory.total);
  if (!Number.isFinite(total) || total <= 0) {
    return "";
  }
  const free = Number(memory.available ?? memory.free ?? 0);
  const used = Math.max(0, total - free);
  const percent = Math.round((used / total) * 100);
  return `${formatBytes(used)} / ${formatBytes(total)} (${percent}%)`;
}

function formatPower(value) {
  if (!hasValue(value)) {
    return "";
  }
  if (typeof value === "number") {
    return `${value} dBm`;
  }
  const text = String(value);
  return /dbm/i.test(text) ? text : `${text} dBm`;
}

function formatChannel(node, t) {
  const parts = [];
  if (hasValue(node?.channel)) {
    parts.push(`${t("channel_prefix")} ${node.channel}`);
  }
  if (hasValue(node?.frequency)) {
    parts.push(`${node.frequency} MHz`);
  }
  return parts.join(" · ");
}

function collectServicesByDevice(nodes, edges) {
  const nodeById = new Map(asArray(nodes).map((node) => [node.id, node]));
  const servicesByDevice = new Map();
  for (const edge of asArray(edges)) {
    if (edge.kind !== "protocol_zeroconf" && edge.kind !== "protocol_ssdp") {
      continue;
    }
    const service = nodeById.get(edge.target);
    if (!service) {
      continue;
    }
    if (!servicesByDevice.has(edge.source)) {
      servicesByDevice.set(edge.source, []);
    }
    servicesByDevice.get(edge.source).push(service);
  }
  for (const list of servicesByDevice.values()) {
    list.sort((a, b) => {
      const protocolA = serviceProtocol(a);
      const protocolB = serviceProtocol(b);
      if (protocolA !== protocolB) {
        return protocolA === "zeroconf" ? -1 : 1;
      }
      return String(a.label || "").localeCompare(String(b.label || ""));
    });
  }
  return servicesByDevice;
}

function findParentNode(mergedGraph, node) {
  if (!node) {
    return null;
  }
  const edges = asArray(mergedGraph?.edges);
  const nodes = asArray(mergedGraph?.nodes);
  const edge = edges.find((item) => item.target === node.id);
  if (!edge) {
    return null;
  }
  return nodes.find((item) => item.id === edge.source) || null;
}

function serviceCellHeight(services, showServices) {
  if (!showServices || !services.length) {
    return CARD_H;
  }
  const visible = Math.min(services.length, MAX_VISIBLE_SERVICES);
  const chipCount = visible + (services.length > visible ? 1 : 0);
  return CARD_H + CHIP_TOP_GAP + chipCount * CHIP_H + (chipCount - 1) * CHIP_GAP;
}

function renderServiceChips(device, x, y, services, t, selection, showServices) {
  if (!showServices || !services.length) {
    return "";
  }
  const selected =
    selection?.kind === device.type && String(selection.id) === String(device.id);
  const offline = isOffline(device) ? " offline" : "";
  const visible = services.slice(0, MAX_VISIBLE_SERVICES);
  const extra = services.length - visible.length;
  const chipStartY = y + CARD_H + CHIP_TOP_GAP;
  const chipCount = visible.length + (extra > 0 ? 1 : 0);
  const selectAttrs = `data-select-kind="${escapeHtml(device.type)}" data-select-id="${escapeHtml(device.id)}"`;

  let out = `<line class="service-link${offline}" x1="${x + CARD_W / 2}" y1="${y + CARD_H}" x2="${x + CARD_W / 2}" y2="${chipStartY}"></line>`;
  visible.forEach((service, index) => {
    const chipY = chipStartY + index * (CHIP_H + CHIP_GAP);
    const protocol = serviceProtocol(service);
    const label = truncate(serviceChipLabel(service), 23);
    out += `<g class="service-chip ${protocol}${offline}${selected ? " selected" : ""}" ${selectAttrs}>
      <title>${escapeHtml(service.label || label)}</title>
      <rect class="service-chip-box" x="${x}" y="${chipY}" width="${CARD_W}" height="${CHIP_H}" rx="6"></rect>
      <circle class="service-dot" cx="${x + 12}" cy="${chipY + CHIP_H / 2}" r="3.2"></circle>
      <text class="service-chip-text" x="${x + 21}" y="${chipY + 13.5}">${escapeHtml(label)}</text>
    </g>`;
  });
  if (extra > 0) {
    const chipY = chipStartY + (chipCount - 1) * (CHIP_H + CHIP_GAP);
    out += `<g class="service-chip more${offline}${selected ? " selected" : ""}" ${selectAttrs}>
      <title>${escapeHtml(`${extra} ${t("service_many")}`)}</title>
      <rect class="service-chip-box" x="${x}" y="${chipY}" width="${CARD_W}" height="${CHIP_H}" rx="6"></rect>
      <text class="service-chip-text" x="${x + CARD_W / 2}" y="${chipY + 13.5}" text-anchor="middle">${escapeHtml(`+${extra} ${t("more_services")}`)}</text>
    </g>`;
  }
  return out;
}

function renderClientCard(device, x, y, services, t, selection) {
  const offline = isOffline(device);
  const selected =
    selection?.kind === device.type && String(selection.id) === String(device.id);
  const isWired = device.type === "wired_device";
  const title = truncate(device.label || device.mac || "Device", 19);
  const ip = hasValue(device.ip_address) && device.ip_address !== "Unknown IP"
    ? device.ip_address
    : "";
  const sub = truncate(ip || device.mac || "", 22);
  const metaParts = [];
  if (offline) {
    metaParts.push(t("offline"));
  }
  if (isWired) {
    const iface = wiredInterface(device);
    if (iface) {
      metaParts.push(iface);
    }
  } else if (hasValue(device.signal)) {
    metaParts.push(`${device.signal} dBm`);
  }
  if (services.length) {
    metaParts.push(serviceCountLabel(services.length, t));
  }
  const meta = truncate(metaParts.join(" · ") || t("online"), 21);
  const classes = [
    "node",
    "client",
    isWired ? "wired" : "wireless",
    offline ? "offline" : "",
    selected ? "selected" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return `<g class="${classes}" data-select-kind="${escapeHtml(device.type)}" data-select-id="${escapeHtml(device.id)}" tabindex="0" role="button" aria-label="${escapeHtml(device.label || device.mac || "")}">
    <title>${escapeHtml(device.label || device.mac || "")}</title>
    <rect class="node-box" x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" rx="10"></rect>
    <circle class="status-dot ${offline ? "offline" : `online ${isWired ? "wired" : "wireless"}`}" cx="${x + 16}" cy="${y + 20}" r="4.5"></circle>
    <text class="node-title" x="${x + 27}" y="${y + 24}">${escapeHtml(title)}</text>
    <text class="node-sub" x="${x + 27}" y="${y + 40}">${escapeHtml(sub)}</text>
    <text class="node-meta" x="${x + 27}" y="${y + 55}">${escapeHtml(meta)}</text>
  </g>`;
}

function buildTopologySvg(mergedGraph, t, selection, showServices = true) {
  const nodes = asArray(mergedGraph?.nodes);
  const edges = asArray(mergedGraph?.edges);
  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  const router = nodes.find((node) => node.type === "router") || null;
  const aps = nodes
    .filter((node) => node.type === "ap")
    .sort((a, b) => String(a.label || "").localeCompare(String(b.label || "")));
  const wireless = nodes.filter((node) => node.type === "wireless_device");
  const wired = nodes.filter((node) => node.type === "wired_device");

  const parentByTarget = new Map();
  const edgeByTarget = new Map();
  for (const edge of edges) {
    if (!parentByTarget.has(edge.target)) {
      parentByTarget.set(edge.target, edge.source);
      edgeByTarget.set(edge.target, edge);
    }
  }

  const servicesByDevice = collectServicesByDevice(nodes, edges);

  const apIds = new Set(aps.map((ap) => ap.id));
  const wirelessByAp = new Map();
  const directWireless = [];
  for (const device of wireless) {
    const parentId = parentByTarget.get(device.id);
    if (apIds.has(parentId)) {
      if (!wirelessByAp.has(parentId)) {
        wirelessByAp.set(parentId, []);
      }
      wirelessByAp.get(parentId).push(device);
    } else {
      directWireless.push(device);
    }
  }

  const groups = [];
  for (const ap of aps) {
    const edge = edgeByTarget.get(ap.id);
    const channel = hasValue(edge?.label) ? `${t("channel_prefix")} ${edge.label}` : null;
    groups.push({
      id: ap.id,
      kind: "ap",
      node: ap,
      title: ap.label || ap.secondary || "AP",
      subtitle: ap.secondary || "",
      edgeLabel: channel,
      devices: sortDevices(wirelessByAp.get(ap.id) || []),
    });
  }
  if (directWireless.length) {
    groups.push({
      id: "wireless-direct",
      kind: "ap",
      node: null,
      title: t("wireless_direct"),
      subtitle: router?.secondary || router?.label || "",
      edgeLabel: null,
      devices: sortDevices(directWireless),
    });
  }
  if (wired.length) {
    const interfaces = [
      ...new Set(wired.map((device) => wiredInterface(device)).filter(Boolean)),
    ];
    groups.push({
      id: "wired-group",
      kind: "wired",
      node: null,
      title: t("wired_group"),
      subtitle: interfaces.join(", "),
      edgeLabel: interfaces.join(", ") || null,
      devices: sortDevices(wired),
    });
  }

  const maxCols = groups.length >= 3 ? 2 : GROUP_COLS;
  for (const group of groups) {
    const count = group.devices.length;
    group.cols = Math.max(1, Math.min(maxCols, count || 1));
    group.rows = Math.ceil(count / group.cols);
    group.width = GROUP_PAD * 2 + group.cols * CARD_W + (group.cols - 1) * CARD_GAP;
    group.rowTops = [];
    if (count) {
      let cursor = 0;
      for (let row = 0; row < group.rows; row += 1) {
        group.rowTops.push(cursor);
        const rowDevices = group.devices.slice(
          row * group.cols,
          (row + 1) * group.cols,
        );
        const rowHeight = rowDevices.reduce(
          (max, device) =>
            Math.max(
              max,
              serviceCellHeight(servicesByDevice.get(device.id) || [], showServices),
            ),
          CARD_H,
        );
        cursor += rowHeight + (row < group.rows - 1 ? CARD_GAP : 0);
      }
      group.height = GROUP_HEADER_H + 10 + cursor + GROUP_PAD;
    } else {
      group.height = GROUP_HEADER_H + 10 + 28 + GROUP_PAD;
    }
  }

  const groupsTotalWidth =
    groups.reduce((sum, group) => sum + group.width, 0) +
    Math.max(0, groups.length - 1) * GROUP_GAP;
  const svgWidth = Math.max(720, groupsTotalWidth + SVG_PAD * 2, ROUTER_W + SVG_PAD * 2);
  const maxGroupHeight = groups.reduce((max, group) => Math.max(max, group.height), 0);
  const svgHeight = groups.length
    ? GROUPS_TOP + maxGroupHeight + SVG_PAD
    : ROUTER_TOP + ROUTER_H + SVG_PAD;

  const routerX = (svgWidth - ROUTER_W) / 2;
  let groupCursor = (svgWidth - groupsTotalWidth) / 2;
  for (const group of groups) {
    group.x = groupCursor;
    group.y = GROUPS_TOP;
    groupCursor += group.width + GROUP_GAP;
  }

  const clientNodes = [...wireless, ...wired];
  const onlineCount = clientNodes.filter((node) => !isOffline(node)).length;

  let svg = `<svg class="topology-svg" viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="${escapeHtml(t("graph"))}" xmlns="http://www.w3.org/2000/svg" style="width:${svgWidth}px;min-width:${Math.round(svgWidth * 0.8)}px;max-width:100%;height:auto;">`;
  svg += `<defs>
    <marker id="ow-arrow-uplink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--info-color, #039be5)"></path></marker>
    <marker id="ow-arrow-wired" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--warning-color, #ffa600)"></path></marker>
  </defs>`;

  if (router) {
    const startX = routerX + ROUTER_W / 2;
    const startY = ROUTER_TOP + ROUTER_H;
    for (const group of groups) {
      const endX = group.x + group.width / 2;
      const endY = GROUPS_TOP;
      const midY = (startY + endY) / 2;
      const edgeClass = group.kind === "wired" ? "wired" : "uplink";
      svg += `<path class="edge ${edgeClass}" d="M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}" marker-end="url(#ow-arrow-${edgeClass})"></path>`;
      if (group.edgeLabel) {
        const label = truncate(group.edgeLabel, 20);
        const labelX = (startX + endX) / 2;
        const labelY = midY;
        const labelW = Math.max(36, textWidth(label, 11) + 16);
        svg += `<g class="edge-label-group">
          <rect class="edge-label-bg" x="${(labelX - labelW / 2).toFixed(1)}" y="${(labelY - 10).toFixed(1)}" width="${labelW.toFixed(1)}" height="20" rx="7"></rect>
          <text class="edge-label" x="${labelX.toFixed(1)}" y="${(labelY + 4).toFixed(1)}" text-anchor="middle">${escapeHtml(label)}</text>
        </g>`;
      }
    }
  }

  for (const group of groups) {
    const gx = group.x;
    const gy = group.y;
    const groupSelected =
      group.node &&
      selection?.kind === group.node.type &&
      String(selection.id) === String(group.node.id);
    const countLabel = `${group.devices.length} ${group.devices.length === 1 ? t("client") : t("clients")}`;
    const pillW = Math.max(38, textWidth(countLabel, 11) + 16);
    const pillX = gx + group.width - GROUP_PAD - pillW;
    const pillY = gy + 14;
    const maxTitleChars = Math.max(
      8,
      Math.floor((group.width - GROUP_PAD * 2 - pillW - 34) / 7.2),
    );
    const maxSubChars = Math.max(
      8,
      Math.floor((group.width - GROUP_PAD * 2) / 6.2),
    );
    const headerAttrs = group.node
      ? ` data-select-kind="${escapeHtml(group.node.type)}" data-select-id="${escapeHtml(group.node.id)}" tabindex="0" role="button"`
      : "";

    svg += `<g class="branch ${group.kind}">`;
    svg += `<rect class="group-box" x="${gx}" y="${gy}" width="${group.width}" height="${group.height}" rx="16"></rect>`;
    svg += `<g class="group-head${groupSelected ? " selected" : ""}"${headerAttrs}>
      <circle class="group-dot ${group.kind}" cx="${gx + GROUP_PAD + 6}" cy="${gy + 20}" r="5"></circle>
      <text class="group-title" x="${gx + GROUP_PAD + 18}" y="${gy + 24}">${escapeHtml(truncate(group.title, maxTitleChars))}</text>
      <text class="group-sub" x="${gx + GROUP_PAD}" y="${gy + 42}">${escapeHtml(truncate(group.subtitle, maxSubChars))}</text>
      <rect class="count-pill-bg" x="${pillX}" y="${pillY}" width="${pillW}" height="22" rx="11"></rect>
      <text class="count-pill-text" x="${pillX + pillW / 2}" y="${pillY + 15}" text-anchor="middle">${escapeHtml(countLabel)}</text>
    </g>`;
    svg += `<line class="group-divider" x1="${gx + GROUP_PAD}" y1="${gy + GROUP_HEADER_H}" x2="${gx + group.width - GROUP_PAD}" y2="${gy + GROUP_HEADER_H}"></line>`;

    if (!group.devices.length) {
      svg += `<text class="empty-text" x="${gx + group.width / 2}" y="${gy + GROUP_HEADER_H + 34}" text-anchor="middle">${escapeHtml(t("no_clients"))}</text>`;
    } else {
      const contentTop = gy + GROUP_HEADER_H + 10;
      group.devices.forEach((device, index) => {
        const column = index % group.cols;
        const row = Math.floor(index / group.cols);
        const x = gx + GROUP_PAD + column * (CARD_W + CARD_GAP);
        const y = contentTop + group.rowTops[row];
        const services = servicesByDevice.get(device.id) || [];
        svg += renderClientCard(device, x, y, services, t, selection);
        svg += renderServiceChips(
          device,
          x,
          y,
          services,
          t,
          selection,
          showServices,
        );
      });
    }
    svg += `</g>`;
  }

  if (router) {
    const selected =
      selection?.kind === "router" && String(selection.id) === String(router.id);
    const title = truncate(router.label || "Router", 25);
    const sub = truncate(router.secondary || "", 24);
    const meta = truncate(
      `${onlineCount}/${clientNodes.length} ${t("online")}`,
      24,
    );
    svg += `<g class="node router${selected ? " selected" : ""}" data-select-kind="router" data-select-id="${escapeHtml(router.id)}" tabindex="0" role="button" aria-label="${escapeHtml(router.label || "Router")}">
      <title>${escapeHtml(router.label || "Router")}</title>
      <rect class="node-box" x="${routerX}" y="${ROUTER_TOP}" width="${ROUTER_W}" height="${ROUTER_H}" rx="16"></rect>
      <text class="node-title" x="${routerX + 20}" y="${ROUTER_TOP + 30}">${escapeHtml(title)}</text>
      <text class="node-sub" x="${routerX + 20}" y="${ROUTER_TOP + 49}">${escapeHtml(sub)}</text>
      <text class="node-meta" x="${routerX + 20}" y="${ROUTER_TOP + 67}">${escapeHtml(meta)}</text>
    </g>`;
  }

  svg += "</svg>";
  return svg;
}

class OpenWrtUbusTopologyPanel extends HTMLElement {
  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: "open" });
    this._shadow.innerHTML = `<style>${PANEL_STYLES}</style><div id="root"></div>`;
    this._root = this._shadow.getElementById("root");
    this._hass = null;
    this._graphs = [];
    this._selectedEntryId = null;
    this._selection = null;
    this._showServices = true;
    this._activeTab = "topology";
    this._deviceFilter = "all";
    this._deviceSearch = "";
    this._serviceFilter = "all";
    this._loading = false;
    this._error = null;
    this._lastUpdated = null;
    this._initialized = false;
    this._connected = false;
    this._timer = null;
    this._renderedLanguage = null;
    this._zeroconfDiscoveries = [];
    this._zeroconfUnsubscribe = null;
    this._ssdpDiscoveries = [];
    this._ssdpUnsubscribe = null;
    this._bindEvents();
  }

  _bindEvents() {
    this._shadow.addEventListener("click", (event) => {
      const action = event.target.closest?.("[data-action]");
      if (action?.dataset.action === "set-tab") {
        this._activeTab = action.dataset.tab || "topology";
        this._render();
        return;
      }
      if (action?.dataset.action === "device-filter") {
        this._deviceFilter = action.dataset.filter || "all";
        this._render();
        return;
      }
      if (action?.dataset.action === "service-filter") {
        this._serviceFilter = action.dataset.filter || "all";
        this._render();
        return;
      }
      if (action?.dataset.action === "toggle-services") {
        this._showServices = !this._showServices;
        this._render();
        return;
      }
      if (action?.dataset.action === "refresh") {
        this._fetchData();
        return;
      }
      const locate = event.target.closest?.("[data-locate-kind]");
      if (locate) {
        this._selection = {
          kind: locate.dataset.locateKind,
          id: locate.dataset.locateId,
        };
        this._activeTab = "topology";
        this._render();
        return;
      }
      const deviceButton = event.target.closest?.("[data-open-device]");
      if (deviceButton) {
        navigateToPath(`/config/devices/device/${deviceButton.dataset.openDevice}`);
        return;
      }
      const target = event.target.closest?.("[data-select-kind]");
      if (target) {
        this._select(target.dataset.selectKind, target.dataset.selectId);
      }
    });
    this._shadow.addEventListener("input", (event) => {
      if (event.target?.id === "device-search") {
        this._deviceSearch = event.target.value || "";
        this._render();
        const input = this._shadow.getElementById("device-search");
        if (input) {
          input.focus();
          const end = input.value.length;
          try {
            input.setSelectionRange(end, end);
          } catch (_err) {
            // Ignore selection errors in older browsers.
          }
        }
      }
    });
    this._shadow.addEventListener("change", (event) => {
      if (event.target?.id === "entry-select") {
        this._selectedEntryId = event.target.value || null;
        this._selection = null;
        this._render();
      }
    });
    this._shadow.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }
      const target = event.target.closest?.("[data-select-kind]");
      if (target) {
        event.preventDefault();
        this._select(target.dataset.selectKind, target.dataset.selectId);
      }
    });
  }

  set hass(hass) {
    const previousHass = this._hass;
    this._hass = hass;
    const language = this._language();
    if (this._initialized && (!previousHass || language !== this._renderedLanguage)) {
      this._render();
    }
    if (!this._initialized) {
      this._initialized = true;
      this._render();
      this._fetchData();
    }
    this._ensureZeroconfSubscription();
    this._ensureSSDPSubscription();
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    this._connected = true;
    if (!this._timer) {
      this._timer = window.setInterval(() => {
        if (!document.hidden) {
          this._fetchData();
        }
      }, REFRESH_MS);
    }
  }

  disconnectedCallback() {
    this._connected = false;
    if (this._timer) {
      window.clearInterval(this._timer);
      this._timer = null;
    }
    if (this._zeroconfUnsubscribe) {
      this._zeroconfUnsubscribe();
      this._zeroconfUnsubscribe = null;
    }
    if (this._ssdpUnsubscribe) {
      this._ssdpUnsubscribe();
      this._ssdpUnsubscribe = null;
    }
  }

  _language() {
    const language = this._hass?.language || navigator.language || "en";
    return String(language).toLowerCase().startsWith("zh") ? "zh" : "en";
  }

  _t(key) {
    const language = this._language();
    return STRINGS[language]?.[key] ?? STRINGS.en[key] ?? key;
  }

  _select(kind, id) {
    if (!kind || !id) {
      return;
    }
    this._selection = { kind, id };
    this._render();
  }

  _mergeDiscoveryByKey(currentItems, event, getKey) {
    const next = [...currentItems];

    for (const item of event.add || []) {
      const index = next.findIndex((existing) => getKey(existing) === getKey(item));
      if (index === -1) {
        next.push(item);
      } else {
        next[index] = item;
      }
    }

    for (const item of event.change || []) {
      const index = next.findIndex((existing) => getKey(existing) === getKey(item));
      if (index !== -1) {
        next[index] = item;
      }
    }

    for (const item of event.remove || []) {
      const index = next.findIndex((existing) => getKey(existing) === getKey(item));
      if (index !== -1) {
        next.splice(index, 1);
      }
    }

    return next;
  }

  async _ensureZeroconfSubscription() {
    if (!this._hass?.connection || this._zeroconfUnsubscribe) {
      return;
    }

    try {
      this._zeroconfUnsubscribe = await this._hass.connection.subscribeMessage(
        (event) => {
          this._zeroconfDiscoveries = this._mergeDiscoveryByKey(
            this._zeroconfDiscoveries,
            event,
            (item) => item.name,
          );
          if (this._connected) {
            this._render();
          }
        },
        { type: "zeroconf/subscribe_discovery" },
      );
    } catch (err) {
      this._error = `Failed to subscribe to zeroconf discovery: ${err?.message || err}`;
      this._render();
    }
  }

  async _ensureSSDPSubscription() {
    if (!this._hass?.connection || this._ssdpUnsubscribe) {
      return;
    }

    try {
      this._ssdpUnsubscribe = await this._hass.connection.subscribeMessage(
        (event) => {
          this._ssdpDiscoveries = this._mergeDiscoveryByKey(
            this._ssdpDiscoveries,
            event,
            (item) => `${item.ssdp_st || ""}|${item.ssdp_location || ""}`,
          );
          if (this._connected) {
            this._render();
          }
        },
        { type: "ssdp/subscribe_discovery" },
      );
    } catch (err) {
      this._error = `Failed to subscribe to SSDP discovery: ${err?.message || err}`;
      this._render();
    }
  }

  async _fetchData() {
    if (!this._hass || this._loading) {
      return;
    }
    this._loading = true;
    this._error = null;
    this._render();
    try {
      const result = await this._hass.callWS({ type: "openwrt_ubus/topology" });
      this._graphs = result.graphs || [];
      if (!this._graphs.some((graph) => graph.entry_id === this._selectedEntryId)) {
        this._selectedEntryId = this._graphs[0]?.entry_id || null;
        this._selection = null;
      }
      this._lastUpdated = new Date();
    } catch (err) {
      this._error = err?.message || String(err);
    } finally {
      this._loading = false;
      this._render();
    }
  }

  _selectedGraph() {
    return (
      this._graphs.find((graph) => graph.entry_id === this._selectedEntryId) ||
      this._graphs[0] ||
      null
    );
  }

  _normalizeHostname(value) {
    if (!value || value === "*" || value === "Unknown IP") {
      return "";
    }
    return String(value)
      .trim()
      .toLowerCase()
      .replace(/\.$/, "")
      .replace(/\.local$/, "")
      .split(".")[0];
  }

  _serviceInstanceName(discovery) {
    const suffix = `.${discovery.type}`;
    return discovery.name.endsWith(suffix)
      ? discovery.name.slice(0, -suffix.length)
      : discovery.name;
  }

  _extractIPsFromUrl(url) {
    if (!url) {
      return [];
    }
    try {
      return [new URL(url).hostname].filter(Boolean);
    } catch (_err) {
      return [];
    }
  }

  _discoveryHostnames(discovery) {
    const properties = discovery.properties || {};
    const candidates = [
      this._serviceInstanceName(discovery),
      properties.host,
      properties.hostname,
      properties.name,
      properties.fn,
    ];
    return [
      ...new Set(candidates.map((value) => this._normalizeHostname(value)).filter(Boolean)),
    ];
  }

  _addIndexValue(index, key, node) {
    if (!key) {
      return;
    }
    const current = index.get(key) || [];
    current.push(node);
    index.set(key, current);
  }

  _uniqueIndexedNode(index, keys) {
    for (const key of keys) {
      const matches = index.get(key) || [];
      if (matches.length === 1) {
        return matches[0];
      }
    }
    return null;
  }

  _graphWithZeroconf(graph) {
    if (!graph || !this._zeroconfDiscoveries.length) {
      return graph;
    }

    const deviceNodes = graph.nodes.filter(
      (node) => node.type === "wired_device" || node.type === "wireless_device",
    );
    const ipIndex = new Map();
    const hostnameIndex = new Map();

    for (const node of deviceNodes) {
      this._addIndexValue(ipIndex, node.ip_address, node);
      this._addIndexValue(hostnameIndex, this._normalizeHostname(node.hostname), node);
      this._addIndexValue(hostnameIndex, this._normalizeHostname(node.label), node);
    }

    const extraNodes = [];
    const extraEdges = [];

    for (const discovery of this._zeroconfDiscoveries) {
      const parentNode =
        this._uniqueIndexedNode(ipIndex, discovery.ip_addresses || []) ||
        this._uniqueIndexedNode(hostnameIndex, this._discoveryHostnames(discovery));

      if (!parentNode) {
        continue;
      }

      const nodeId = `protocol:zeroconf:${parentNode.id}:${discovery.name}`;
      const serviceName = this._serviceInstanceName(discovery);
      extraNodes.push({
        id: nodeId,
        type: "protocol_zeroconf",
        label: `${serviceName} (zeroconf)`,
        secondary: [discovery.type, ...(discovery.ip_addresses || [])]
          .filter(Boolean)
          .join(" | "),
        details: [
          discovery.type ? `Service: ${discovery.type}` : null,
          discovery.port ? `Port: ${discovery.port}` : null,
          discovery.ip_addresses?.length
            ? `IPs: ${discovery.ip_addresses.join(", ")}`
            : null,
          discovery.properties?.host ? `Host: ${discovery.properties.host}` : null,
          discovery.properties?.hostname
            ? `Hostname: ${discovery.properties.hostname}`
            : null,
          discovery.properties?.fn ? `Friendly name: ${discovery.properties.fn}` : null,
        ],
        discovery_type: discovery.type,
        port: discovery.port,
        status: "online",
      });
      extraEdges.push({
        source: parentNode.id,
        target: nodeId,
        kind: "protocol_zeroconf",
        active: parentNode.connected !== false,
      });
    }

    if (!extraNodes.length) {
      return graph;
    }

    return {
      ...graph,
      nodes: [...graph.nodes, ...extraNodes],
      edges: [...graph.edges, ...extraEdges],
    };
  }

  _ssdpProtocolTag(discovery) {
    const values = [
      discovery.ssdp_st,
      discovery.ssdp_nt,
      discovery.name,
      discovery.upnp?.deviceType,
      discovery.upnp?.friendlyName,
      discovery.ssdp_server,
    ]
      .filter(Boolean)
      .map((value) => String(value).toLowerCase());

    if (values.some((value) => value.includes("dlna"))) {
      return "dlna/ssdp";
    }
    if (values.some((value) => value.includes("upnp"))) {
      return "upnp/ssdp";
    }
    return "ssdp";
  }

  _ssdpDisplayName(discovery) {
    return (
      discovery.name ||
      discovery.upnp?.friendlyName ||
      discovery.upnp?.modelName ||
      discovery.upnp?.deviceType ||
      discovery.ssdp_st ||
      "SSDP service"
    );
  }

  _ssdpHostnames(discovery) {
    const candidates = [
      discovery.name,
      discovery.upnp?.friendlyName,
      discovery.upnp?.modelName,
      discovery.ssdp_headers?.HOST,
      discovery.ssdp_headers?.Host,
      discovery.ssdp_headers?.host,
    ];
    return [
      ...new Set(candidates.map((value) => this._normalizeHostname(value)).filter(Boolean)),
    ];
  }

  _graphWithSSDP(graph) {
    if (!graph || !this._ssdpDiscoveries.length) {
      return graph;
    }

    const deviceNodes = graph.nodes.filter(
      (node) => node.type === "wired_device" || node.type === "wireless_device",
    );
    const ipIndex = new Map();
    const hostnameIndex = new Map();

    for (const node of deviceNodes) {
      this._addIndexValue(ipIndex, node.ip_address, node);
      this._addIndexValue(hostnameIndex, this._normalizeHostname(node.hostname), node);
      this._addIndexValue(hostnameIndex, this._normalizeHostname(node.label), node);
    }

    const extraNodes = [];
    const extraEdges = [];

    for (const discovery of this._ssdpDiscoveries) {
      const locationIPs = [
        ...this._extractIPsFromUrl(discovery.ssdp_location),
        ...(discovery.ssdp_all_locations || []).flatMap((url) =>
          this._extractIPsFromUrl(url),
        ),
      ];

      const parentNode =
        this._uniqueIndexedNode(ipIndex, locationIPs) ||
        this._uniqueIndexedNode(hostnameIndex, this._ssdpHostnames(discovery));

      if (!parentNode) {
        continue;
      }

      const tag = this._ssdpProtocolTag(discovery);
      const displayName = this._ssdpDisplayName(discovery);
      const nodeId = `protocol:ssdp:${parentNode.id}:${discovery.ssdp_st || "unknown"}:${discovery.ssdp_location || displayName}`;
      extraNodes.push({
        id: nodeId,
        type: "protocol_ssdp",
        label: `${displayName} (${tag})`,
        secondary: [discovery.ssdp_st, discovery.ssdp_location]
          .filter(Boolean)
          .join(" | "),
        details: [
          discovery.ssdp_st ? `ST: ${discovery.ssdp_st}` : null,
          discovery.ssdp_nt ? `NT: ${discovery.ssdp_nt}` : null,
          discovery.ssdp_location ? `Location: ${discovery.ssdp_location}` : null,
          discovery.upnp?.deviceType ? `Device type: ${discovery.upnp.deviceType}` : null,
          discovery.upnp?.friendlyName
            ? `Friendly name: ${discovery.upnp.friendlyName}`
            : null,
          discovery.ssdp_server ? `Server: ${discovery.ssdp_server}` : null,
        ],
        discovery_type: discovery.ssdp_st,
        status: "online",
      });
      extraEdges.push({
        source: parentNode.id,
        target: nodeId,
        kind: "protocol_ssdp",
        active: parentNode.connected !== false,
      });
    }

    if (!extraNodes.length) {
      return graph;
    }

    return {
      ...graph,
      nodes: [...graph.nodes, ...extraNodes],
      edges: [...graph.edges, ...extraEdges],
    };
  }

  _mergedGraph(graph) {
    return this._graphWithSSDP(this._graphWithZeroconf(graph));
  }

  _normalizeSelection(mergedGraph) {
    const nodes = asArray(mergedGraph?.nodes);
    if (
      this._selection?.id &&
      nodes.some(
        (node) =>
          node.id === this._selection.id && node.type === this._selection.kind,
      )
    ) {
      return this._selection;
    }
    const router = nodes.find((node) => node.type === "router");
    if (router) {
      return { kind: "router", id: router.id };
    }
    const first = nodes.find(
      (node) => node.type !== "protocol_zeroconf" && node.type !== "protocol_ssdp",
    );
    return first ? { kind: first.type, id: first.id } : null;
  }

  _renderDetails(node, mergedGraph, t) {
    if (!node) {
      return `<p class="hint">${escapeHtml(t("select_hint"))}</p>`;
    }
    const offline = isOffline(node);
    const typeKey =
      node.type === "router"
        ? "type_router"
        : node.type === "ap"
          ? "type_ap"
          : node.type === "wired_device"
            ? "type_wired"
            : "type_wireless";
    const statusPill = `<span class="pill ${offline ? "status-offline" : "status-online"}">${escapeHtml(offline ? t("offline") : t("online"))}</span>`;

    const nodes = asArray(mergedGraph?.nodes);
    const edges = asArray(mergedGraph?.edges);
    const parentNode = findParentNode(mergedGraph, node);
    const services = collectServicesByDevice(nodes, edges).get(node.id) || [];

    const rows = [];
    const addRow = (label, value) => {
      if (hasValue(value)) {
        rows.push(kv(label, escapeHtml(value)));
      }
    };

    if (node.type === "router") {
      addRow(t("host"), node.secondary);
      addRow(
        t("hostname"),
        node.hostname && node.hostname !== node.label ? node.hostname : null,
      );
      addRow(t("model"), node.model || node.system);
      addRow(t("firmware"), node.firmware);
      addRow(t("kernel"), node.kernel);
      addRow(t("uptime"), formatDuration(node.uptime));
      addRow(t("load"), formatLoad(node.load));
      addRow(t("memory"), formatMemory(node.memory));
      addRow(
        t("summary_aps"),
        String(nodes.filter((item) => item.type === "ap").length),
      );
      const clients = nodes.filter(
        (item) =>
          item.type === "wireless_device" || item.type === "wired_device",
      );
      addRow(
        t("summary_online"),
        `${clients.filter((item) => !isOffline(item)).length}/${clients.length}`,
      );
    } else if (node.type === "ap") {
      addRow(t("interface"), node.interface || node.secondary);
      addRow(t("mode"), node.mode);
      addRow(t("channel"), formatChannel(node, t));
      addRow(t("band"), node.band);
      addRow(t("encryption"), node.encryption);
      addRow(t("txpower"), formatPower(node.txpower));
      const clients = nodes.filter(
        (item) =>
          item.type === "wireless_device" &&
          edges.some((edge) => edge.source === node.id && edge.target === item.id),
      );
      const onlineClients = clients.filter((item) => !isOffline(item)).length;
      addRow(t("clients_connected"), `${onlineClients}/${clients.length}`);
    } else if (node.type === "wireless_device") {
      addRow(t("connection"), parentNode?.label || node.ap_ssid);
      addRow(
        t("hostname"),
        node.hostname && node.hostname !== node.label ? node.hostname : null,
      );
      addRow(
        t("ip_address"),
        node.ip_address && node.ip_address !== "Unknown IP"
          ? node.ip_address
          : null,
      );
      addRow(t("mac_address"), node.mac || node.secondary);
      addRow(t("signal"), hasValue(node.signal) ? `${node.signal} dBm` : null);
      addRow(t("noise"), hasValue(node.noise) ? `${node.noise} dBm` : null);
      addRow(t("connected_time"), formatDuration(node.connected_time));
      addRow(t("traffic"), formatTraffic(node));
    } else if (node.type === "wired_device") {
      addRow(t("interface"), wiredInterface(node));
      addRow(
        t("hostname"),
        node.hostname && node.hostname !== node.label ? node.hostname : null,
      );
      addRow(
        t("ip_address"),
        node.ip_address && node.ip_address !== "Unknown IP"
          ? node.ip_address
          : null,
      );
      addRow(
        t("ipv6_address"),
        node.ipv6 && node.ipv6 !== node.ip_address ? node.ipv6 : null,
      );
      addRow(t("mac_address"), node.mac || node.secondary);
      addRow(t("link_state"), node.state);
      addRow(t("confidence"), node.confidence);
    }

    const deviceButton = node.device_id
      ? `<button class="primary open-device" data-open-device="${escapeHtml(node.device_id)}">${escapeHtml(t("open_device"))}</button>`
      : "";

    let servicesHtml = "";
    if (services.length) {
      const items = services
        .map((service) => {
          const protocol = serviceProtocol(service);
          const metaParts = [];
          if (hasValue(service.discovery_type)) {
            metaParts.push(service.discovery_type);
          }
          if (hasValue(service.port)) {
            metaParts.push(`${t("port")} ${service.port}`);
          }
          const detailLines = asArray(service.details)
            .filter(
              (line) =>
                hasValue(line) && !/^(Service|Port):/i.test(String(line)),
            )
            .map((line) => `<div class="service-line">${escapeHtml(line)}</div>`)
            .join("");
          return `<div class="service-item">
            <div class="service-item-head">
              <span class="protocol-badge ${protocol}">${escapeHtml(protocol === "ssdp" ? t("service_protocol_ssdp") : t("service_protocol_zeroconf"))}</span>
              <span class="service-title">${escapeHtml(serviceShortName(service))}</span>
            </div>
            ${metaParts.length ? `<div class="service-meta">${escapeHtml(metaParts.join(" · "))}</div>` : ""}
            ${detailLines}
          </div>`;
        })
        .join("");
      servicesHtml = `<h3>${escapeHtml(t("services"))} <span class="count-badge">${services.length}</span></h3>${items}`;
    }

    return `<div class="details-head">
      <div>
        <div class="eyebrow">${escapeHtml(t(typeKey))}</div>
        <h2>${escapeHtml(node.label || node.secondary || "")}</h2>
      </div>
      ${statusPill}
    </div>
    <dl class="details-list">${rows.join("")}</dl>
    ${deviceButton}
    ${servicesHtml}
    <p class="hint">${escapeHtml(t("select_hint"))}</p>`;
  }

  _renderTabs(t, counts) {
    const tabs = [
      ["topology", t("tab_topology"), null],
      ["devices", t("tab_devices"), counts.devices],
      ["aps", t("tab_aps"), counts.aps],
      ["services", t("tab_services"), counts.services],
    ];
    return `<nav class="tabs-bar" role="tablist">${tabs
      .map(([id, label, count]) => {
        const active = this._activeTab === id;
        return `<button type="button" class="tab-button${active ? " active" : ""}" role="tab" aria-selected="${active}" data-action="set-tab" data-tab="${id}">
          <span>${escapeHtml(label)}</span>${count === null ? "" : `<span class="tab-count">${count}</span>`}
        </button>`;
      })
      .join("")}</nav>`;
  }

  _renderTopologyTab(ctx) {
    const {
      t,
      graph,
      mergedGraph,
      selection,
      selectedNode,
      serviceNodes,
      totalServices,
      showServices,
    } = ctx;
    const serviceLegend = [];
    if (showServices && serviceNodes.some((node) => node.type === "protocol_zeroconf")) {
      serviceLegend.push(
        `<span><i class="legend-swatch zeroconf"></i>${escapeHtml(t("legend_zeroconf"))}</span>`,
      );
    }
    if (showServices && serviceNodes.some((node) => node.type === "protocol_ssdp")) {
      serviceLegend.push(
        `<span><i class="legend-swatch ssdp"></i>${escapeHtml(t("legend_ssdp"))}</span>`,
      );
    }
    const legend = `<div class="legend">
      <span><i class="legend-swatch router"></i>${escapeHtml(t("legend_router"))}</span>
      <span><i class="legend-swatch ap"></i>${escapeHtml(t("legend_ap"))}</span>
      <span><i class="legend-swatch wireless"></i>${escapeHtml(t("legend_wireless"))}</span>
      <span><i class="legend-swatch wired"></i>${escapeHtml(t("legend_wired"))}</span>
      <span><i class="legend-swatch offline"></i>${escapeHtml(t("legend_offline"))}</span>
      ${serviceLegend.join("")}
    </div>`;
    const servicesToggle = totalServices
      ? `<button type="button" class="toggle-button${this._showServices ? " active" : ""}" data-action="toggle-services" aria-pressed="${this._showServices}">
          <span class="toggle-dot"></span>${escapeHtml(t("services_toggle"))} (${totalServices})
        </button>`
      : "";

    return `<div class="layout">
      <section class="card graph-card">
        <div class="section-head">
          <div>
            <h2>${escapeHtml(t("graph"))}</h2>
            <div class="section-sub">${escapeHtml(graph.title || graph.host || "")}</div>
          </div>
          <div class="section-tools">
            ${servicesToggle}
            ${legend}
          </div>
        </div>
        <div class="graph-wrap">${buildTopologySvg(mergedGraph, t, selection, showServices)}</div>
      </section>
      <aside class="card details-card">
        <div class="section-head"><h2>${escapeHtml(t("details"))}</h2></div>
        ${this._renderDetails(selectedNode, mergedGraph, t)}
      </aside>
    </div>`;
  }

  _renderDevicesTab(ctx) {
    const {
      t,
      mergedGraph,
      edges,
      wirelessNodes,
      wiredNodes,
      clientNodes,
      onlineCount,
      servicesByDevice,
    } = ctx;
    const query = String(this._deviceSearch || "").trim().toLowerCase();
    const filter = this._deviceFilter || "all";
    const filterCounts = {
      all: clientNodes.length,
      wireless: wirelessNodes.length,
      wired: wiredNodes.length,
      online: onlineCount,
      offline: clientNodes.length - onlineCount,
    };
    const filterLabels = {
      all: t("filter_all"),
      wireless: t("filter_wireless"),
      wired: t("filter_wired"),
      online: t("filter_online"),
      offline: t("filter_offline"),
    };
    const chips = Object.keys(filterLabels)
      .map(
        (key) => `<button type="button" class="chip-button${filter === key ? " active" : ""}" data-action="device-filter" data-filter="${key}">
          ${escapeHtml(filterLabels[key])}<span class="chip-count">${filterCounts[key]}</span>
        </button>`,
      )
      .join("");

    const filtered = sortDevices(
      clientNodes.filter((node) => {
        if (filter === "wireless" && node.type !== "wireless_device") {
          return false;
        }
        if (filter === "wired" && node.type !== "wired_device") {
          return false;
        }
        if (filter === "online" && isOffline(node)) {
          return false;
        }
        if (filter === "offline" && !isOffline(node)) {
          return false;
        }
        if (!query) {
          return true;
        }
        const parent = findParentNode(mergedGraph, node);
        const haystack = [
          node.label,
          node.hostname,
          node.mac,
          node.ip_address,
          node.ipv6,
          node.ap_ssid,
          node.interface,
          node.secondary,
          parent?.label,
        ]
          .filter(hasValue)
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      }),
    );

    const rows = filtered
      .map((node) => {
        const offline = isOffline(node);
        const isWired = node.type === "wired_device";
        const parent = findParentNode(mergedGraph, node);
        const parentEdge = edges.find((edge) => edge.target === node.id);
        const connection = isWired
          ? wiredInterface(node)
          : parent?.label || node.ap_ssid || parentEdge?.label || "";
        const ip =
          node.ip_address && node.ip_address !== "Unknown IP" ? node.ip_address : "";
        const secondaryIp = node.ipv6 && node.ipv6 !== ip ? node.ipv6 : "";
        const services = servicesByDevice.get(node.id) || [];
        const typeLabel = isWired
          ? t("type_wired_badge")
          : t("type_wireless_badge");
        const traffic = formatTraffic(node);
        let signalPrimary = "—";
        const signalSub = [];
        if (isWired) {
          signalPrimary = node.state || wiredInterface(node) || "—";
          if (traffic) {
            signalSub.push(traffic);
          }
        } else {
          signalPrimary = hasValue(node.signal) ? `${node.signal} dBm` : "—";
          if (hasValue(node.noise)) {
            signalSub.push(`${t("noise")} ${node.noise} dBm`);
          }
          if (traffic) {
            signalSub.push(traffic);
          }
        }
        const locateBtn = `<button type="button" class="mini-button" data-locate-kind="${escapeHtml(node.type)}" data-locate-id="${escapeHtml(node.id)}">${escapeHtml(t("locate"))}</button>`;
        const openBtn = node.device_id
          ? `<button type="button" class="mini-button primary-mini" data-open-device="${escapeHtml(node.device_id)}">${escapeHtml(t("open_device"))}</button>`
          : "";
        return `<tr>
          <td>
            <div class="device-cell">
              <span class="status-dot-inline ${offline ? "offline" : isWired ? "wired" : "wireless"}"></span>
              <div>
                <div class="device-cell-title">${escapeHtml(node.label || node.mac || "")}</div>
                <div class="device-cell-sub">${escapeHtml(node.mac || "")}</div>
              </div>
            </div>
          </td>
          <td><span class="type-badge ${isWired ? "wired" : "wireless"}">${escapeHtml(typeLabel)}</span></td>
          <td>${escapeHtml(connection || "—")}</td>
          <td>
            <div>${escapeHtml(ip || "—")}</div>
            ${secondaryIp ? `<div class="device-cell-sub">${escapeHtml(secondaryIp)}</div>` : ""}
          </td>
          <td>
            <div>${escapeHtml(signalPrimary)}</div>
            ${signalSub.length ? `<div class="device-cell-sub">${escapeHtml(signalSub.join(" · "))}</div>` : ""}
          </td>
          <td>${services.length ? `<span class="count-badge neutral">${services.length}</span>` : "—"}</td>
          <td><span class="pill ${offline ? "status-offline" : "status-online"}">${escapeHtml(offline ? t("offline") : t("online"))}</span></td>
          <td><div class="row-actions">${locateBtn}${openBtn}</div></td>
        </tr>`;
      })
      .join("");

    const table = filtered.length
      ? `<div class="table-wrap">
          <table class="devices-table">
            <thead>
              <tr>
                <th>${escapeHtml(t("col_device"))}</th>
                <th>${escapeHtml(t("col_type"))}</th>
                <th>${escapeHtml(t("col_connection"))}</th>
                <th>${escapeHtml(t("col_ip"))}</th>
                <th>${escapeHtml(t("col_signal_traffic"))}</th>
                <th>${escapeHtml(t("col_services"))}</th>
                <th>${escapeHtml(t("col_status"))}</th>
                <th>${escapeHtml(t("col_actions"))}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>`
      : `<div class="empty-inline">${escapeHtml(t("no_devices"))}</div>`;

    return `<div class="tab-stack">
      <div class="tab-header">
        <div>
          <h2>${escapeHtml(t("tab_devices"))}</h2>
          <div class="section-sub">${escapeHtml(t("devices_subtitle"))}</div>
        </div>
        <div class="tab-header-meta">${filtered.length} / ${clientNodes.length}</div>
      </div>
      <section class="card">
        <div class="table-toolbar">
          <input type="search" id="device-search" class="search-input" placeholder="${escapeHtml(t("search_devices"))}" value="${escapeHtml(this._deviceSearch || "")}">
          <div class="filter-chips">${chips}</div>
        </div>
        ${table}
      </section>
    </div>`;
  }

  _renderAccessPointsTab(ctx) {
    const {
      t,
      edges,
      routerNode,
      apNodes,
      wirelessNodes,
      clientNodes,
      onlineCount,
      servicesByDevice,
    } = ctx;
    const infoItems = [];
    const addInfo = (label, value) => {
      if (hasValue(value)) {
        infoItems.push(
          `<div class="info-item"><div class="info-label">${escapeHtml(label)}</div><div class="info-value">${escapeHtml(value)}</div></div>`,
        );
      }
    };
    let routerCard = "";
    if (routerNode) {
      addInfo(t("host"), routerNode.secondary);
      addInfo(
        t("hostname"),
        routerNode.hostname && routerNode.hostname !== routerNode.label
          ? routerNode.hostname
          : null,
      );
      addInfo(t("model"), routerNode.model || routerNode.system);
      addInfo(t("firmware"), routerNode.firmware);
      addInfo(t("kernel"), routerNode.kernel);
      addInfo(t("uptime"), formatDuration(routerNode.uptime));
      addInfo(t("load"), formatLoad(routerNode.load));
      addInfo(t("memory"), formatMemory(routerNode.memory));
      addInfo(t("summary_aps"), String(apNodes.length));
      addInfo(
        t("summary_online"),
        `${onlineCount}/${clientNodes.length}`,
      );
      const routerActions = [
        `<button type="button" class="mini-button" data-locate-kind="router" data-locate-id="${escapeHtml(routerNode.id)}">${escapeHtml(t("locate"))}</button>`,
        routerNode.device_id
          ? `<button type="button" class="mini-button primary-mini" data-open-device="${escapeHtml(routerNode.device_id)}">${escapeHtml(t("open_device"))}</button>`
          : "",
      ]
        .filter(Boolean)
        .join("");
      routerCard = `<section class="card router-card">
        <div class="section-head">
          <div>
            <div class="eyebrow">${escapeHtml(t("type_router"))}</div>
            <h2>${escapeHtml(routerNode.label || routerNode.secondary || "")}</h2>
          </div>
          <div class="row-actions">${routerActions}</div>
        </div>
        <div class="info-grid">${infoItems.join("")}</div>
      </section>`;
    }

    const apCards = apNodes
      .map((ap) => {
        const clients = sortDevices(
          wirelessNodes.filter((device) =>
            edges.some(
              (edge) => edge.source === ap.id && edge.target === device.id,
            ),
          ),
        );
        const onlineClients = clients.filter((device) => !isOffline(device)).length;
        const metaChips = [];
        const channelText = formatChannel(ap, t);
        if (channelText) {
          metaChips.push(channelText);
        }
        if (hasValue(ap.band)) {
          metaChips.push(`${t("band")}: ${ap.band}`);
        }
        if (hasValue(ap.mode)) {
          metaChips.push(`${t("mode")}: ${ap.mode}`);
        }
        if (hasValue(ap.encryption)) {
          metaChips.push(`${t("encryption")}: ${ap.encryption}`);
        }
        if (hasValue(ap.txpower)) {
          metaChips.push(`${t("txpower")}: ${formatPower(ap.txpower)}`);
        }
        const clientRows = clients.length
          ? clients
              .map((device) => {
                const offline = isOffline(device);
                const services = servicesByDevice.get(device.id) || [];
                const parts = [];
                if (hasValue(device.signal)) {
                  parts.push(`${device.signal} dBm`);
                }
                const ip =
                  device.ip_address && device.ip_address !== "Unknown IP"
                    ? device.ip_address
                    : "";
                if (ip) {
                  parts.push(ip);
                }
                if (services.length) {
                  parts.push(serviceCountLabel(services.length, t));
                }
                return `<button type="button" class="ap-client-row${offline ? " offline" : ""}" data-locate-kind="wireless_device" data-locate-id="${escapeHtml(device.id)}">
                  <span class="status-dot-inline ${offline ? "offline" : "wireless"}"></span>
                  <span class="ap-client-name">${escapeHtml(device.label || device.mac || "")}</span>
                  <span class="ap-client-meta">${escapeHtml(parts.join(" · ") || "—")}</span>
                </button>`;
              })
              .join("")
          : `<div class="empty-inline">${escapeHtml(t("no_clients"))}</div>`;
        return `<article class="card ap-card">
          <div class="section-head">
            <div>
              <div class="eyebrow">${escapeHtml(t("type_ap"))}</div>
              <h2>${escapeHtml(ap.label || ap.ssid || "")}</h2>
              <div class="section-sub">${escapeHtml([ap.interface, ap.mode, ap.band].filter(hasValue).join(" · "))}</div>
            </div>
            <span class="pill status-online">${escapeHtml(t("online"))}</span>
          </div>
          ${metaChips.length ? `<div class="meta-chips">${metaChips.map((chip) => `<span class="meta-chip">${escapeHtml(chip)}</span>`).join("")}</div>` : ""}
          <div class="ap-card-head">
            <h3>${escapeHtml(t("clients_connected"))} <span class="count-badge neutral">${onlineClients}/${clients.length}</span></h3>
            <button type="button" class="mini-button" data-locate-kind="ap" data-locate-id="${escapeHtml(ap.id)}">${escapeHtml(t("locate"))}</button>
          </div>
          <div class="ap-clients">${clientRows}</div>
        </article>`;
      })
      .join("");

    const apGrid = apNodes.length
      ? `<div class="ap-grid">${apCards}</div>`
      : `<div class="card empty-inline">${escapeHtml(t("no_data"))}</div>`;

    return `<div class="tab-stack">
      <div class="tab-header">
        <div>
          <h2>${escapeHtml(t("tab_aps"))}</h2>
          <div class="section-sub">${escapeHtml(t("aps_subtitle"))}</div>
        </div>
      </div>
      ${routerCard}
      ${apGrid}
    </div>`;
  }

  _renderServicesTab(ctx) {
    const { t, nodes, servicesByDevice } = ctx;
    const filter = this._serviceFilter || "all";
    const allServices = [];
    for (const list of servicesByDevice.values()) {
      allServices.push(...list);
    }
    const counts = {
      all: allServices.length,
      zeroconf: allServices.filter(
        (service) => serviceProtocol(service) === "zeroconf",
      ).length,
      ssdp: allServices.filter((service) => serviceProtocol(service) === "ssdp")
        .length,
    };
    const filterDefs = [["all", t("filter_all"), counts.all]];
    if (counts.zeroconf) {
      filterDefs.push([
        "zeroconf",
        t("service_protocol_zeroconf"),
        counts.zeroconf,
      ]);
    }
    if (counts.ssdp) {
      filterDefs.push(["ssdp", t("service_protocol_ssdp"), counts.ssdp]);
    }
    const chips = filterDefs
      .map(
        ([key, label, count]) =>
          `<button type="button" class="chip-button${filter === key ? " active" : ""}" data-action="service-filter" data-filter="${key}">${escapeHtml(label)}<span class="chip-count">${count}</span></button>`,
      )
      .join("");

    const nodeById = new Map(nodes.map((node) => [node.id, node]));
    const groups = [];
    for (const [deviceId, list] of servicesByDevice.entries()) {
      const services = list.filter(
        (service) =>
          filter === "all" || serviceProtocol(service) === filter,
      );
      if (!services.length) {
        continue;
      }
      groups.push({ host: nodeById.get(deviceId) || null, services });
    }
    groups.sort((a, b) =>
      String(a.host?.label || "").localeCompare(String(b.host?.label || "")),
    );

    const groupCards = groups
      .map(({ host, services }) => {
        const hostTypeKey = host
          ? host.type === "wireless_device"
            ? "type_wireless"
            : host.type === "wired_device"
              ? "type_wired"
              : "type_ap"
          : "unknown_device";
        const hostLabel = host?.label || host?.secondary || t("unknown_device");
        const hostIp =
          host?.ip_address && host.ip_address !== "Unknown IP"
            ? host.ip_address
            : "";
        const hostSub = [hostIp, host?.mac].filter(hasValue).join(" · ");
        const locate = host
          ? `<button type="button" class="mini-button" data-locate-kind="${escapeHtml(host.type)}" data-locate-id="${escapeHtml(host.id)}">${escapeHtml(t("locate"))}</button>`
          : "";
        const items = services
          .map((service) => {
            const protocol = serviceProtocol(service);
            const metaParts = [];
            if (hasValue(service.discovery_type)) {
              metaParts.push(service.discovery_type);
            }
            if (hasValue(service.port)) {
              metaParts.push(`${t("port")} ${service.port}`);
            }
            const detailLines = asArray(service.details)
              .filter(
                (line) =>
                  hasValue(line) && !/^(Service|Port):/i.test(String(line)),
              )
              .map(
                (line) => `<div class="service-line">${escapeHtml(line)}</div>`,
              )
              .join("");
            return `<div class="service-item">
              <div class="service-item-head">
                <span class="protocol-badge ${protocol}">${escapeHtml(protocol === "ssdp" ? t("service_protocol_ssdp") : t("service_protocol_zeroconf"))}</span>
                <span class="service-title">${escapeHtml(serviceShortName(service))}</span>
              </div>
              ${metaParts.length ? `<div class="service-meta">${escapeHtml(metaParts.join(" · "))}</div>` : ""}
              ${detailLines}
            </div>`;
          })
          .join("");
        return `<article class="card service-group-card">
          <div class="section-head">
            <div>
              <div class="eyebrow">${escapeHtml(t(hostTypeKey))}</div>
              <h2>${escapeHtml(hostLabel)}</h2>
              ${hostSub ? `<div class="section-sub">${escapeHtml(hostSub)}</div>` : ""}
            </div>
            ${locate}
          </div>
          <div class="service-grid">${items}</div>
        </article>`;
      })
      .join("");

    return `<div class="tab-stack">
      <div class="tab-header">
        <div>
          <h2>${escapeHtml(t("tab_services"))}</h2>
          <div class="section-sub">${escapeHtml(t("services_subtitle"))}</div>
        </div>
      </div>
      ${
        allServices.length
          ? `<div class="filter-chips">${chips}</div>`
          : ""
      }
      ${
        groups.length
          ? groupCards
          : `<div class="card empty-card">
              <h2>${escapeHtml(t("no_services"))}</h2>
              <p class="hint">${escapeHtml(t("no_services_hint"))}</p>
            </div>`
      }
    </div>`;
  }

  _header(t, graphs, graph) {
    const options = graphs
      .map(
        (item) =>
          `<option value="${escapeHtml(item.entry_id)}"${item.entry_id === graph?.entry_id ? " selected" : ""}>${escapeHtml(item.title || item.entry_id)}</option>`,
      )
      .join("");
    const updated = this._lastUpdated
      ? `${t("updated")}: ${this._lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
      : t("auto_refresh");
    return `<header class="page-header">
      <div class="header-copy">
        <div class="eyebrow">${escapeHtml(t("eyebrow"))}</div>
        <h1>${escapeHtml(t("title"))}</h1>
        <div class="subtitle">${escapeHtml(t("subtitle"))}</div>
      </div>
      <div class="header-controls">
        ${graphs.length > 1 ? `<label class="select-label" for="entry-select">${escapeHtml(t("entry"))}<select id="entry-select">${options}</select></label>` : ""}
        <div class="updated">${escapeHtml(updated)}</div>
        <button class="primary refresh-button" data-action="refresh" ${this._loading ? "disabled" : ""}>
          <span class="refresh-icon">${this._loading ? "…" : "↻"}</span>${escapeHtml(this._loading ? t("refreshing") : t("refresh"))}
        </button>
      </div>
    </header>`;
  }

  _render() {
    if (!this._root) {
      return;
    }
    const language = this._language();
    this._renderedLanguage = language;
    const t = (key) => STRINGS[language]?.[key] ?? STRINGS.en[key] ?? key;
    t.lang = language;

    const graphs = asArray(this._graphs);
    const graph = this._selectedGraph();
    const header = this._header(t, graphs, graph);

    if (this._error) {
      this._root.innerHTML = `<div class="page">
        ${header}
        <div class="card error-card">
          <h2>${escapeHtml(t("error_loading"))}</h2>
          <p>${escapeHtml(this._error)}</p>
          <button class="primary" data-action="refresh">${escapeHtml(t("retry"))}</button>
        </div>
      </div>`;
      return;
    }

    if (!graph) {
      const body = this._loading
        ? `<div class="card loading-card"><span class="spinner"></span><span>${escapeHtml(t("loading"))}</span></div>`
        : `<div class="card empty-card">${escapeHtml(t("no_data"))}</div>`;
      this._root.innerHTML = `<div class="page">${header}${body}</div>`;
      return;
    }

    const mergedGraph = this._mergedGraph(graph);
    const selection = this._normalizeSelection(mergedGraph);
    this._selection = selection;
    const selectedNode = selection
      ? asArray(mergedGraph.nodes).find(
          (node) => node.id === selection.id && node.type === selection.kind,
        )
      : null;

    const nodes = asArray(mergedGraph.nodes);
    const edges = asArray(mergedGraph.edges);
    const routerNodes = nodes.filter((node) => node.type === "router");
    const apNodes = nodes.filter((node) => node.type === "ap");
    const wirelessNodes = nodes.filter((node) => node.type === "wireless_device");
    const wiredNodes = nodes.filter((node) => node.type === "wired_device");
    const serviceNodes = nodes.filter(
      (node) => node.type === "protocol_zeroconf" || node.type === "protocol_ssdp",
    );
    const totalServices = serviceNodes.length;
    const showServices = this._showServices && totalServices > 0;
    const clientNodes = [...wirelessNodes, ...wiredNodes];
    const onlineCount = clientNodes.filter((node) => !isOffline(node)).length;
    const servicesByDevice = collectServicesByDevice(nodes, edges);

    if (!["topology", "devices", "aps", "services"].includes(this._activeTab)) {
      this._activeTab = "topology";
    }

    const summary = [
      [t("summary_routers"), String(routerNodes.length)],
      [t("summary_aps"), String(apNodes.length)],
      [t("summary_wireless"), String(wirelessNodes.length)],
      [t("summary_wired"), String(wiredNodes.length)],
      [t("summary_online"), `${onlineCount}/${clientNodes.length}`],
      [t("summary_services"), String(totalServices)],
    ]
      .map(
        ([label, value]) => `<div class="summary-item card">
          <div class="summary-label">${escapeHtml(label)}</div>
          <div class="summary-value">${escapeHtml(value)}</div>
        </div>`,
      )
      .join("");

    const tabs = this._renderTabs(t, {
      devices: clientNodes.length,
      aps: apNodes.length,
      services: totalServices,
    });

    const ctx = {
      t,
      graph,
      mergedGraph,
      edges,
      selection,
      selectedNode,
      nodes,
      routerNode: routerNodes[0] || null,
      apNodes,
      wirelessNodes,
      wiredNodes,
      serviceNodes,
      clientNodes,
      onlineCount,
      totalServices,
      showServices,
      servicesByDevice,
    };

    let content;
    if (this._activeTab === "devices") {
      content = this._renderDevicesTab(ctx);
    } else if (this._activeTab === "aps") {
      content = this._renderAccessPointsTab(ctx);
    } else if (this._activeTab === "services") {
      content = this._renderServicesTab(ctx);
    } else {
      content = this._renderTopologyTab(ctx);
    }

    this._root.innerHTML = `<div class="page">
      ${header}
      <div class="summary-grid">${summary}</div>
      ${tabs}
      ${content}
    </div>`;
  }
}

const PANEL_STYLES = `
:host {
  display: block;
  min-height: 100%;
  color: var(--primary-text-color, #1f2937);
  background: var(--primary-background-color, #f4f6f8);
}
* { box-sizing: border-box; }
.page {
  max-width: 1600px;
  margin: 0 auto;
  padding: 20px;
  font-family: var(--paper-font-body1_-_font-family, Roboto, "Noto Sans", sans-serif);
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.header-copy { min-width: 260px; }
.eyebrow {
  color: var(--primary-color, #03a9f4);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  margin-bottom: 4px;
}
h1 { margin: 0; font-size: 26px; line-height: 1.2; font-weight: 600; }
h2 { margin: 0; font-size: 16px; font-weight: 600; }
h3 { margin: 18px 0 8px; font-size: 14px; font-weight: 600; }
.subtitle, .section-sub, .hint, .updated {
  color: var(--secondary-text-color, #6b7280);
  font-size: 13px;
}
.subtitle { margin-top: 5px; }
.header-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.select-label {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--secondary-text-color, #6b7280);
  font-size: 12px;
}
select, input[type="search"], button {
  font: inherit;
  color: var(--primary-text-color, #1f2937);
  background: var(--card-background-color, #fff);
  border: 1px solid var(--divider-color, rgba(127, 127, 127, .28));
  border-radius: 9px;
  padding: 8px 11px;
  min-height: 36px;
}
select { max-width: 260px; }
select:focus, input[type="search"]:focus, button:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--primary-color, #03a9f4) 55%, transparent);
  outline-offset: 1px;
}
button { cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
button:hover { border-color: var(--primary-color, #03a9f4); }
button.primary {
  background: var(--primary-color, #03a9f4);
  border-color: var(--primary-color, #03a9f4);
  color: var(--text-primary-color, #fff);
  font-weight: 600;
}
button:disabled { opacity: .65; cursor: wait; }
.refresh-icon { font-size: 17px; line-height: 1; }
.card {
  background: var(--card-background-color, #fff);
  border: 1px solid var(--divider-color, rgba(127, 127, 127, .18));
  border-radius: var(--ha-card-border-radius, 14px);
  box-shadow: var(--ha-card-box-shadow, 0 1px 3px rgba(0, 0, 0, .08));
  padding: 16px;
}
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.summary-item { padding: 13px 15px; }
.summary-label {
  color: var(--secondary-text-color, #6b7280);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .05em;
  text-transform: uppercase;
  margin-bottom: 5px;
}
.summary-value { font-size: 23px; font-weight: 650; line-height: 1.1; }
.tabs-bar {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, .18));
}
.tab-button {
  border: none;
  border-bottom: 2px solid transparent;
  border-radius: 10px 10px 0 0;
  background: transparent;
  min-height: 40px;
  padding: 8px 14px;
  font-weight: 600;
  font-size: 13px;
  color: var(--secondary-text-color, #6b7280);
  gap: 7px;
}
.tab-button:hover {
  border-color: transparent;
  border-bottom-color: var(--divider-color, rgba(127, 127, 127, .4));
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 6%, transparent);
}
.tab-button.active {
  color: var(--primary-color, #03a9f4);
  border-bottom-color: var(--primary-color, #03a9f4);
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 8%, transparent);
}
.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 11px;
  background: color-mix(in srgb, var(--secondary-text-color, #6b7280) 14%, transparent);
  color: var(--secondary-text-color, #4b5563);
}
.tab-button.active .tab-count {
  background: var(--primary-color, #03a9f4);
  color: var(--text-primary-color, #fff);
}
.tab-stack { display: grid; gap: 16px; }
.tab-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; flex-wrap: wrap; }
.tab-header h2 { font-size: 18px; }
.tab-header-meta { color: var(--secondary-text-color, #6b7280); font-size: 13px; }
.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.search-input { min-width: 220px; max-width: 360px; flex: 1 1 240px; }
.filter-chips { display: flex; gap: 6px; flex-wrap: wrap; }
.chip-button {
  min-height: 30px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--secondary-text-color, #6b7280);
  gap: 5px;
}
.chip-button:hover { border-color: var(--primary-color, #03a9f4); }
.chip-button.active {
  color: var(--primary-color, #03a9f4);
  border-color: var(--primary-color, #03a9f4);
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 10%, transparent);
  font-weight: 600;
}
.chip-count { font-size: 11px; opacity: .8; }
.table-wrap { width: 100%; overflow-x: auto; }
.devices-table { width: 100%; min-width: 960px; border-collapse: collapse; }
.devices-table th {
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .05em;
  text-transform: uppercase;
  color: var(--secondary-text-color, #6b7280);
  padding: 8px 10px;
  border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, .2));
  white-space: nowrap;
}
.devices-table td {
  padding: 10px;
  border-bottom: 1px dashed var(--divider-color, rgba(127, 127, 127, .14));
  font-size: 13px;
  vertical-align: middle;
}
.devices-table tbody tr:hover td {
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 4%, transparent);
}
.device-cell { display: flex; align-items: center; gap: 9px; }
.device-cell-title { font-weight: 600; }
.device-cell-sub {
  font-size: 11px;
  color: var(--secondary-text-color, #6b7280);
  margin-top: 2px;
  overflow-wrap: anywhere;
}
.status-dot-inline {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  display: inline-block;
  flex: 0 0 auto;
}
.status-dot-inline.wireless { background: var(--success-color, #43a047); }
.status-dot-inline.wired { background: var(--warning-color, #ffa600); }
.status-dot-inline.offline { background: #9e9e9e; }
.type-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}
.type-badge.wireless {
  color: var(--success-color, #2e7d32);
  background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
}
.type-badge.wired {
  color: var(--warning-color, #b26a00);
  background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
}
.count-badge.neutral {
  background: color-mix(in srgb, var(--secondary-text-color, #6b7280) 14%, transparent);
  color: var(--secondary-text-color, #4b5563);
}
.mini-button {
  min-height: 28px;
  padding: 4px 9px;
  border-radius: 8px;
  font-size: 11.5px;
  white-space: nowrap;
}
.mini-button.primary-mini {
  background: var(--primary-color, #03a9f4);
  border-color: var(--primary-color, #03a9f4);
  color: var(--text-primary-color, #fff);
  font-weight: 600;
}
.row-actions { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.empty-inline {
  padding: 20px 12px;
  text-align: center;
  color: var(--secondary-text-color, #6b7280);
  font-size: 13px;
}
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
  margin-top: 4px;
}
.info-item {
  border: 1px solid var(--divider-color, rgba(127, 127, 127, .16));
  border-radius: 10px;
  padding: 10px 12px;
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 3%, var(--card-background-color, #fff));
}
.info-label {
  color: var(--secondary-text-color, #6b7280);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: .05em;
  text-transform: uppercase;
}
.info-value { font-size: 14px; font-weight: 600; margin-top: 4px; overflow-wrap: anywhere; }
.ap-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 16px; }
.ap-card { display: flex; flex-direction: column; gap: 12px; }
.ap-card .section-head { margin-bottom: 0; }
.meta-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.meta-chip {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  color: var(--secondary-text-color, #4b5563);
  background: color-mix(in srgb, var(--secondary-text-color, #6b7280) 10%, transparent);
}
.ap-card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.ap-card-head h3 { margin: 0; font-size: 13px; display: inline-flex; align-items: center; gap: 6px; }
.ap-clients { display: grid; gap: 6px; }
.ap-client-row {
  width: 100%;
  border: 1px solid var(--divider-color, rgba(127, 127, 127, .16));
  border-radius: 9px;
  background: transparent;
  padding: 7px 9px;
  min-height: 34px;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  text-align: left;
  cursor: pointer;
}
.ap-client-row:hover { border-color: var(--primary-color, #03a9f4); }
.ap-client-row.offline { opacity: .65; }
.ap-client-name {
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ap-client-meta { font-size: 11px; color: var(--secondary-text-color, #6b7280); white-space: nowrap; }
.service-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px; }
.service-grid .service-item { margin-bottom: 0; }
.service-group-card .section-head { margin-bottom: 10px; }
.service-item-head { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.protocol-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: .03em;
  text-transform: uppercase;
  white-space: nowrap;
}
.protocol-badge.zeroconf {
  color: var(--teal-color, #00796b);
  background: color-mix(in srgb, var(--teal-color, #009688) 15%, transparent);
}
.protocol-badge.ssdp {
  color: var(--purple-color, #7b1fa2);
  background: color-mix(in srgb, var(--purple-color, #9c27b0) 15%, transparent);
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 16px;
  align-items: start;
}
@media (max-width: 1100px) {
  .layout { grid-template-columns: 1fr; }
  .page { padding: 14px; }
}
.section-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.section-tools {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.toggle-button {
  min-height: 30px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  color: var(--secondary-text-color, #6b7280);
}
.toggle-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--secondary-text-color, #9aa0a6);
  display: inline-block;
}
.toggle-button.active {
  color: var(--primary-text-color, #1f2937);
  border-color: var(--teal-color, #009688);
  background: color-mix(in srgb, var(--teal-color, #009688) 10%, transparent);
}
.toggle-button.active .toggle-dot { background: var(--teal-color, #009688); }
.section-sub { margin-top: 3px; }
.graph-card { padding-bottom: 12px; }
.graph-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: 10px;
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 3%, var(--card-background-color, #fff));
  border: 1px solid var(--divider-color, rgba(127, 127, 127, .12));
}
.topology-svg {
  display: block;
  margin: 0 auto;
  font-family: inherit;
}
.edge { fill: none; stroke-width: 2.2; opacity: .9; }
.edge.uplink { stroke: var(--info-color, #039be5); }
.edge.wired { stroke: var(--warning-color, #ffa600); stroke-dasharray: 7 5; }
.edge-label-bg {
  fill: var(--card-background-color, #fff);
  stroke: var(--divider-color, rgba(127, 127, 127, .22));
  stroke-width: 1;
}
.edge-label {
  fill: var(--secondary-text-color, #4b5563);
  font-size: 11px;
  font-weight: 500;
  pointer-events: none;
}
.group-box {
  fill: color-mix(in srgb, var(--primary-color, #03a9f4) 3%, var(--card-background-color, #fff));
  stroke: var(--divider-color, rgba(127, 127, 127, .25));
  stroke-width: 1.4;
}
.group-head { outline: none; }
.group-head[data-select-kind] { cursor: pointer; }
.group-head[data-select-kind]:hover .group-title,
.group-head[data-select-kind]:focus .group-title,
.group-head.selected .group-title { fill: var(--primary-color, #03a9f4); }
.group-dot.ap { fill: var(--info-color, #039be5); }
.group-dot.wired { fill: var(--warning-color, #ffa600); }
.group-title { font-size: 14px; font-weight: 650; fill: var(--primary-text-color, #1f2937); }
.group-sub { font-size: 11.5px; fill: var(--secondary-text-color, #6b7280); }
.group-divider { stroke: var(--divider-color, rgba(127, 127, 127, .2)); stroke-width: 1; }
.count-pill-bg { fill: color-mix(in srgb, var(--secondary-text-color, #6b7280) 12%, transparent); }
.count-pill-text { font-size: 11px; font-weight: 600; fill: var(--secondary-text-color, #4b5563); }
.empty-text { font-size: 12px; fill: var(--secondary-text-color, #6b7280); }
.node { cursor: pointer; outline: none; }
.node-box {
  fill: var(--card-background-color, #fff);
  stroke: var(--divider-color, rgba(127, 127, 127, .35));
  stroke-width: 1.5;
  transition: stroke-width .12s ease, filter .12s ease;
}
.node:hover .node-box, .node:focus .node-box {
  stroke-width: 2.6;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, .16));
}
.node.selected .node-box {
  stroke-width: 2.8;
  stroke: var(--primary-color, #03a9f4);
  filter: drop-shadow(0 3px 6px rgba(0, 0, 0, .18));
}
.node.client.offline .node-box {
  stroke-dasharray: 5 4;
  fill: color-mix(in srgb, var(--secondary-text-color, #6b7280) 5%, var(--card-background-color, #fff));
}
.node.router .node-box {
  fill: var(--primary-color, #03a9f4);
  stroke: var(--primary-color, #03a9f4);
}
.node.router .node-title { font-size: 15px; }
.node.router .node-title, .node.router .node-sub, .node.router .node-meta {
  fill: var(--text-primary-color, #fff);
}
.node-title { font-size: 13px; font-weight: 650; fill: var(--primary-text-color, #1f2937); }
.node-sub { font-size: 11px; fill: var(--secondary-text-color, #6b7280); }
.node-meta { font-size: 11px; fill: var(--secondary-text-color, #6b7280); }
.status-dot { stroke: var(--card-background-color, #fff); stroke-width: 1.2; }
.status-dot.online.wireless { fill: var(--success-color, #43a047); }
.status-dot.online.wired { fill: var(--warning-color, #ffa600); }
.status-dot.offline { fill: #9e9e9e; }
.service-link {
  stroke: var(--divider-color, rgba(127, 127, 127, .45));
  stroke-width: 1.2;
  stroke-dasharray: 3 3;
  fill: none;
}
.service-chip { cursor: pointer; outline: none; }
.service-chip-box {
  fill: color-mix(in srgb, var(--secondary-text-color, #6b7280) 4%, var(--card-background-color, #fff));
  stroke: var(--divider-color, rgba(127, 127, 127, .3));
  stroke-width: 1;
}
.service-chip.zeroconf .service-chip-box {
  stroke: color-mix(in srgb, var(--teal-color, #009688) 38%, var(--divider-color, rgba(127, 127, 127, .25)));
}
.service-chip.ssdp .service-chip-box {
  stroke: color-mix(in srgb, var(--purple-color, #9c27b0) 38%, var(--divider-color, rgba(127, 127, 127, .25)));
}
.service-chip.more .service-chip-box {
  stroke-dasharray: 3 2;
  fill: transparent;
}
.service-chip:hover .service-chip-box { stroke-width: 1.7; }
.service-chip.selected .service-chip-box {
  stroke: var(--primary-color, #03a9f4);
  stroke-width: 1.9;
}
.service-chip.zeroconf .service-dot { fill: var(--teal-color, #009688); }
.service-chip.ssdp .service-dot { fill: var(--purple-color, #9c27b0); }
.service-chip-text {
  font-size: 10.5px;
  fill: var(--secondary-text-color, #4b5563);
  pointer-events: none;
}
.service-chip.more .service-chip-text { fill: var(--secondary-text-color, #6b7280); font-weight: 600; }
.service-chip.offline, .service-link.offline { opacity: .6; }
.legend {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--secondary-text-color, #6b7280);
}
.legend span { display: inline-flex; align-items: center; gap: 5px; }
.legend-swatch { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
.legend-swatch.router { background: var(--primary-color, #03a9f4); border-radius: 3px; }
.legend-swatch.ap { background: var(--info-color, #039be5); border-radius: 3px; }
.legend-swatch.wireless { background: var(--success-color, #43a047); }
.legend-swatch.wired { background: var(--warning-color, #ffa600); border-radius: 2px; }
.legend-swatch.offline { background: #9e9e9e; }
.legend-swatch.zeroconf { background: var(--teal-color, #009688); }
.legend-swatch.ssdp { background: var(--purple-color, #9c27b0); }
.details-card { min-height: 260px; }
.details-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--divider-color, rgba(127, 127, 127, .18));
  margin-bottom: 12px;
}
.details-head h2 { font-size: 18px; overflow-wrap: anywhere; }
.pill {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 3px 9px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  background: color-mix(in srgb, var(--secondary-text-color, #6b7280) 12%, transparent);
  color: var(--secondary-text-color, #4b5563);
}
.pill.status-online {
  color: var(--success-color, #2e7d32);
  background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
}
.pill.status-offline {
  color: var(--secondary-text-color, #6b7280);
  background: color-mix(in srgb, var(--secondary-text-color, #6b7280) 14%, transparent);
}
.details-list { margin: 0; display: grid; gap: 0; }
.kv {
  display: grid;
  grid-template-columns: minmax(88px, 38%) minmax(0, 1fr);
  gap: 10px;
  padding: 7px 0;
  border-bottom: 1px dashed var(--divider-color, rgba(127, 127, 127, .14));
  font-size: 13px;
}
.kv:last-child { border-bottom: none; }
.kv dt { color: var(--secondary-text-color, #6b7280); }
.kv dd { margin: 0; overflow-wrap: anywhere; }
.open-device { margin-top: 14px; width: 100%; justify-content: center; }
.count-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  border-radius: 999px;
  padding: 0 6px;
  font-size: 11px;
  background: var(--primary-color, #03a9f4);
  color: var(--text-primary-color, #fff);
}
.service-item {
  border: 1px solid var(--divider-color, rgba(127, 127, 127, .18));
  border-radius: 10px;
  padding: 10px;
  margin-bottom: 8px;
  background: color-mix(in srgb, var(--primary-color, #03a9f4) 3%, var(--card-background-color, #fff));
}
.service-title { font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }
.service-meta { font-size: 11px; color: var(--secondary-text-color, #6b7280); margin-top: 2px; }
.service-line { font-size: 11px; color: var(--secondary-text-color, #6b7280); margin-top: 3px; overflow-wrap: anywhere; }
.hint { margin: 14px 0 0; }
.empty-card, .loading-card, .error-card { text-align: center; padding: 36px 20px; }
.loading-card {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--secondary-text-color, #6b7280);
}
.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--divider-color, #d1d5db);
  border-top-color: var(--primary-color, #03a9f4);
  border-radius: 50%;
  display: inline-block;
  animation: ow-spin .8s linear infinite;
}
@keyframes ow-spin { to { transform: rotate(360deg); } }
.error-card h2 { color: var(--error-color, #c62828); margin-bottom: 8px; }
.error-card p { color: var(--secondary-text-color, #6b7280); font-size: 13px; margin: 0 0 16px; overflow-wrap: anywhere; }
@media (max-width: 620px) {
  .page { padding: 10px; }
  .header-controls { justify-content: flex-start; }
  .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .kv { grid-template-columns: 1fr; gap: 2px; }
  .tab-button { padding: 8px 10px; }
  .ap-grid { grid-template-columns: 1fr; }
  .ap-client-row { grid-template-columns: auto minmax(0, 1fr); }
  .ap-client-meta { grid-column: 2; white-space: normal; }
}
`;

if (!customElements.get(PANEL_TAG)) {
  customElements.define(PANEL_TAG, OpenWrtUbusTopologyPanel);
}
