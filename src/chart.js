(() => {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const INK = "#253650";
  const SUBTLE = "#586c86";
  const PAPER = "#fbfdff";
  const REFERENCE = "#8798b3";
  const POINT_COLOR = "#355985";
  const MOVE_DURATION = 225;
  const ZOOM_DURATION = 190;
  const LABEL_EXIT = 62;
  const CENTER = { x: 0.5, y: 0.5 };
  const DOT = " \u00b7 ";

  const CHART_COPY = {
    zh: {
      lang: "zh-CN",
      hoursUnit: "\u5c0f\u65f6",
      payUnit: "PPP \u7f8e\u5143",
      payScale: 10000,
      paySuffix: "\u4e07",
      xTitle: "\u5468\u5de5\u65f6\uff08\u5c0f\u65f6\uff09",
      yTitle: "\u7a0e\u524d\u5e74\u6536\u5165\uff08PPP \u7f8e\u5143\uff09",
      chartName: "\u5468\u5de5\u65f6\u4e0e\u7a0e\u524d\u5e74\u6536\u5165\u6563\u70b9\u56fe",
      keyboardHelp: "\u7528\u65b9\u5411\u952e\u5728\u70b9\u4f4d\u95f4\u79fb\u52a8\uff0c\u56de\u8f66\u6216\u7a7a\u683c\u952e\u9009\u62e9\uff0c\u52a0\u51cf\u53f7\u7f29\u653e\uff0cHome \u952e\u56de\u5230\u5168\u666f\u3002",
      emptyView: "\u5f53\u524d\u89c6\u91ce\u5185\u65e0\u70b9\u4f4d",
      emptyFilter: "\u5f53\u524d\u7b5b\u9009\u5185\u65e0\u70b9\u4f4d",
    },
    en: {
      lang: "en-US",
      hoursUnit: "hours",
      payUnit: "PPP USD",
      payScale: 1000,
      paySuffix: "k",
      xTitle: "Hours per week",
      yTitle: "Annual pre-tax pay (PPP USD)",
      chartName: "Weekly work hours and annual pre-tax pay scatterplot",
      keyboardHelp: "Use the arrow keys to move between points, Enter or Space to select, plus and minus to zoom, and Home to return to the overview.",
      emptyView: "No points in this view",
      emptyFilter: "No points match the current filters",
    },
  };

  function localeKey(value) {
    return /^en(?:-|$)/i.test(value) ? "en" : "zh";
  }

  function numberFormats(lang, units) {
    const format = (digits) => new Intl.NumberFormat(lang, { maximumFractionDigits: digits });
    return {
      compact: format(1),
      hours: format(units.hours.decimalPlaces + 1),
      pay: format(units.pay.decimalPlaces + 1),
      ticks: format(4),
    };
  }

  const CSS = `
    .panorama-chart { position: relative; width: 100%; height: 100%; min-width: 0; min-height: 0; color: ${INK}; }
    .panorama-chart svg { display: block; width: 100%; height: 100%; overflow: hidden; outline: none;
      touch-action: none; -webkit-user-select: none; user-select: none; }
    .panorama-chart svg:focus-visible { outline: 2px solid #355985; outline-offset: -2px; border-radius: 7px; }
    .panorama-chart .pa-mark { outline: none; }
    .panorama-chart .pa-field { cursor: grab; }
    .panorama-chart .pa-dragging, .panorama-chart .pa-dragging * { cursor: grabbing !important; }
    .panorama-chart .pa-hit, .panorama-chart .pa-label { cursor: pointer; }
    .panorama-chart svg text { font-family: inherit; font-variant-numeric: tabular-nums;
      font-kerning: normal; stroke-linejoin: round; }
    .panorama-chart .pa-label text { paint-order: stroke; stroke: ${PAPER}; stroke-width: 2.5px; }
    .panorama-chart .pa-context { opacity: 1; transition: opacity 105ms ease-out; }
    .panorama-chart .pa-moving .pa-context { opacity: 0; transition-duration: ${LABEL_EXIT}ms; }
    .panorama-chart .pa-moving .pa-context-labels { pointer-events: none; }
    .panorama-chart .pa-tip { pointer-events: none; position: absolute; z-index: 5; max-width: calc(100% - 12px);
      max-height: calc(100% - 10px); overflow: hidden; overflow-wrap: anywhere;
      width: max-content; box-sizing: border-box; padding: 10px 12px; background: #fff;
      border: 1px solid #dce5ef; border-radius: 8px; box-shadow: 0 6px 17px #192e491a;
      color: ${INK}; font-size: 12px; line-height: 1.5; font-variant-numeric: tabular-nums; }
    .panorama-chart .pa-tip[hidden] { display: none; }
    .panorama-chart .pa-tip strong { display: block; font-weight: 700; font-size: 13px; }
    .panorama-chart .pa-tip .pa-tip-group { display: block; color: ${SUBTLE}; font-size: 11px; margin-bottom: 4px; }
    @media (prefers-reduced-motion: reduce) {
      .panorama-chart .pa-context { transition: none; }
    }
  `;

  let nextInstance = 0;

  function set(node, values) {
    for (const [name, value] of Object.entries(values)) node.setAttribute(name, value);
    return node;
  }

  function svgNode(tag, attributes = {}, content) {
    const item = set(document.createElementNS(SVG_NS, tag), attributes);
    if (content != null) item.textContent = content;
    return item;
  }

  function makeLine(x1, y1, x2, y2, attributes) {
    return svgNode("line", { x1, y1, x2, y2, ...attributes });
  }

  function clamp(value, lower, upper) {
    return Math.min(Math.max(value, lower), upper);
  }

  function domain(bounds) {
    const [x0, x1] = bounds.hours;
    const [y0, y1] = bounds.pay;
    return { x0, x1, y0, y1 };
  }

  function constrain(view, overview) {
    const xSpan = clamp(view.x1 - view.x0, 0.7, overview.x1 - overview.x0);
    const ySpan = clamp(view.y1 - view.y0, 3500, overview.y1 - overview.y0);
    const x0 = clamp((view.x1 + view.x0 - xSpan) / 2, overview.x0, overview.x1 - xSpan);
    const y0 = clamp((view.y1 + view.y0 - ySpan) / 2, overview.y0, overview.y1 - ySpan);
    return { x0, x1: x0 + xSpan, y0, y1: y0 + ySpan };
  }

  function zoomDomain(domain, factor, from, overview, to = from) {
    const xSpan = domain.x1 - domain.x0;
    const ySpan = domain.y1 - domain.y0;
    const width = clamp(xSpan / factor, 0.7, overview.x1 - overview.x0);
    const height = clamp(ySpan / factor, 3500, overview.y1 - overview.y0);
    const x0 = domain.x0 + xSpan * from.x - width * to.x;
    const y0 = domain.y1 - ySpan * from.y - height * (1 - to.y);
    return constrain({ x0, x1: x0 + width, y0, y1: y0 + height }, overview);
  }

  function sameDomain(view, target) {
    return Math.abs(view.x0 - target.x0) < 1e-6 && Math.abs(view.x1 - target.x1) < 1e-6 &&
      Math.abs(view.y0 - target.y0) < 1e-6 && Math.abs(view.y1 - target.y1) < 1e-6;
  }

  function betweenDomains(from, to, amount) {
    return {
      x0: from.x0 + (to.x0 - from.x0) * amount,
      x1: from.x1 + (to.x1 - from.x1) * amount,
      y0: from.y0 + (to.y0 - from.y0) * amount,
      y1: from.y1 + (to.y1 - from.y1) * amount,
    };
  }

  function ticks(min, max, count) {
    const ideal = (max - min) / count;
    const scale = 10 ** Math.floor(Math.log10(ideal));
    const increment = [1, 2, 2.5, 5, 10].find((value) => value * scale >= ideal - scale / 1e6) * scale;
    const result = [];
    for (let index = Math.ceil(min / increment - 1e-7); index <= max / increment + 1e-7; index += 1) {
      result.push(index * increment);
    }
    return { result, increment };
  }

  function tickValues(start, stop, count, fullStep) {
    const span = stop - start;
    if (fullStep == null || fullStep > span || span / fullStep > 24) return ticks(start, stop, count);
    const result = [];
    for (let index = 0; index <= span / fullStep; index += 1) result.push(start + index * fullStep);
    return { result, increment: fullStep };
  }

  function marker(kind, color) {
    const stroke = { stroke: color, "stroke-width": 1.65, fill: PAPER };
    if (kind === "national") {
      return svgNode("path", { d: "M 0 -6.6 L 6.6 0 L 0 6.6 L -6.6 0 Z", fill: color, stroke: PAPER, "stroke-width": 1.3 });
    }
    if (kind === "domestic") return svgNode("circle", { r: 4.5, ...stroke });
    if (kind === "public") return svgNode("path", { d: "M 0 -5.1 L 4.9 3.6 L -4.9 3.6 Z", ...stroke });
    if (kind === "job") return svgNode("rect", { x: -4.5, y: -4.5, width: 9, height: 9, rx: 0.9, ...stroke });
    return svgNode("circle", { r: 4.7, fill: color, stroke: PAPER, "stroke-width": 1.3 });
  }

  function intersects(a, b, gap) {
    return a.x < b.x + b.width + gap && a.x + a.width + gap > b.x &&
      a.y < b.y + b.height + gap && a.y + a.height + gap > b.y;
  }

  function clearOfMarks(box, items, own) {
    for (const other of items) {
      const radius = other === own ? 6 : 5;
      if (other.x + radius > box.x && other.x - radius < box.x + box.width &&
          other.y + radius > box.y && other.y - radius < box.y + box.height) return false;
    }
    return true;
  }

  function closestEdge(item, box) {
    return {
      x: clamp(item.x, box.x - 1, box.x + box.width + 1),
      y: clamp(item.y, box.y, box.y + box.height),
    };
  }

  function distanceToLink(other, item, edge, squaredLength) {
    const dx = edge.x - item.x;
    const dy = edge.y - item.y;
    const along = ((other.x - item.x) * dx + (other.y - item.y) * dy) / squaredLength;
    if (along <= 0 || along >= 1 || along * squaredLength ** 0.5 < 8) return Infinity;
    return (other.x - item.x - along * dx) ** 2 + (other.y - item.y - along * dy) ** 2;
  }

  function labelBox(item, size, plot, occupied, items, mode, narrow, previous) {
    if (size.width + 8 > plot.width || size.height + 8 > plot.height) return null;
    const outer = mode === "all" || item.selected;
    const gaps = outer
      ? (narrow ? [8, 17, 29, 43, 60, 82, 112, 154, 202] : [8, 17, 29, 43, 60, 82, 112, 154, 202, 254])
      : [8, 13, 19, 25, 32, 39, 45];
    const anchor = item.entry.point.marker === "national";
    const maxLink = outer ? Infinity : anchor ? (narrow ? 36 : 42) : (narrow ? 25 : 31);
    let best = null;
    let bestScore = Infinity;
    for (const gap of gaps) {
      const offsets = [
        [gap, -size.height / 2], [-gap - size.width, -size.height / 2],
        [gap, -size.height - gap / 2], [-gap - size.width, -size.height - gap / 2],
        [gap, gap / 2], [-gap - size.width, gap / 2],
        [-size.width / 2, -size.height - gap], [-size.width / 2, gap],
        [-size.width * 0.82, -size.height - gap], [-size.width * 0.18, -size.height - gap],
        [-size.width * 0.82, gap], [-size.width * 0.18, gap],
      ];
      if (previous && gap === gaps[0]) offsets.unshift(previous);
      for (const [dx, dy] of offsets) {
        const box = {
          ...size,
          x: clamp(item.x + dx, plot.left + 4, plot.right - size.width - 4),
          y: clamp(item.y + dy, plot.top + 4, plot.bottom - size.height - 4),
        };
        const edge = closestEdge(item, box);
        const distance = (edge.x - item.x) ** 2 + (edge.y - item.y) ** 2;
        if (distance > maxLink ** 2 || distance + 1 >= bestScore ||
            occupied.some((other) => intersects(box, other, 3)) ||
            !clearOfMarks(box, items, item)) continue;

        let score = distance + (edge.y - item.y) ** 2 * 0.45 + (Math.abs(dx) > gap ? 15 : 0);
        if (previous) score += Math.min(125, Math.hypot(box.x - item.x - previous[0], box.y - item.y - previous[1]) * 4);
        if (distance > 95) {
          for (const other of items) {
            if (other !== item && distanceToLink(other, item, edge, distance) < 16) score += 260;
          }
        }
        if (score < bestScore) {
          bestScore = score;
          best = { ...box, edge };
        }
      }
      if (bestScore < gap ** 2 * 0.45) break;
    }
    return best;
  }

  window.createPanoramaChart = (container, { onSelect, onViewChange, locale: initialLocale, views, units, labelPriority } = {}) => {
    const instance = "pa-" + (++nextInstance);
    const overview = domain(views.overview);
    const country = domain(views.country);
    const preferredLabels = new Set(labelPriority);
    const longHours = country.x1 + (country.x1 - country.x0) / 4;
    const numbersFor = Object.fromEntries(Object.entries(CHART_COPY)
      .map(([key, value]) => [key, numberFormats(value.lang, units)]));
    let locale = localeKey(initialLocale);
    let copy = CHART_COPY[locale];
    let numbers = numbersFor[locale];
    const root = document.createElement("div");
    root.className = "panorama-chart";
    root.lang = copy.lang;
    const svg = svgNode("svg", {
      role: "group", "aria-label": copy.chartName, "aria-describedby": instance + "-desc", tabindex: 0,
    });
    const description = svgNode("desc", { id: instance + "-desc" }, copy.keyboardHelp);
    const clip = svgNode("clipPath", { id: instance + "-clip" });
    const clipBox = svgNode("rect");
    clip.append(clipBox);
    const defs = svgNode("defs");
    defs.append(clip);
    const background = svgNode("rect", { class: "pa-field", fill: PAPER, rx: 7, "aria-hidden": "true" });
    const grid = svgNode("g", { "pointer-events": "none", "aria-hidden": "true" });
    const references = svgNode("g", { "pointer-events": "none", "aria-hidden": "true" });
    const annotations = svgNode("g", { "pointer-events": "none", "aria-hidden": "true" });
    const ranges = svgNode("g", { "pointer-events": "none", "aria-hidden": "true" });
    const guides = svgNode("g", { "pointer-events": "none", "aria-hidden": "true" });
    const connectors = svgNode("g", { "pointer-events": "none", "aria-hidden": "true" });
    const contextLines = svgNode("g", { class: "pa-context" });
    const selectionLines = svgNode("g");
    connectors.append(contextLines, selectionLines);
    const marks = svgNode("g");
    const labels = svgNode("g", { "aria-hidden": "true" });
    const contextLabels = svgNode("g", { class: "pa-context pa-context-labels" });
    const selectionLabels = svgNode("g");
    labels.append(contextLabels, selectionLabels);
    const clipUrl = "url(#" + instance + "-clip)";
    const plotLayer = svgNode("g", { "clip-path": clipUrl });
    plotLayer.append(references, ranges, guides, connectors);
    const axes = svgNode("g", { class: "pa-axes", "pointer-events": "none", "aria-hidden": "true" });
    const overlay = svgNode("g", { "clip-path": clipUrl });
    overlay.append(labels, annotations);
    svg.append(description, defs, background, grid, plotLayer, axes, marks, overlay);
    const tip = document.createElement("div");
    tip.className = "pa-tip";
    tip.setAttribute("aria-hidden", "true");
    tip.hidden = true;
    const style = document.createElement("style");
    style.textContent = CSS;
    root.append(style, svg, tip);
    container.append(root);

    const context = document.createElement("canvas").getContext("2d");
    const listeners = new AbortController();
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointerPositions = new Map();
    const textWidths = new Map();
    let entries = [];
    let groups = new Map();
    let view = { ...overview };
    let medians = {};
    let selection = new Set();
    let previousPositions = new Map();
    let contextPositions = [];
    let showRanges = true;
    let labelMode = "auto";
    let plot = null;
    let size = { width: 0, height: 0, narrow: false, short: false };
    let visible = [];
    let selectedKeyboardId = null;
    let hoverId = null;
    let focusId = null;
    let gesture = null;
    let motion = null;
    let frame = null;
    let reported = "";
    let fontFamily = getComputedStyle(root).fontFamily;

    function measured(content, fontSize, weight) {
      const key = weight + "/" + fontSize + "/" + content;
      if (!textWidths.has(key)) {
        context.font = weight + " " + fontSize + "px " + fontFamily;
        textWidths.set(key, Math.ceil(context.measureText(content).width));
      }
      return textWidths.get(key);
    }

    function atX(hours) {
      return plot.left + plot.width * (hours - view.x0) / (view.x1 - view.x0);
    }

    function atY(pay) {
      return plot.bottom - plot.height * (pay - view.y0) / (view.y1 - view.y0);
    }

    function pointName(point, short = false) {
      if (locale === "en") {
        return (short && point.shortNameEn) || point.nameEn || point.name;
      }
      return (short && point.shortName) || point.name;
    }

    function groupLabel(point) {
      const group = groups.get(point.group);
      return locale === "en" ? group?.labelEn || group?.label : group?.label;
    }

    function exactValues(point) {
      return numbers.hours.format(point.hours) + " " + copy.hoursUnit + DOT +
        numbers.pay.format(point.pay) + " " + copy.payUnit;
    }

    function labelMarker(mark, point) {
      mark.setAttribute("aria-label", [pointName(point), groupLabel(point), exactValues(point)].filter(Boolean).join(DOT));
    }

    function createEntry(point) {
      const group = groups.get(point.group);
      const color = group?.color || POINT_COLOR;
      const mark = svgNode("g", {
        role: "button", class: "pa-mark", tabindex: -1, "aria-pressed": "false", "data-point": point.id,
      });
      labelMarker(mark, point);
      const halo = svgNode("circle", { r: 8, fill: "#fff", stroke: color, "stroke-width": 1.65, display: "none" });
      const hit = svgNode("circle", { r: 9, fill: "transparent", class: "pa-hit", "aria-hidden": "true" });
      mark.append(halo, marker(point.marker, color), hit);
      return { point, color, mark, halo };
    }

    function finishGestures() {
      const active = [...pointerPositions.keys()];
      pointerPositions.clear();
      gesture = null;
      svg.classList.remove("pa-dragging");
      for (const id of active) {
        if (svg.hasPointerCapture(id)) svg.releasePointerCapture(id);
      }
    }

    function payTickLabel(pay, language = locale) {
      const { payScale, paySuffix } = CHART_COPY[language];
      return pay === 0 ? "0" : numbersFor[language].ticks.format(pay / payScale) + paySuffix;
    }

    function renderAxes(isFull, yTicks, tickSize) {
      const gridNodes = [];
      const axisNodes = [];
      const { left, right, top, bottom, width, height } = plot;
      const fullStep = width < 190 ? 25 : width < 480 ? 10 : width < 1640 ? 5 : 2.5;
      const xIntervals = clamp(width / (size.narrow ? 52 : 69), 1, 20);
      const xTicks = tickValues(view.x0, view.x1, xIntervals, isFull ? fullStep : null);
      const gridStroke = "#dbe5f0";
      const rowStyle = { fill: SUBTLE, "font-size": tickSize, "dominant-baseline": "middle" };
      for (const hour of xTicks.result) {
        const x = atX(hour);
        const content = numbers.ticks.format(hour);
        const half = measured(content, tickSize, 400) / 2 + 2;
        const textX = clamp(x, half, size.width - half);
        gridNodes.push(makeLine(x, top, x, bottom, { stroke: gridStroke }));
        axisNodes.push(
          makeLine(x, bottom, x, bottom + 5, { stroke: "#acbacc" }),
          svgNode("text", { x: textX, y: bottom + (size.short ? 13 : 16), "text-anchor": "middle", ...rowStyle }, content),
        );
        const middle = hour + xTicks.increment / 2;
        if (middle < view.x1 && width * xTicks.increment / (view.x1 - view.x0) > 56) {
          const midX = atX(middle);
          gridNodes.push(makeLine(midX, top, midX, bottom, { stroke: "#eef3f8" }));
        }
      }
      for (const pay of yTicks.result) {
        const y = atY(pay);
        gridNodes.push(makeLine(left, y, right, y, { stroke: gridStroke }));
        axisNodes.push(
          makeLine(left - 5, y, left, y, { stroke: "#acbacc" }),
          svgNode("text", { x: left - 9, y, ...rowStyle, "text-anchor": "end" }, payTickLabel(pay)),
        );
        const middle = pay + yTicks.increment / 2;
        if (middle < view.y1 && height * yTicks.increment / (view.y1 - view.y0) > 56) {
          const midY = atY(middle);
          gridNodes.push(makeLine(left, midY, right, midY, { stroke: "#eef3f8" }));
        }
      }
      const titleStyle = { fill: INK, "font-size": size.narrow || size.short ? 11.5 : 12.5, "font-weight": 650 };
      axisNodes.push(
        svgNode("path", { d: "M " + left + " " + top + " V " + bottom + " H " + right, fill: "none", stroke: "#aebdd0" }),
        svgNode("text", { x: left, y: top - (size.short ? 8 : 10), ...titleStyle }, copy.yTitle),
        svgNode("text", { x: (left + right) / 2, y: bottom + (size.short ? 31 : 39), "text-anchor": "middle", ...titleStyle }, copy.xTitle),
      );
      grid.replaceChildren(...gridNodes);
      axes.replaceChildren(...axisNodes);
    }

    function drawReferences(items, moving) {
      const occupied = [];
      const nodes = [];
      const lines = [];
      const stroke = { stroke: REFERENCE, "stroke-width": 1.1, "stroke-dasharray": "4 4" };
      const { left, right, top, bottom } = plot;

      function badge(content, x, y, direction) {
        const fontSize = 10.5;
        const width = measured(content, fontSize, 600) + 12;
        if (width + 6 > plot.width || plot.height < 23) return;
        const positions = (direction === "x" ? [[x + 7, y], [x - width - 7, y]]
          : [[x - width - 6, y - 21], [x - width - 6, y + 4]]);
        for (const [px, py] of positions) {
          const box = { x: clamp(px, left + 3, right - width - 3), y: clamp(py, top + 3, bottom - 18), width, height: 17 };
          if (!clearOfMarks(box, items, null) || occupied.some((other) => intersects(box, other, 4))) continue;
          occupied.push(box);
          nodes.push(
            svgNode("rect", { ...box, rx: 4, fill: "#edf2f9" }),
            svgNode("text", { x: box.x + 6, y: box.y + 9, fill: "#4e6382", "font-size": fontSize, "font-weight": 600,
              "dominant-baseline": "middle" }, content),
          );
          break;
        }
      }

      if (medians.hours >= view.x0 && medians.hours <= view.x1) {
        const x = atX(medians.hours);
        lines.push(makeLine(x, top, x, bottom, stroke));
        badge(numbers.hours.format(medians.hours) + " h", x, top + 5, "x");
      }
      if (medians.pay >= view.y0 && medians.pay <= view.y1) {
        const y = atY(medians.pay);
        lines.push(makeLine(left, y, right, y, stroke));
        badge(numbers.pay.format(medians.pay), right, y, "y");
      }
      if (!items.length && !moving) {
        const message = entries.length ? copy.emptyView : copy.emptyFilter;
        nodes.push(svgNode("text", { x: (left + right) / 2, y: (top + bottom) / 2,
          fill: SUBTLE, "font-size": 13, "text-anchor": "middle" }, message));
      }
      references.replaceChildren(...lines);
      annotations.replaceChildren(...nodes);
      return occupied;
    }

    function drawRanges() {
      const intervalNodes = [];
      if (showRanges) {
        for (const { point, color } of entries) {
          const x = atX(point.hours);
          const y = atY(point.pay);
          const active = selection.has(point.id);
          const stroke = { stroke: color, "stroke-opacity": active ? 0.78 : 0.42, "stroke-width": active ? 1.55 : 1.1 };
          const cap = active ? 4 : 3;
          if (point.hoursLow != null && point.hoursHigh != null && y >= plot.top && y <= plot.bottom &&
              point.hoursLow <= view.x1 && point.hoursHigh >= view.x0) {
            const start = atX(point.hoursLow);
            const end = atX(point.hoursHigh);
            intervalNodes.push(svgNode("path", { d: "M " + start + " " + y + " H " + end +
              " M " + start + " " + (y - cap) + " V " + (y + cap) +
              " M " + end + " " + (y - cap) + " V " + (y + cap), fill: "none", ...stroke }));
          }
          if (point.payLow != null && point.payHigh != null && x >= plot.left && x <= plot.right &&
              point.payLow <= view.y1 && point.payHigh >= view.y0) {
            const start = atY(point.payLow);
            const end = atY(point.payHigh);
            intervalNodes.push(svgNode("path", { d: "M " + x + " " + start + " V " + end +
              " M " + (x - cap) + " " + start + " H " + (x + cap) +
              " M " + (x - cap) + " " + end + " H " + (x + cap), fill: "none", ...stroke }));
          }
        }
      }
      ranges.replaceChildren(...intervalNodes);

      const chosen = visible.filter((item) => item.selected);
      if (chosen.length !== 1) {
        guides.replaceChildren();
        return;
      }
      const item = chosen[0];
      guides.replaceChildren(svgNode("path", {
        d: "M " + plot.left + " " + item.y + " H " + item.x + " V " + plot.bottom,
        stroke: item.color, "stroke-width": 1, "stroke-opacity": 0.36, "stroke-dasharray": "2 4", fill: "none",
      }));
    }

    function wrapLabel(name, maxWidth, fontSize) {
      const separator = locale === "en" ? " " : "";
      const pieces = separator ? name.split(/\s+/) : Array.from(name);
      const lines = [];
      let line = "";
      for (const piece of pieces) {
        const next = line ? line + separator + piece : piece;
        if (line && measured(next, fontSize, 650) > maxWidth) {
          lines.push(line);
          line = piece;
        } else {
          line = next;
        }
      }
      if (line) lines.push(line);
      return lines;
    }

    function labelsFor(item, isFull, short = !item.selected) {
      const point = item.entry.point;
      const active = item.selected;
      const name = (item.slot ? item.slot + "  " : "") + pointName(point, short);
      const titleSize = active ? 12.5 : size.narrow ? 10.5 : 11.5;
      const valueSize = active ? 11 : size.narrow ? 9.5 : 10;
      const maxWidth = Math.min(plot.width - 14, size.narrow ? 162 : 226);
      const pay = isFull && !active ? numbers.compact.format(point.pay / copy.payScale) + copy.paySuffix :
        (active ? numbers.pay : numbers.compact).format(point.pay);
      const hours = (isFull && !active ? numbers.compact : numbers.hours).format(point.hours);
      const value = hours + " h" + DOT + pay;
      const lines = wrapLabel(name, maxWidth - 12, titleSize);
      const height = (active ? 32 : 26) + (lines.length - 1) * (titleSize + 1);
      const width = Math.max(measured(value, valueSize, 500),
        ...lines.map((line) => measured(line, titleSize, 650))) + 12;
      return { lines, value, height, width, titleSize, valueSize };
    }

    function priority(item) {
      if (item.selected) return 5;
      const point = item.entry.point;
      if (point.marker === "national") return 4;
      if (point.hours >= longHours) return 3;
      if (point.pay >= country.y1) return 2;
      return preferredLabels.has(point.id) ? 1 : 0;
    }

    function drawLabels(items, reservations, isFull, moving) {
      const activeLabels = [];
      const activeLines = [];
      const normal = [];
      const placed = new Map();
      const candidates = moving ? items.filter((item) => item.selected) : [...items];
      const prioritized = candidates.sort((a, b) => priority(b) - priority(a) ||
        a.neighbors - b.neighbors || b.entry.point.pay - a.entry.point.pay);
      for (const item of prioritized) {
        if (labelMode === "none" && !item.selected) continue;
        const point = item.entry.point;
        const place = (content) => labelBox(item, content, plot, reservations, items, labelMode, size.narrow,
          previousPositions.get(point.id));
        let content = labelsFor(item, isFull);
        let box = place(content);
        if (!box && item.selected && pointName(point) !== pointName(point, true)) {
          content = labelsFor(item, isFull, true);
          box = place(content);
        }
        if (!box) continue;
        reservations.push(box);
        placed.set(point.id, [box.x - item.x, box.y - item.y]);
        const active = item.selected;
        const tag = svgNode("g", { class: "pa-label", "data-point": point.id });
        const annotation = active ? { fill: "#fff", stroke: item.color, "stroke-opacity": 0.47 } : { fill: "transparent" };
        tag.append(svgNode("rect", { x: box.x, y: box.y, width: box.width, height: box.height, rx: 5, ...annotation }));
        const textX = box.x + 6;
        let baseline = box.y + (active ? 11 : 9);
        for (const line of content.lines) {
          tag.append(svgNode("text", { x: textX, y: baseline, fill: INK,
            "font-size": content.titleSize, "font-weight": 650, "dominant-baseline": "middle" }, line));
          baseline += content.titleSize + 1;
        }
        tag.append(svgNode("text", { x: textX, y: box.y + box.height - (active ? 8 : 6.5), fill: SUBTLE,
          "font-size": content.valueSize, "font-weight": 500, "dominant-baseline": "middle" }, content.value));

        const distance = Math.hypot(box.edge.x - item.x, box.edge.y - item.y);
        let link = null;
        if (distance > (active ? 6 : 7)) {
          const offset = active ? 8 : 5;
          link = makeLine(
            item.x + (box.edge.x - item.x) * offset / distance,
            item.y + (box.edge.y - item.y) * offset / distance,
            box.edge.x, box.edge.y,
            { stroke: item.color, "stroke-opacity": active ? 0.82 : 0.58, "stroke-width": active ? 1.3 : 0.95 },
          );
        }
        if (active) {
          activeLabels.push(tag);
          if (link) activeLines.push(link);
        } else {
          normal.push({ id: point.id, x: item.x, y: item.y, tag, link });
        }
      }
      if (!moving) {
        contextLabels.replaceChildren(...normal.map((item) => item.tag));
        contextLines.replaceChildren(...normal.map((item) => item.link).filter(Boolean));
        contextPositions = normal;
      }
      previousPositions = placed;
      selectionLabels.replaceChildren(...activeLabels);
      selectionLines.replaceChildren(...activeLines);
      return placed.size;
    }

    function carryContext() {
      const current = new Map(visible.map((item) => [item.entry.point.id, item]));
      for (const item of contextPositions) {
        const anchor = current.get(item.id);
        const hidden = !anchor || anchor.selected;
        const attrs = hidden ? { visibility: "hidden" } :
          { visibility: "visible", transform: "translate(" + (anchor.x - item.x) + "," + (anchor.y - item.y) + ")" };
        set(item.tag, attrs);
        if (item.link) set(item.link, attrs);
      }
    }

    function clearContext() {
      contextPositions = [];
      contextLabels.replaceChildren();
      contextLines.replaceChildren();
    }

    function drawInteraction() {
      const activeFocus = visible.find((item) => item.entry.point.id === focusId);
      const activeHover = visible.find((item) => item.entry.point.id === hoverId);
      for (const item of visible) {
        const { entry } = item;
        const engaged = item === activeFocus || item === activeHover;
        set(entry.halo, {
          display: item.selected || engaged ? "inline" : "none",
          r: engaged ? 9.5 : 8,
          stroke: engaged ? INK : entry.color,
          "stroke-width": engaged ? 1.8 : 1.65,
        });
      }

      const item = activeFocus || activeHover;
      tip.hidden = !item || !!gesture?.active || !!motion;
      if (tip.hidden) return;
      const point = item.entry.point;
      const titleNode = document.createElement("strong");
      const groupNode = document.createElement("span");
      const contentNode = document.createElement("span");
      titleNode.textContent = pointName(point);
      groupNode.className = "pa-tip-group";
      groupNode.textContent = groupLabel(point) || "";
      contentNode.textContent = exactValues(point);
      tip.replaceChildren(titleNode, groupNode, contentNode);
      const width = tip.offsetWidth;
      const height = tip.offsetHeight;
      const proposedLeft = item.x + 14 + width < size.width - 6 ? item.x + 14 : item.x - width - 14;
      tip.style.left = clamp(proposedLeft, 6, size.width - width - 6) + "px";
      tip.style.top = clamp(item.y - height - 11, 5, size.height - height - 5) + "px";
    }

    function render(time) {
      frame = null;
      if (!size.width || !size.height) return;
      const previousMotion = motion;
      if (motion) {
        const t = clamp((time - motion.start) / motion.duration, 0, 1);
        if (t >= 1) {
          view = motion.to;
          motion = null;
        } else {
          view = betweenDomains(motion.from, motion.to, t * t * (3 - 2 * t));
        }
      }
      svg.classList.toggle("pa-moving", !!motion);
      const hasKeyboardFocus = marks.contains(document.activeElement);
      const { narrow, short } = size;
      const isFull = sameDomain(view, overview);
      const top = short ? 24 : narrow ? 29 : 32;
      const bottom = Math.max(top + 1, size.height - (short ? 37 : 47));
      const height = bottom - top;
      const tickSize = narrow || short ? 10 : 11;
      const yIntervals = clamp(height / (short ? 39 : 53), 1, 14);
      const fullStep = height < 113 ? 300000 : height < 180 ? 200000 : height < 875 ? 100000 : 50000;
      const yTicks = tickValues(view.y0, view.y1, yIntervals, isFull ? fullStep : null);
      const left = Math.max(narrow ? (size.width < 335 ? 39 : 46) : 62,
        ...yTicks.result.map((pay) => Math.max(
          measured(payTickLabel(pay, "zh"), tickSize, 400),
          measured(payTickLabel(pay, "en"), tickSize, 400),
        ) + 12));
      const right = Math.max(left + 1, size.width - (narrow ? 14 : 22));
      plot = { left, right, top, bottom, width: right - left, height };
      const bounds = { x: left, y: top, width: plot.width, height: plot.height };
      set(background, bounds);
      set(clipBox, bounds);
      const comparison = selection.size === 2 ? [...selection] : [];
      renderAxes(isFull, yTicks, tickSize);
      visible = [];
      for (const entry of entries) {
        const x = atX(entry.point.hours);
        const y = atY(entry.point.pay);
        const inPlot = x >= left - 1e-5 && x <= right + 1e-5 && y >= top - 1e-5 && y <= bottom + 1e-5;
        const selected = selection.has(entry.point.id);
        set(entry.mark, { display: inPlot ? "inline" : "none", "aria-pressed": selected, tabindex: -1 });
        if (!inPlot) continue;
        set(entry.mark, { transform: "translate(" + x + "," + y + ")" });
        const slot = comparison[0] === entry.point.id ? "A" : comparison[1] === entry.point.id ? "B" : "";
        visible.push({ entry, x, y, color: entry.color, selected, slot, neighbors: 0 });
      }
      if (!motion) {
        for (const item of visible) {
          item.neighbors = visible.reduce((count, other) => count +
            ((other !== item && Math.abs(item.x - other.x) < 36 && Math.abs(item.y - other.y) < 27) ? 1 : 0), 0);
        }
      }
      const navigable = visible.find((item) => item.entry.point.id === selectedKeyboardId) ||
        visible.find((item) => item.selected) || visible[0];
      if (!motion) selectedKeyboardId = navigable?.entry.point.id || null;
      svg.setAttribute("tabindex", String(navigable ? -1 : 0));
      if (navigable) navigable.entry.mark.setAttribute("tabindex", "0");
      const focusLost = previousMotion?.hadChartFocus && document.activeElement === document.body;
      if (!motion && (hasKeyboardFocus || focusLost) && !visible.some((item) => item.entry.mark === document.activeElement)) {
        (navigable?.entry.mark || svg).focus({ preventScroll: true });
      }
      drawRanges();
      const labelCount = drawLabels(visible, drawReferences(visible, !!motion), isFull, !!motion);
      if (motion && time - motion.start <= LABEL_EXIT) carryContext();
      drawInteraction();
      if (motion) {
        redraw();
        return;
      }
      const info = {
        hoursMin: view.x0, hoursMax: view.x1, payMin: view.y0, payMax: view.y1,
        isFull, isCountryView: sameDomain(view, country), visibleCount: visible.length, totalCount: entries.length, labelCount,
      };
      const serialized = JSON.stringify(info);
      if (serialized !== reported) {
        reported = serialized;
        onViewChange?.(info);
      }
    }

    function redraw() {
      if (frame == null) frame = requestAnimationFrame(render);
    }

    function measure() {
      const { width, height } = root.getBoundingClientRect();
      if (width !== size.width || height !== size.height) {
        finishGestures();
        if (motion) clearContext();
        previousPositions.clear();
        hoverId = null;
        size = { width, height, narrow: width < 540, short: height < 290 };
      }
      const family = getComputedStyle(root).fontFamily;
      if (family !== fontFamily) {
        fontFamily = family;
        textWidths.clear();
      }
      redraw();
    }

    function local(event) {
      const bounds = svg.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    function plotContains(pos) {
      return plot && pos.x >= plot.left && pos.x <= plot.right && pos.y >= plot.top && pos.y <= plot.bottom;
    }

    function relative(pos) {
      return { x: (pos.x - plot.left) / plot.width, y: (pos.y - plot.top) / plot.height };
    }

    function pointId(target) {
      return target.closest?.("[data-point]")?.getAttribute("data-point") ?? null;
    }

    function nearest(pos, maxDistance) {
      let best = null;
      let distance = maxDistance;
      for (const item of visible) {
        const nextDistance = Math.hypot(pos.x - item.x, pos.y - item.y);
        if (nextDistance < distance) {
          distance = nextDistance;
          best = item.entry.point.id;
        }
      }
      return best;
    }

    function pickAt(pos, target, radius) {
      if (target.closest?.(".pa-label")) return pointId(target);
      return nearest(pos, radius) || pointId(target);
    }

    function moveDomain(domain, dx, dy) {
      const hours = dx * (domain.x1 - domain.x0) / plot.width;
      const pay = dy * (domain.y1 - domain.y0) / plot.height;
      motion = null;
      view = constrain({ x0: domain.x0 - hours, x1: domain.x1 - hours, y0: domain.y0 + pay, y1: domain.y1 + pay }, overview);
      redraw();
    }

    function navigateTo(domain, duration = MOVE_DURATION) {
      const target = constrain(domain, overview);
      if (motion && sameDomain(target, motion.to) && !reduceMotion.matches) return;
      const hadChartFocus = marks.contains(document.activeElement) || motion?.hadChartFocus;
      finishGestures();
      hoverId = null;
      if (reduceMotion.matches || sameDomain(view, target) || !plot) {
        previousPositions.clear();
        view = target;
        motion = null;
      } else {
        motion = { from: view, to: target, start: performance.now(), duration, hadChartFocus };
      }
      redraw();
    }

    function resetView() {
      navigateTo(overview);
    }

    function focusPoints(ids) {
      const wanted = new Set(typeof ids === "string" ? [ids] : ids);
      const points = entries.filter((entry) => wanted.has(entry.point.id)).map((entry) => entry.point);
      if (!points.length) return;
      const hours = points.map((point) => point.hours);
      const pay = points.map((point) => point.pay);
      const x0 = Math.min(...hours);
      const x1 = Math.max(...hours);
      const y0 = Math.min(...pay);
      const y1 = Math.max(...pay);
      const xMargin = Math.max(size.narrow ? 3 : 2, (x1 - x0) / 5);
      const yMargin = Math.max(26000, (y1 - y0) / 5);
      navigateTo({ x0: x0 - xMargin, x1: x1 + xMargin, y0: y0 - yMargin, y1: y1 + yMargin });
    }

    function zoomBy(factor, anchor = CENTER, smooth = true) {
      if (!Number.isFinite(factor) || factor <= 0) return;
      if (smooth) {
        navigateTo(zoomDomain(motion?.to || view, factor, anchor, overview), ZOOM_DURATION);
        return;
      }
      motion = null;
      view = zoomDomain(view, factor, anchor, overview);
      hoverId = null;
      redraw();
    }

    function midpoint(a, b) {
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }

    function pointerDown(event) {
      if (event.button !== 0 || pointerPositions.size >= 2) return;
      const pos = local(event);
      const hit = pickAt(pos, event.target, event.pointerType === "touch" ? 22 : 12);
      if (!plotContains(pos) && !hit) return;
      if (motion) {
        motion = null;
        redraw();
      }
      event.preventDefault();
      svg.setPointerCapture(event.pointerId);
      pointerPositions.set(event.pointerId, pos);
      if (pointerPositions.size === 1) {
        gesture = { domain: view, origin: pos, active: false, type: "pan", hit };
        return;
      }
      const [first, second] = pointerPositions.values();
      gesture = { domain: view, origin: midpoint(first, second), active: true, type: "pinch",
        distance: Math.max(6, Math.hypot(second.x - first.x, second.y - first.y)) };
      hoverId = null;
      svg.classList.add("pa-dragging");
      drawInteraction();
    }

    function pointerMove(event) {
      const pos = local(event);
      if (!pointerPositions.has(event.pointerId)) {
        if (event.pointerType === "touch" || pointerPositions.size) return;
        const hovered = plotContains(pos) || pointId(event.target) ? pickAt(pos, event.target, 11) : null;
        if (hovered !== hoverId) {
          hoverId = hovered;
          drawInteraction();
        }
        return;
      }
      pointerPositions.set(event.pointerId, pos);
      if (gesture.type === "pinch") {
        const [first, second] = pointerPositions.values();
        const factor = Math.max(6, Math.hypot(second.x - first.x, second.y - first.y)) / gesture.distance;
        view = zoomDomain(gesture.domain, factor, relative(gesture.origin), overview, relative(midpoint(first, second)));
        redraw();
        return;
      }
      const dx = pos.x - gesture.origin.x;
      const dy = pos.y - gesture.origin.y;
      if (!gesture.active && Math.hypot(dx, dy) < (event.pointerType === "touch" ? 7 : 4)) return;
      gesture.active = true;
      hoverId = null;
      svg.classList.add("pa-dragging");
      moveDomain(gesture.domain, dx, dy);
    }

    function pointerEnd(event) {
      if (!pointerPositions.has(event.pointerId)) return;
      const hit = gesture?.type === "pan" && !gesture.active && gesture.hit;
      pointerPositions.delete(event.pointerId);
      if (svg.hasPointerCapture(event.pointerId)) svg.releasePointerCapture(event.pointerId);
      if (pointerPositions.size) {
        gesture = { domain: view, origin: pointerPositions.values().next().value, active: true, type: "pan" };
        return;
      }
      gesture = null;
      svg.classList.remove("pa-dragging");
      if (hit && event.type === "pointerup") onSelect?.(hit);
    }

    function keyboard(event) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const active = visible.find((item) => item.entry.point.id === (pointId(event.target) || selectedKeyboardId));
      if (event.key === "Enter" || event.key === " ") {
        if (!active) return;
        event.preventDefault();
        onSelect?.(active.entry.point.id);
        return;
      }
      if (event.key === "Home") {
        event.preventDefault();
        resetView();
        return;
      }
      const multiplier = { "+": 1.35, "=": 1.35, "-": 1 / 1.35 }[event.key];
      if (multiplier) {
        event.preventDefault();
        zoomBy(multiplier, active ? relative(active) : undefined);
        return;
      }
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!direction || !plot) return;
      event.preventDefault();
      const [horizontal, vertical] = direction;
      if (event.shiftKey) {
        moveDomain(view, -horizontal * plot.width * 0.16, -vertical * plot.height * 0.16);
        return;
      }
      const origin = active || { x: (plot.left + plot.right) / 2, y: (plot.top + plot.bottom) / 2 };
      let next = null;
      let best = Infinity;
      for (const item of visible) {
        const dx = item.x - origin.x;
        const dy = item.y - origin.y;
        const forward = dx * horizontal + dy * vertical;
        if (forward <= 0) continue;
        const score = forward + Math.abs(dx * vertical + dy * horizontal) * 2.4;
        if (score < best) {
          next = item;
          best = score;
        }
      }
      next?.entry.mark.focus({ preventScroll: true });
    }

    function listen(type, callback, options = {}) {
      svg.addEventListener(type, callback, { ...options, signal: listeners.signal });
    }

    listen("pointerdown", pointerDown);
    listen("pointermove", pointerMove);
    listen("pointerup", pointerEnd);
    listen("pointercancel", pointerEnd);
    listen("lostpointercapture", pointerEnd);
    listen("pointerleave", () => {
      hoverId = null;
      drawInteraction();
    });
    listen("wheel", (event) => {
      const pos = local(event);
      if (!plotContains(pos) || pointerPositions.size) return;
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 650 : 1);
      zoomBy(2 ** clamp(-delta / 295, -1.2, 1.2), relative(pos), false);
    }, { passive: false });
    listen("dblclick", (event) => {
      const pos = local(event);
      if (plotContains(pos) && !nearest(pos, 12) && !pointId(event.target)) zoomBy(1.65, relative(pos), false);
    });
    listen("keydown", keyboard);
    listen("focusin", (event) => {
      const id = pointId(event.target);
      if (id) {
        selectedKeyboardId = id;
        for (const item of visible) item.entry.mark.setAttribute("tabindex", item.entry.point.id === id ? "0" : "-1");
      }
      focusId = id;
      drawInteraction();
    });
    listen("focusout", () => {
      focusId = null;
      drawInteraction();
    });

    const observer = new ResizeObserver(measure);
    observer.observe(root);
    measure();
    reduceMotion.addEventListener("change", (event) => {
      if (event.matches && motion) navigateTo(motion.to);
    }, { signal: listeners.signal });
    document.fonts?.ready.then(() => {
      if (!listeners.signal.aborted) {
        textWidths.clear();
        redraw();
      }
    });

    return {
      setData(points, groupList, nextMedians) {
        finishGestures();
        motion = null;
        clearContext();
        groups = new Map((Array.isArray(groupList) ? groupList : Object.values(groupList || {})).map((group) => [group.id, group]));
        medians = nextMedians || {};
        const focused = marks.contains(document.activeElement);
        const previousId = pointId(document.activeElement);
        entries = points.map(createEntry);
        marks.replaceChildren(...entries.map((entry) => entry.mark));
        if (focused) {
          const same = entries.find((entry) => entry.point.id === previousId);
          (same?.mark || svg).focus({ preventScroll: true });
        }
        previousPositions.clear();
        hoverId = null;
        redraw();
      },
      setSelection(ids) {
        selection = new Set(typeof ids === "string" ? [ids] : ids);
        redraw();
      },
      setLocale(language) {
        const next = localeKey(language);
        if (next === locale) return;
        locale = next;
        copy = CHART_COPY[locale];
        numbers = numbersFor[locale];
        root.lang = copy.lang;
        svg.setAttribute("aria-label", copy.chartName);
        description.textContent = copy.keyboardHelp;
        for (const { point, mark } of entries) labelMarker(mark, point);
        previousPositions.clear();
        clearContext();
        measure();
      },
      fitAll: resetView,
      focus: focusPoints,
      setView({ hoursMin, hoursMax, payMin, payMax }) {
        if (![hoursMin, hoursMax, payMin, payMax].every(Number.isFinite) || hoursMin >= hoursMax || payMin >= payMax) return;
        navigateTo({ x0: hoursMin, x1: hoursMax, y0: payMin, y1: payMax });
      },
      zoomBy(factor) {
        zoomBy(factor);
      },
      setLabels(mode) {
        if (["auto", "all", "none"].includes(mode)) {
          labelMode = mode;
          if (mode === "none") clearContext();
          previousPositions.clear();
          redraw();
        }
      },
      setRanges(show) {
        showRanges = Boolean(show);
        redraw();
      },
      destroy() {
        finishGestures();
        listeners.abort();
        observer.disconnect();
        if (frame != null) cancelAnimationFrame(frame);
        root.remove();
      },
    };
  };
})();
