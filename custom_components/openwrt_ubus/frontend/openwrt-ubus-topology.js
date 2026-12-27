const navigateToPath = (path) => {
  window.history.pushState(null, "", path);
  window.dispatchEvent(new Event("location-changed", { bubbles: true, composed: true }));
};

let visScriptPromise;

const ensureVis = async () => {
  if (window.vis?.Network) {
    return window.vis;
  }
  if (!visScriptPromise) {
    visScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/openwrt_ubus_static/vis-network.min.js";
      script.onload = () => resolve(window.vis);
      script.onerror = () => reject(new Error("Unable to load vis-network"));
      document.head.appendChild(script);
    });
  }
  return visScriptPromise;
};

class OpenWrtUbusTopologyPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._graphs = [];
    this._selectedEntryId = null;
    this._loading = false;
    this._error = null;
    this._resizeObserver = null;
    this._network = null;
    this._shouldFit = true;
    this._zeroconfDiscoveries = [];
    this._zeroconfUnsubscribe = null;
    this._ssdpDiscoveries = [];
    this._ssdpUnsubscribe = null;
    this._currentRenderedGraph = null;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._initialized) {
      this._initialized = true;
      this._render();
      this._fetchData();
    }
    this._ensureZeroconfSubscription();
    this._ensureSSDPSubscription();
  }

  connectedCallback() {}

  disconnectedCallback() {
    this._disposeNetwork();
    if (this._zeroconfUnsubscribe) {
      this._zeroconfUnsubscribe();
      this._zeroconfUnsubscribe = null;
    }
    if (this._ssdpUnsubscribe) {
      this._ssdpUnsubscribe();
      this._ssdpUnsubscribe = null;
    }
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
            (item) => item.name
          );
        },
        { type: "zeroconf/subscribe_discovery" }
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
            (item) => `${item.ssdp_st || ""}|${item.ssdp_location || ""}`
          );
        },
        { type: "ssdp/subscribe_discovery" }
      );
    } catch (err) {
      this._error = `Failed to subscribe to SSDP discovery: ${err?.message || err}`;
      this._render();
    }
  }

  async _fetchData() {
    if (!this._hass) {
      return;
    }
    this._loading = true;
    this._error = null;
    this._render();
    try {
      const result = await this._hass.callWS({ type: "openwrt_ubus/topology" });
      this._graphs = result.graphs || [];
      if (!this._selectedEntryId && this._graphs.length) {
        this._selectedEntryId = this._graphs[0].entry_id;
      }
      this._shouldFit = true;
    } catch (err) {
      this._error = err?.message || String(err);
    } finally {
      this._loading = false;
      this._render();
    }
  }

  _disposeNetwork() {
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._network) {
      this._network.destroy();
      this._network = null;
    }
  }

  _selectedGraph() {
    return this._graphs.find((graph) => graph.entry_id === this._selectedEntryId) || this._graphs[0] || null;
  }

  _normalizeHostname(value) {
    if (!value || value === "*" || value === "Unknown IP") {
      return "";
    }
    return String(value).trim().toLowerCase().replace(/\.$/, "").replace(/\.local$/, "").split(".")[0];
  }

  _serviceInstanceName(discovery) {
    const suffix = `.${discovery.type}`;
    return discovery.name.endsWith(suffix) ? discovery.name.slice(0, -suffix.length) : discovery.name;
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

  _escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  _formatTitle(details) {
    return details
      .filter(Boolean)
      .map((detail) => this._escapeHtml(detail))
      .join("<br>");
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
    return [...new Set(candidates.map((value) => this._normalizeHostname(value)).filter(Boolean))];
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
      (node) => node.type === "wired_device" || node.type === "wireless_device"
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
        secondary: [discovery.type, ...(discovery.ip_addresses || [])].filter(Boolean).join(" | "),
        details: [
          discovery.type ? `Service: ${discovery.type}` : null,
          discovery.port ? `Port: ${discovery.port}` : null,
          discovery.ip_addresses?.length ? `IPs: ${discovery.ip_addresses.join(", ")}` : null,
          discovery.properties?.host ? `Host: ${discovery.properties.host}` : null,
          discovery.properties?.hostname ? `Hostname: ${discovery.properties.hostname}` : null,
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
    return [...new Set(candidates.map((value) => this._normalizeHostname(value)).filter(Boolean))];
  }

  _graphWithSSDP(graph) {
    if (!graph || !this._ssdpDiscoveries.length) {
      return graph;
    }

    const deviceNodes = graph.nodes.filter(
      (node) => node.type === "wired_device" || node.type === "wireless_device"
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
        ...(discovery.ssdp_all_locations || []).flatMap((url) => this._extractIPsFromUrl(url)),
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
        secondary: [discovery.ssdp_st, discovery.ssdp_location].filter(Boolean).join(" | "),
        details: [
          discovery.ssdp_st ? `ST: ${discovery.ssdp_st}` : null,
          discovery.ssdp_nt ? `NT: ${discovery.ssdp_nt}` : null,
          discovery.ssdp_location ? `Location: ${discovery.ssdp_location}` : null,
          discovery.upnp?.deviceType ? `Device type: ${discovery.upnp.deviceType}` : null,
          discovery.upnp?.friendlyName ? `Friendly name: ${discovery.upnp.friendlyName}` : null,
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

  _nodeKindRank(node) {
    switch (node?.type) {
      case "router":
        return 0;
      case "ap":
        return 1;
      case "wireless_device":
        return 2;
      case "wired_device":
        return 3;
      default:
        return 4;
    }
  }

  _sortNodeIds(ids, nodeById) {
    return [...ids].sort((a, b) => {
      const rankDiff =
        this._nodeKindRank(nodeById.get(a)) - this._nodeKindRank(nodeById.get(b));
      if (rankDiff !== 0) {
        return rankDiff;
      }
      return String(nodeById.get(a)?.label || a).localeCompare(
        String(nodeById.get(b)?.label || b)
      );
    });
  }

  _computeTreeLayout(graph) {
    const nodeById = new Map(graph.nodes.map((node) => [node.id, node]));

    // Build a parent -> children forest from edges (router -> AP -> client -> service).
    const rawChildren = new Map();
    const parentIds = new Set();
    const seenEdges = new Set();
    for (const edge of graph.edges) {
      if (!nodeById.has(edge.source) || !nodeById.has(edge.target)) {
        continue;
      }
      if (edge.source === edge.target) {
        continue;
      }
      const key = `${edge.source}->${edge.target}`;
      if (seenEdges.has(key)) {
        continue;
      }
      seenEdges.add(key);
      if (!rawChildren.has(edge.source)) {
        rawChildren.set(edge.source, []);
      }
      rawChildren.get(edge.source).push(edge.target);
      parentIds.add(edge.target);
    }
    for (const [parent, children] of rawChildren) {
      rawChildren.set(parent, this._sortNodeIds(children, nodeById));
    }

    const candidateRoots = this._sortNodeIds(
      graph.nodes.filter((node) => !parentIds.has(node.id)).map((node) => node.id),
      nodeById
    );
    const routerRoots = candidateRoots.filter((id) => nodeById.get(id)?.type === "router");
    const otherRoots = candidateRoots.filter((id) => nodeById.get(id)?.type !== "router");

    // Prune cycles / duplicate parents so each node is placed exactly once.
    const forestChildren = new Map();
    const forestRoots = [];
    const seen = new Set();
    const buildTree = (id) => {
      if (seen.has(id)) {
        return false;
      }
      seen.add(id);
      const kids = [];
      for (const child of rawChildren.get(id) || []) {
        if (seen.has(child)) {
          continue;
        }
        if (buildTree(child)) {
          kids.push(child);
        }
      }
      forestChildren.set(id, kids);
      return true;
    };
    const routerRootIds = [];
    for (const root of routerRoots) {
      if (buildTree(root)) {
        forestRoots.push(root);
        routerRootIds.push(root);
      }
    }
    for (const root of otherRoots) {
      if (!buildTree(root)) {
        continue;
      }
      // Disconnected leftovers (e.g. an offline device whose AP vanished) are
      // placed under the router instead of next to it at the top level.
      if (routerRootIds.length === 1) {
        forestChildren.get(routerRootIds[0]).push(root);
      } else {
        forestRoots.push(root);
      }
    }
    for (const node of graph.nodes) {
      if (!seen.has(node.id) && buildTree(node.id)) {
        if (routerRootIds.length === 1) {
          forestChildren.get(routerRootIds[0]).push(node.id);
        } else {
          forestRoots.push(node.id);
        }
      }
    }

    const slotWidth = (id) => {
      const node = nodeById.get(id);
      if (node?.type === "protocol_zeroconf" || node?.type === "protocol_ssdp") {
        return 160;
      }
      if (node?.type === "router") {
        return 230;
      }
      if (node?.type === "ap") {
        return 210;
      }
      return 180;
    };

    // Classic tidy-tree layout: each leaf owns a horizontal slot, parents are
    // centered above their children.
    const widths = new Map();
    const computeWidth = (id) => {
      const kids = forestChildren.get(id) || [];
      const own = slotWidth(id);
      const total = kids.length
        ? Math.max(own, kids.reduce((sum, child) => sum + computeWidth(child), 0))
        : own;
      widths.set(id, total);
      return total;
    };
    forestRoots.forEach(computeWidth);

    const verticalGap = 150;
    const rootGap = 80;
    const positions = new Map();
    const place = (id, left, depth) => {
      const width = widths.get(id);
      const kids = forestChildren.get(id) || [];
      const childrenTotal = kids.reduce((sum, child) => sum + widths.get(child), 0);
      let cursor = left + (width - childrenTotal) / 2;
      for (const child of kids) {
        place(child, cursor, depth + 1);
        cursor += widths.get(child);
      }
      positions.set(id, { x: left + width / 2, y: depth * verticalGap });
    };

    const rootLefts = [];
    let cursor = 0;
    for (const root of forestRoots) {
      rootLefts.push(cursor);
      cursor += widths.get(root) + rootGap;
    }
    const totalWidth = cursor - (forestRoots.length ? rootGap : 0);
    forestRoots.forEach((root, index) => {
      place(root, rootLefts[index] - totalWidth / 2, 0);
    });

    return positions;
  }

  _buildVisData(graph) {
    const style = getComputedStyle(this);
    const cssVar = (name, fallback) => style.getPropertyValue(name).trim() || fallback;
    const palette = {
      primary: cssVar("--primary-color", "#03a9f4"),
      info: cssVar("--info-color", "#039be5"),
      success: cssVar("--success-color", "#43a047"),
      warning: cssVar("--warning-color", "#ffa600"),
      text: cssVar("--primary-text-color", "#212121"),
      secondaryText: cssVar("--secondary-text-color", "#727272"),
      card: cssVar("--card-background-color", "#ffffff"),
      divider: cssVar("--divider-color", "#e0e0e0"),
    };
    const offlineColor = {
      background: "#bdbdbd",
      border: "#9e9e9e",
      highlight: { background: "#bdbdbd", border: "#757575" },
    };
    const positions = this._computeTreeLayout(graph);

    const nodes = graph.nodes.map((node) => {
      const details = [];
      const rawLabel = String(node.label ?? "");
      const label = rawLabel.length > 22 ? `${rawLabel.slice(0, 21)}…` : rawLabel;
      if (label !== rawLabel) {
        details.push(`Name: ${rawLabel}`);
      }
      if (node.secondary) {
        details.push(node.secondary);
      }
      if (
        node.ip_address &&
        node.ip_address !== "Unknown IP" &&
        node.ip_address !== node.label
      ) {
        details.push(`IP: ${node.ip_address}`);
      }
      if (Array.isArray(node.details)) {
        details.push(...node.details);
      }
      if (node.signal !== undefined && node.signal !== null) {
        details.push(`Signal: ${node.signal} dBm`);
      }
      if (node.confidence) {
        details.push(`Confidence: ${node.confidence}`);
      }
      if (node.status) {
        details.push(`Status: ${node.status}`);
      }

      const position = positions.get(node.id) || { x: 0, y: 0 };
      const offline = node.connected === false || node.status === "offline";
      const isProtocol =
        node.type === "protocol_zeroconf" || node.type === "protocol_ssdp";
      const base = {
        id: node.id,
        label,
        title: this._formatTitle(details),
        x: position.x,
        y: position.y,
        physics: false,
        rawNode: node,
      };

      if (node.type === "router") {
        return {
          ...base,
          shape: "box",
          margin: { top: 12, right: 18, bottom: 12, left: 18 },
          shapeProperties: { borderRadius: 12 },
          color: {
            background: palette.primary,
            border: palette.primary,
            highlight: { background: palette.primary, border: palette.text },
          },
          font: { color: "#ffffff", size: 16 },
        };
      }

      if (node.type === "ap") {
        return {
          ...base,
          shape: "box",
          margin: { top: 8, right: 14, bottom: 8, left: 14 },
          shapeProperties: { borderRadius: 10 },
          color: {
            background: palette.info,
            border: palette.info,
            highlight: { background: palette.info, border: palette.text },
          },
          font: { color: "#ffffff", size: 13 },
        };
      }

      if (isProtocol) {
        return {
          ...base,
          shape: "box",
          margin: { top: 4, right: 8, bottom: 4, left: 8 },
          shapeProperties: { borderRadius: 6 },
          color: {
            background: palette.divider,
            border: palette.secondaryText,
            highlight: { background: palette.divider, border: palette.primary },
          },
          font: { color: palette.secondaryText, size: 11 },
        };
      }

      const isWired = node.type === "wired_device";
      const accent = isWired ? palette.warning : palette.success;
      return {
        ...base,
        shape: isWired ? "square" : "dot",
        size: isWired ? 15 : 18,
        color: offline
          ? offlineColor
          : {
              background: accent,
              border: accent,
              highlight: { background: accent, border: palette.text },
            },
        font: {
          color: offline ? palette.secondaryText : palette.text,
          size: 13,
        },
      };
    });

    const edges = graph.edges.map((edge, index) => {
      const active = edge.active !== false;
      const isProtocol =
        edge.kind === "protocol_zeroconf" || edge.kind === "protocol_ssdp";
      const color = active ? palette.secondaryText : "#cfcfcf";
      return {
        id: `${edge.source}-${edge.target}-${index}`,
        from: edge.source,
        to: edge.target,
        label: edge.label ? String(edge.label) : undefined,
        dashes: isProtocol || !active,
        width: isProtocol ? 1 : 1.6,
        color: { color, highlight: palette.primary },
        font: {
          size: 10,
          color: palette.secondaryText,
          strokeWidth: 3,
          strokeColor: palette.card,
          align: "middle",
        },
        smooth: {
          enabled: true,
          type: "cubicBezier",
          forceDirection: "vertical",
          roundness: 0.45,
        },
      };
    });

    return { nodes, edges };
  }

  async _renderNetwork() {
    const graph = this._selectedGraph();
    const container = this.shadowRoot?.getElementById("network");
    if (!graph || !container) {
      return;
    }

    try {
      const vis = await ensureVis();
      const mergedGraph = this._graphWithSSDP(this._graphWithZeroconf(graph));
      this._currentRenderedGraph = mergedGraph;
      const data = this._buildVisData(mergedGraph);
      const options = {
        autoResize: true,
        physics: { enabled: false },
        layout: { improvedLayout: false },
        interaction: {
          dragNodes: false,
          dragView: true,
          zoomView: true,
          hover: true,
          tooltipDelay: 80,
        },
        nodes: {
          shadow: {
            enabled: true,
            color: "rgba(0, 0, 0, 0.12)",
            size: 6,
            x: 0,
            y: 2,
          },
        },
        edges: {
          arrows: { to: { enabled: false } },
          shadow: false,
        },
      };

      if (!this._network) {
        this._network = new vis.Network(container, data, options);
        this._network.on("click", (params) => {
          if (!params.nodes?.length) {
            return;
          }
          const nodeId = params.nodes[0];
          const clickedNode = this._currentRenderedGraph?.nodes.find((node) => node.id === nodeId);
          const deviceId = clickedNode?.device_id;
          if (deviceId) {
            navigateToPath(`/config/devices/device/${deviceId}`);
          }
        });
      } else {
        this._network.setData(data);
        this._network.setOptions(options);
      }

      if (this._shouldFit) {
        this._network.fit({ animation: { duration: 250, easingFunction: "easeInOutQuad" } });
        this._shouldFit = false;
      }

      if (!this._resizeObserver) {
        this._resizeObserver = new ResizeObserver(() => {
          if (this._network) {
            this._network.redraw();
          }
        });
      }
      this._resizeObserver.disconnect();
      this._resizeObserver.observe(container);
    } catch (err) {
      this._error = `Failed to load topology renderer: ${err?.message || err}`;
      this._render();
    }
  }

  _render() {
    if (!this.shadowRoot) {
      return;
    }

    this._disposeNetwork();

    const graph = this._selectedGraph();
    const summary = graph?.summary || {};
    const summaryText = graph
      ? [
          `${summary.routers ?? 1} router${(summary.routers ?? 1) === 1 ? "" : "s"}`,
          `${summary.aps ?? 0} AP${(summary.aps ?? 0) === 1 ? "" : "s"}`,
          `${summary.wireless ?? 0} wireless`,
          `${summary.wired ?? 0} wired`,
          `${summary.online ?? 0} online`,
        ].join(" · ")
      : "";
    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; height:100%; }
        .wrap { display:flex; flex-direction:column; gap:12px; padding:12px 16px 16px; height:100%; box-sizing:border-box; color:var(--primary-text-color); }
        .header { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; }
        .heading { display:flex; flex-direction:column; gap:4px; }
        .title { font-size: 22px; font-weight: 600; }
        .summary { font-size: 13px; color: var(--secondary-text-color); }
        .toolbar { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
        select, .btn { border:1px solid var(--divider-color); background:var(--card-background-color); color:var(--primary-text-color); border-radius:10px; padding:8px 12px; font-size:13px; }
        .btn { cursor:pointer; }
        .btn:hover { border-color: var(--primary-color); color: var(--primary-color); }
        .legend { display:flex; flex-wrap:wrap; gap:6px 14px; font-size:12px; color:var(--secondary-text-color); }
        .legend-item { display:inline-flex; align-items:center; gap:6px; }
        .swatch { display:inline-block; width:12px; height:12px; border-radius:50%; }
        .swatch.router { background: var(--primary-color, #03a9f4); border-radius:4px; }
        .swatch.ap { background: var(--info-color, #039be5); border-radius:3px; }
        .swatch.wireless { background: var(--success-color, #43a047); }
        .swatch.wired { background: var(--warning-color, #ffa600); border-radius:2px; }
        .swatch.offline { background: #bdbdbd; }
        .swatch.protocol { background: var(--divider-color, #e0e0e0); border:1px solid var(--secondary-text-color, #727272); border-radius:2px; }
        .panel { position:relative; flex:1; min-height:420px; display:flex; border:1px solid var(--divider-color); border-radius:18px; background:var(--card-background-color); overflow:hidden; }
        .state { padding:32px; color:var(--secondary-text-color); }
        #network { flex:1; width:100%; height:100%; min-height:420px; }
      </style>
      <div class="wrap">
        <div class="header">
          <div class="heading">
            <div class="title">OpenWrt Topology</div>
            ${summaryText ? `<div class="summary">${this._escapeHtml(summaryText)}</div>` : ""}
          </div>
          <div class="toolbar">
            <select id="entrySelect">
              ${this._graphs.map((item) => `<option value="${item.entry_id}" ${item.entry_id === this._selectedEntryId ? "selected" : ""}>${this._escapeHtml(item.title)}</option>`).join("")}
            </select>
            <button class="btn" id="fitBtn" title="Fit topology to view">Fit</button>
            <button class="btn" id="refreshBtn">Refresh</button>
          </div>
        </div>
        <div class="legend">
          <span class="legend-item"><span class="swatch router"></span>Router</span>
          <span class="legend-item"><span class="swatch ap"></span>Access Point</span>
          <span class="legend-item"><span class="swatch wireless"></span>Wireless client</span>
          <span class="legend-item"><span class="swatch wired"></span>Wired client</span>
          <span class="legend-item"><span class="swatch offline"></span>Offline</span>
          <span class="legend-item"><span class="swatch protocol"></span>Discovery service</span>
        </div>
        <div class="panel">
          ${this._loading ? `<div class="state">Loading topology...</div>` : ""}
          ${this._error ? `<div class="state">${this._error}</div>` : ""}
          ${!this._loading && !this._error && !graph ? `<div class="state">No OpenWrt topology data available.</div>` : ""}
          ${!this._loading && !this._error && graph ? `<div id="network"></div>` : ""}
        </div>
      </div>
    `;

    const select = this.shadowRoot.getElementById("entrySelect");
    if (select) {
      select.addEventListener("change", (event) => {
        this._selectedEntryId = event.target.value;
        this._shouldFit = true;
        this._render();
      });
    }

    const fitBtn = this.shadowRoot.getElementById("fitBtn");
    if (fitBtn) {
      fitBtn.addEventListener("click", () => {
        if (this._network) {
          this._network.fit({ animation: { duration: 250, easingFunction: "easeInOutQuad" } });
        }
      });
    }

    const refreshBtn = this.shadowRoot.getElementById("refreshBtn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", async () => this._fetchData());
    }

    if (!this._loading && !this._error && graph) {
      this._renderNetwork();
    }
  }
}

customElements.define("openwrt-ubus-topology-panel", OpenWrtUbusTopologyPanel);
