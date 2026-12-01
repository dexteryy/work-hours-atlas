(() => {
  "use strict";

  // This entry is kept for cached documents that load the old separate files.
  const appOnWeb = location.protocol === "https:" || location.protocol === "http:";
  const oldShell = document.getElementById("sample-count") && document.getElementById("group-menu");
  const legacyCopy = window.PANORAMA_COPY;
  const missingDependency = typeof legacyCopy?.shortTitle !== "string" ||
    typeof legacyCopy?.legendMedianHours !== "string" || !window.PANORAMA_DATA ||
    typeof window.createPanoramaChart !== "function";
  if (appOnWeb && (oldShell || missingDependency)) {
    if (location.pathname !== "/app-bundled-v1" && location.pathname !== "/app-bundled-v1.html") {
      location.replace("/app-bundled-v1.html");
    }
    return;
  }

  const copy = window.PANORAMA_COPY;
  const data = window.PANORAMA_DATA;
  const byId = (id) => document.getElementById(id);
  const page = document.querySelector(".page");
  const compact = window.matchMedia("(max-width: 880px)");
  const shortLandscape = window.matchMedia("(min-width: 720px) and (max-height: 520px) and (orientation: landscape)");
  const usesSheet = () => page.dataset.layout === "sheet";
  page.dataset.layout = compact.matches && !shortLandscape.matches ? "sheet" : "side";

  function translate(key, values = {}) {
    return copy[key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
  }

  document.querySelectorAll("[data-t]").forEach((node) => {
    node.textContent = translate(node.dataset.t);
  });
  document.querySelectorAll("[data-label]").forEach((node) => {
    const label = translate(node.dataset.label);
    node.setAttribute("aria-label", label);
    if (node.matches("button, summary")) node.title = label;
  });
  document.querySelectorAll("[data-placeholder]").forEach((node) => {
    node.placeholder = translate(node.dataset.placeholder);
  });

  if (!data || typeof window.createPanoramaChart !== "function") {
    byId("load-error").hidden = false;
    return;
  }

  const pointsById = new Map(data.points.map((point) => [point.id, point]));
  const groupsById = new Map(data.groups.map((group) => [group.id, group]));
  const state = {
    mode: "explore",
    browserMode: "explore",
    sheetOpen: false,
    selected: null,
    showPointDetail: false,
    pair: [],
    visiblePoints: data.points,
    view: null
  };

  const inspector = byId("inspector");
  const inspectorContent = byId("inspector-content");
  const legendPanel = byId("legend-panel");
  const panelBody = byId("panel-body");
  const feature = byId("feature");
  const search = byId("search");
  const geoFilter = byId("geo-filter");
  const jobFilter = byId("job-filter");
  const resultsPanel = byId("results-panel");
  const results = byId("results");
  const modeButtons = { explore: byId("mode-explore"), compare: byId("mode-compare"), legend: byId("mode-legend") };
  const dockButtons = { explore: byId("dock-explore"), compare: byId("dock-compare"), legend: byId("dock-legend") };
  const modes = Object.keys(modeButtons);
  const modeBar = inspector.querySelector(".mode-bar");
  const sheetClose = byId("sheet-close");
  const layersMenu = byId("layers-menu");
  const layersPanel = layersMenu.querySelector(".popover-body");
  const sourceDialog = byId("sources");
  const fullView = byId("fit");
  const countryView = byId("country-view");
  const countryBounds = { hoursMin: 30, hoursMax: 54, payMin: 0, payMax: 120000 };
  const hoursFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
  const payFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 });
  const kindClass = {
    oecd: "sample",
    country: "sample",
    national: "national",
    domestic: "domestic",
    public: "public",
    job: "job"
  };
  const visualViewport = window.visualViewport;
  let searchViewportWidth = window.innerWidth;
  const scrollByMode = { explore: { list: 0, detail: 0 }, compare: { list: 0, detail: 0 } };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const motionByElement = new Map();

  const chart = window.createPanoramaChart(byId("chart"), {
    onSelect: (id) => selectPoint(id, false),
    onViewChange(view) {
      state.view = view;
      renderStatus();
    }
  });

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#icon-" + name);
    svg.append(use);
    return svg;
  }

  function button(label, action, className, iconName) {
    const node = element("button", className);
    node.type = "button";
    if (iconName) node.append(icon(iconName));
    node.append(document.createTextNode(label));
    node.addEventListener("click", action);
    return node;
  }

  function marker(point) {
    const node = element("i", "marker " + kindClass[point.kind]);
    node.style.color = groupsById.get(point.group).color;
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function pointCategory(point) {
    return [groupsById.get(point.group).label, copy.kind[point.kind]].join(" \u00b7 ");
  }

  function stopMotion(node) {
    const motion = motionByElement.get(node);
    if (!motion) return;
    motionByElement.delete(node);
    motion.cancel();
  }

  function stopPaneMotions() {
    for (const node of motionByElement.keys()) stopMotion(node);
  }

  function playMotion(node, frames, duration) {
    if (!node) return;
    stopMotion(node);
    if (reducedMotion.matches || typeof node.animate !== "function") return;
    const motion = node.animate(frames, { duration, easing: "cubic-bezier(.22,.72,.25,1)" });
    motionByElement.set(node, motion);
    motion.onfinish = () => {
      if (motionByElement.get(node) === motion) motionByElement.delete(node);
    };
  }

  function movePane(node, offset) {
    playMotion(node, [
      { opacity: 0.56, transform: "translateX(" + offset + "px)" },
      { opacity: 1, transform: "translateX(0)" }
    ], 155);
  }

  function highlightCompareSlot(index) {
    playMotion(feature.querySelectorAll(".compare-slot")[index], [
      { opacity: 0.63, transform: "translateY(3px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], 155);
  }

  function rememberScroll() {
    if (state.mode === "legend" || inspector.inert) return;
    const offset = scrollByMode[state.browserMode];
    if (!resultsPanel.hidden) offset.list = results.scrollTop;
    if (!feature.hidden) offset.detail = feature.scrollTop;
  }

  function restoreScroll() {
    const offset = scrollByMode[state.browserMode];
    if (!resultsPanel.hidden) results.scrollTop = offset.list;
    if (!feature.hidden) feature.scrollTop = offset.detail;
  }

  function holdSheetHeight() {
    if (!usesSheet() || !state.sheetOpen || inspector.style.getPropertyValue("--sheet-hold")) return;
    inspector.style.setProperty("--sheet-hold", inspector.offsetHeight + "px");
  }

  function releaseHiddenSheetHeight() {
    if (usesSheet() && !state.sheetOpen && getComputedStyle(inspector).visibility === "hidden") {
      inspector.style.removeProperty("--sheet-hold");
    }
  }

  function setMode(mode, openSheet = false) {
    const previous = state.mode;
    const animateSwitch = previous !== mode && (!usesSheet() || state.sheetOpen);
    if (previous !== mode) holdSheetHeight();
    if (openSheet) releaseHiddenSheetHeight();
    rememberScroll();
    state.mode = mode;
    if (openSheet) state.sheetOpen = true;
    if (mode !== "legend" && state.browserMode !== mode) {
      state.browserMode = mode;
      renderInspector();
      renderSelection();
    }
    renderShell();
    restoreScroll();
    if (animateSwitch) {
      stopPaneMotions();
      const crossesLegend = mode === "legend" || previous === "legend";
      const target = mode === "legend" ? legendPanel : crossesLegend ? inspectorContent : panelBody;
      movePane(target, modes.indexOf(mode) > modes.indexOf(previous) ? 9 : -9);
    }
  }

  function renderShell() {
    const sheetVisible = usesSheet() && state.sheetOpen;
    const showsLegend = state.mode === "legend";
    inspector.dataset.open = String(sheetVisible);
    inspector.dataset.detail = String(state.mode === "explore" && state.showPointDetail);
    inspector.inert = usesSheet() && !sheetVisible;
    inspectorContent.hidden = showsLegend;
    legendPanel.hidden = !showsLegend;
    modeBar.style.setProperty("--mode-index", modes.indexOf(state.mode));
    for (const mode of modes) {
      const active = state.mode === mode;
      modeButtons[mode].setAttribute("aria-pressed", String(active));
      dockButtons[mode].setAttribute("aria-expanded", String(sheetVisible && active));
    }
    byId("dock-detail-indicator").hidden = !state.showPointDetail;
    const count = byId("dock-count");
    count.hidden = state.pair.length === 0;
    count.textContent = state.pair.length + "/2";
  }

  function closeSheet(restoreFocus = false) {
    rememberScroll();
    state.sheetOpen = false;
    if (restoreFocus) {
      dockButtons[state.mode].focus({ preventScroll: true });
    }
    stopPaneMotions();
    renderShell();
  }

  function showSheet(mode) {
    if (state.sheetOpen && state.mode === mode) {
      closeSheet(true);
      return;
    }
    setMode(mode, true);
    if (usesSheet()) sheetClose.focus({ preventScroll: true });
  }

  function renderStatus() {
    const total = state.visiblePoints.length;
    const view = state.view;
    let key = total === data.points.length ? "fullView" : "filteredView";
    if (view && !view.isFull) key = "zoomedView";
    if (view?.isCountryView) key = "countryView";
    fullView.setAttribute("aria-pressed", String(view?.isFull ?? true));
    countryView.setAttribute("aria-pressed", String(Boolean(view?.isCountryView)));
    const values = { n: total, visible: view ? view.visibleCount : total };
    byId("view-status").textContent = translate(key, values);
  }

  function renderSelection() {
    const ids = state.browserMode === "compare" ? state.pair : [state.selected].filter(Boolean);
    chart.setSelection(ids);
  }

  function selectPoint(id, locate) {
    const point = pointsById.get(id);
    if (!point) return;
    const previousMode = state.mode;
    const alreadyDetailed = state.showPointDetail;
    const previousSelection = state.selected;
    let changedSlot = -1;
    if (previousMode === "legend" || locate) holdSheetHeight();
    releaseHiddenSheetHeight();
    rememberScroll();
    if (state.mode === "legend") state.mode = state.browserMode;
    if (state.mode === "compare") {
      if (!state.pair.includes(id)) {
        changedSlot = Math.min(state.pair.length, 1);
        state.pair = state.pair.length === 2 ? [state.pair[0], id] : [...state.pair, id];
      }
    } else {
      state.selected = id;
      state.showPointDetail = true;
    }
    if (locate) {
      chart.focus([id]);
      if (usesSheet()) {
        state.sheetOpen = false;
        dockButtons[state.mode].focus({ preventScroll: true });
      }
    } else if (state.mode === "explore" || state.pair.length === 2) {
      state.sheetOpen = true;
    }
    renderInspector();
    renderShell();
    renderSelection();
    feature.scrollTop = 0;
    scrollByMode[state.browserMode].detail = 0;
    if (!inspector.inert) {
      if (previousMode === "legend") movePane(inspectorContent, -9);
      if (state.mode === "explore" && (!alreadyDetailed || previousSelection !== id)) movePane(panelBody, 10);
      if (changedSlot !== -1) highlightCompareSlot(changedSlot);
    } else {
      stopPaneMotions();
    }
    announce(locate ? "pointLocated" : "pointSelected", { name: point.name });
    if (locate && !usesSheet()) {
      (feature.querySelector(".back-button") || search).focus({ preventScroll: true });
    }
  }

  function announce(key, values) {
    byId("announcer").textContent = translate(key, values);
  }

  function clearFilters() {
    geoFilter.value = "";
    jobFilter.value = "";
    updateFilters();
  }

  function updateFilters() {
    const activeGroups = [geoFilter.value, jobFilter.value].filter(Boolean);
    state.visiblePoints = activeGroups.length
      ? data.points.filter((point) => activeGroups.includes(point.group))
      : data.points;
    chart.setData(state.visiblePoints, data.groups, data.medians);
    renderSelection();
    renderInspector();
    renderStatus();
  }

  function changeFilters() {
    const leavingDetail = state.mode === "explore" && state.showPointDetail;
    if (leavingDetail) holdSheetHeight();
    state.showPointDetail = false;
    updateFilters();
    renderShell();
    results.scrollTop = 0;
    scrollByMode[state.browserMode].list = 0;
    if (leavingDetail && !inspector.inert) movePane(panelBody, -10);
  }

  function focusPoints(ids) {
    if (ids.some((id) => !state.visiblePoints.includes(pointsById.get(id)))) clearFilters();
    chart.focus(ids);
    if (usesSheet()) closeSheet(true);
  }

  function updateLayout() {
    const wasSheet = usesSheet();
    const editing = document.activeElement === search;
    const widthChanged = Math.abs(window.innerWidth - searchViewportWidth) >= 32;
    const keepPortrait = wasSheet && editing && !widthChanged;
    const nextSheet = compact.matches && (!shortLandscape.matches || keepPortrait);
    if (nextSheet === wasSheet) return;
    if (nextSheet && !wasSheet && inspector.contains(document.activeElement)) state.sheetOpen = true;
    stopPaneMotions();
    inspector.style.removeProperty("--sheet-hold");
    page.dataset.layout = nextSheet ? "sheet" : "side";
    renderShell();
    updateVisibleViewport();
  }

  function updateVisibleViewport() {
    if (!visualViewport) return;
    const searchFocused = document.activeElement === search && usesSheet();
    const unzoomed = Math.abs(visualViewport.scale - 1) < 0.01;
    const keyboardOccludesPage = searchFocused && unzoomed && visualViewport.height < window.innerHeight - 50;
    page.dataset.keyboard = String(keyboardOccludesPage || (searchFocused && window.innerHeight < 440));
    if (keyboardOccludesPage) {
      page.style.setProperty("--visual-height", visualViewport.height + "px");
      page.style.setProperty("--visual-top", visualViewport.offsetTop + "px");
    } else {
      page.style.removeProperty("--visual-height");
      page.style.removeProperty("--visual-top");
    }
  }

  const spotlight = [
    "USA", "DEU", "CHN", "JPN", "PUB_CN", "US_L5", "CN_P8", "IND", "GBR", "SGP"
  ];
  const order = new Map(spotlight.map((id, index) => [id, index]));
  const searchable = new Map(data.points.map((point) => {
    const content = [
      point.name,
      point.id,
      pointCategory(point),
      copy.aliases[point.id.toLowerCase()],
      copy.aliases[point.group]
    ].filter(Boolean).join(" ").normalize("NFKC").toLowerCase();
    return [point.id, content];
  }));

  function renderResults() {
    const query = search.value.trim().normalize("NFKC").toLowerCase();
    const terms = query.split(/\s+/).filter(Boolean);
    const matches = state.visiblePoints.filter((point) => {
      return terms.every((term) => searchable.get(point.id).includes(term));
    });
    matches.sort((a, b) => {
      if (query) {
        const rank = (point) => {
          const name = point.name.normalize("NFKC").toLowerCase();
          if (name === query || point.id.toLowerCase() === query) return 0;
          if (name.startsWith(query)) return 1;
          if (name.includes(query)) return 2;
          return 3;
        };
        const difference = rank(a) - rank(b);
        if (difference) return difference;
      }
      return (order.get(a.id) ?? spotlight.length) - (order.get(b.id) ?? spotlight.length);
    });

    results.replaceChildren();
    const list = document.createDocumentFragment();
    for (const point of matches) {
      const row = element("li", "result");
      const select = element("button", "result-button");
      const active = state.browserMode === "compare" ? state.pair.includes(point.id) : state.selected === point.id;
      select.type = "button";
      select.dataset.point = point.id;
      select.setAttribute("aria-pressed", String(active));
      select.addEventListener("click", () => selectPoint(point.id, true));

      const info = element("span", "result-info");
      info.append(
        element("strong", "result-name", point.name),
        element("span", "result-category", pointCategory(point))
      );
      select.append(marker(point), info, icon(active ? "check" : "right"));
      row.append(select);
      list.append(row);
    }
    results.append(list);
    byId("result-count").textContent = translate("matches", { n: matches.length });
    byId("reset-filter").hidden = !geoFilter.value && !jobFilter.value;
    byId("empty-results").hidden = matches.length > 0;
  }

  function renderInspector() {
    const showDetails = state.browserMode === "explore" && state.showPointDetail && state.selected;
    const comparing = state.browserMode === "compare";
    feature.hidden = !comparing && !showDetails;
    feature.dataset.kind = comparing ? "compare" : "detail";
    for (const node of motionByElement.keys()) {
      if (feature.contains(node)) stopMotion(node);
    }
    feature.replaceChildren();
    if (comparing) renderCompare(feature);
    if (showDetails) renderDetail(feature, pointsById.get(state.selected));
    resultsPanel.hidden = Boolean(showDetails);
    renderResults();
  }

  function renderMetric(name, value, unit) {
    const metric = element("div", "metric");
    metric.append(
      element("dt", "metric-label", name),
      element("dd", value.length > 12 ? "metric-value long-number" : "metric-value", value),
      element("dd", "metric-unit", unit)
    );
    return metric;
  }

  function rangeRow(label, low, high, formatter, unit) {
    const row = element("div", "range-row");
    const value = [low, high].map((number) => formatter.format(number)).join(" \u2013 ");
    row.append(element("dt", null, label), element("dd", null, value + " " + unit));
    return row;
  }

  function renderDetail(root, point) {
    const detail = element("div", "point-detail");
    detail.append(button(copy.back, () => {
      holdSheetHeight();
      state.selected = null;
      state.showPointDetail = false;
      renderInspector();
      renderShell();
      renderSelection();
      restoreScroll();
      movePane(panelBody, -10);
      const row = results.querySelector('[data-point="' + CSS.escape(point.id) + '"]');
      const bounds = results.getBoundingClientRect();
      const rowBounds = row?.getBoundingClientRect();
      const visibleRow = rowBounds && rowBounds.top >= bounds.top - 1 && rowBounds.bottom <= bounds.bottom + 1;
      (visibleRow ? row : results).focus({ preventScroll: true });
    }, "text-button back-button", "left"));

    const title = element("div", "detail-title");
    title.append(marker(point), element("h3", null, point.name));
    detail.append(title, element("p", "category", pointCategory(point)));

    const metrics = element("dl", "metrics");
    metrics.append(
      renderMetric(copy.hours, hoursFormat.format(point.hours), copy.hourUnit),
      renderMetric(copy.income, payFormat.format(point.pay), copy.payUnit)
    );
    detail.append(metrics);

    const range = element("dl", "ranges");
    if (Number.isFinite(point.hoursLow) && Number.isFinite(point.hoursHigh)) {
      range.append(rangeRow(copy.hours, point.hoursLow, point.hoursHigh, hoursFormat, copy.hourUnit));
    }
    if (Number.isFinite(point.payLow) && Number.isFinite(point.payHigh)) {
      range.append(rangeRow(copy.income, point.payLow, point.payHigh, payFormat, copy.payUnit));
    }
    if (range.childElementCount) {
      const rangeTitle = element("h4", null, copy.range);
      detail.append(rangeTitle, range, element("p", "range-hint", copy.pointRangeHint));
    }

    const controls = element("div", "feature-actions");
    controls.append(
      button(copy.magnify, () => focusPoints([point.id]), "control", "fit"),
      button(copy.addCompare, () => {
        let changedSlot = -1;
        if (!state.pair.includes(point.id)) {
          changedSlot = Math.min(state.pair.length, 1);
          state.pair = state.pair.length === 2 ? [state.pair[0], point.id] : [...state.pair, point.id];
        }
        setMode("compare");
        if (changedSlot !== -1) highlightCompareSlot(changedSlot);
        (usesSheet() ? sheetClose : modeButtons.compare).focus({ preventScroll: true });
      }, "control primary", "plus")
    );
    detail.append(controls);
    root.append(detail);
  }

  function compareSlot(index) {
    const slot = index === 0 ? "A" : "B";
    const point = pointsById.get(state.pair[index]);
    const row = element("div", "compare-slot" + (point ? " filled" : ""));
    const badge = element("span", "slot-badge", slot);
    if (!point) {
      const empty = button(index === 0 ? copy.addFirst : copy.addSecond, () => search.focus(), "slot-empty");
      empty.prepend(badge);
      row.append(empty);
      return row;
    }
    row.append(badge);
    badge.style.setProperty("--point-color", groupsById.get(point.group).color);
    const pointText = element("div", "slot-point");
    const name = element("strong", null, point.name);
    if (!state.visiblePoints.includes(point)) name.title = copy.outsideFilter;
    const values = [
      hoursFormat.format(point.hours) + " " + copy.hourUnit,
      payFormat.format(point.pay) + " " + copy.payUnit
    ].join(" \u00b7 ");
    pointText.append(name, element("span", null, values));

    const remove = element("button", "icon-button slot-remove");
    const removeLabel = translate("clearSlot", { slot });
    remove.type = "button";
    remove.title = removeLabel;
    remove.setAttribute("aria-label", removeLabel);
    remove.append(icon("close"));
    remove.addEventListener("click", () => {
      state.pair.splice(index, 1);
      renderInspector();
      renderShell();
      renderSelection();
      highlightCompareSlot(index);
      search.focus();
    });
    row.append(pointText, remove);
    return row;
  }

  function signed(value, format) {
    const magnitude = format.format(Math.abs(value));
    if (magnitude === "0") return magnitude;
    return (value > 0 ? "+" : "\u2212") + magnitude;
  }

  function renderCompare(root) {
    const compare = element("div", "compare-panel");
    compare.append(
      element("p", "compare-hint", state.pair.length === 0
        ? copy.compareHint
        : state.pair.length === 1 ? copy.compareNext : copy.compareUpdate),
      compareSlot(0),
      compareSlot(1)
    );

    if (state.pair.length === 2) {
      const [a, b] = state.pair.map((id) => pointsById.get(id));
      const difference = element("div", "difference");
      const top = element("div", "difference-header");
      top.append(element("h3", null, copy.difference));
      top.append(button(copy.swap, () => {
        state.pair.reverse();
        renderInspector();
        renderSelection();
        highlightCompareSlot(0);
        highlightCompareSlot(1);
        feature.querySelector(".swap-button").focus();
      }, "text-button swap-button", "swap"));

      const metrics = element("dl", "metrics");
      metrics.append(
        renderMetric(copy.hours, signed(b.hours - a.hours, hoursFormat), copy.hourUnit),
        renderMetric(copy.income, signed(b.pay - a.pay, payFormat), copy.payUnit)
      );
      difference.append(top, metrics);
      compare.append(difference);
    }

    if (state.pair.length) {
      const actions = element("div", "feature-actions comparison-actions");
      actions.append(
        button(copy.focusSelection, () => focusPoints(state.pair), "control", "fit"),
        button(copy.resetComparison, () => {
          state.pair = [];
          renderInspector();
          renderShell();
          renderSelection();
          highlightCompareSlot(0);
          highlightCompareSlot(1);
          search.focus();
        }, "text-button")
      );
      compare.append(actions);
    }
    root.append(compare);
  }

  function setupGroupList() {
    const groupLegend = byId("group-legend");

    const shapes = element("section", "legend-family");
    shapes.append(element("h3", null, copy.pointKinds));
    const list = element("ul", "legend-symbols");
    for (const [kind, label] of Object.entries(copy.legendKinds)) {
      const item = element("li");
      item.append(element("i", "marker " + kindClass[kind]), element("span", null, label));
      list.append(item);
    }
    shapes.append(list);
    groupLegend.append(shapes);

    const reference = element("section", "legend-family");
    reference.append(element("h3", null, copy.reference));
    const lines = element("ul", "legend-reference-list");
    const references = [
      ["reference-line", translate("legendMedianHours", { value: hoursFormat.format(data.medians.hours) })],
      ["reference-line", translate("legendMedianPay", { value: payFormat.format(data.medians.pay) })],
      ["range-line", copy.range]
    ];
    for (const [markerClass, text] of references) {
      const line = element("li");
      line.append(element("i", markerClass), element("span", null, text));
      lines.append(line);
    }
    reference.append(lines, element("p", "legend-note", copy.legendReferences));
    groupLegend.append(reference);

    const families = [
      { id: "geo", label: copy.geoColors, select: geoFilter },
      { id: "job", label: copy.jobColors, select: jobFilter }
    ];
    for (const family of families) {
      const legend = element("section", "legend-family");
      legend.append(element("h3", null, family.label));
      const groups = element("div", "legend-group-list");
      for (const group of data.groups.filter((item) => item.family === family.id)) {
        const option = element("option", null, group.label);
        option.value = group.id;
        family.select.append(option);
        const groupButton = button(group.label, () => {
          family.select.value = group.id;
          setMode(state.browserMode);
          changeFilters();
          family.select.focus({ preventScroll: true });
        }, "legend-group");
        groupButton.title = translate("filterGroup", { group: group.label });
        const dot = element("i", "marker sample");
        dot.style.color = group.color;
        groupButton.prepend(dot);
        groups.append(groupButton);
      }
      legend.append(groups);
      groupLegend.append(legend);
    }
    const help = element("section", "legend-family");
    help.append(element("h3", null, copy.viewPresets), element("p", "legend-note", copy.legendHelp));
    groupLegend.append(help);
  }

  function setupNotes() {
    byId("reference-note").textContent = translate("referenceNote", {
      hours: hoursFormat.format(data.medians.hours),
      pay: payFormat.format(data.medians.pay)
    });
    for (const note of data.notes) byId("notes").append(element("li", null, note));
    byId("sources-open").addEventListener("click", () => sourceDialog.showModal());
    let backdropPressed = false;
    const onBackdrop = (event) => {
      const rect = sourceDialog.getBoundingClientRect();
      return event.target === sourceDialog && (
        event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom
      );
    };
    sourceDialog.addEventListener("pointerdown", (event) => {
      backdropPressed = onBackdrop(event);
    });
    sourceDialog.addEventListener("click", (event) => {
      if (backdropPressed && onBackdrop(event)) sourceDialog.close();
      backdropPressed = false;
    });
  }

  function closeLayers(restoreFocus) {
    if (restoreFocus) layersMenu.querySelector("summary").focus({ preventScroll: true });
    layersPanel.inert = true;
    layersMenu.open = false;
  }

  setupGroupList();
  setupNotes();
  byId("zoom-out").addEventListener("click", () => chart.zoomBy(1 / 1.3));
  byId("zoom-in").addEventListener("click", () => chart.zoomBy(1.3));
  byId("menu-zoom-out").addEventListener("click", () => chart.zoomBy(1 / 1.3));
  byId("menu-zoom-in").addEventListener("click", () => chart.zoomBy(1.3));
  fullView.addEventListener("click", () => chart.fitAll());
  countryView.addEventListener("click", () => chart.setView(countryBounds));
  byId("labels").addEventListener("change", (event) => chart.setLabels(event.target.value));
  byId("ranges").addEventListener("change", (event) => chart.setRanges(event.target.checked));
  byId("reset-filter").addEventListener("click", clearFilters);
  geoFilter.addEventListener("change", changeFilters);
  jobFilter.addEventListener("change", changeFilters);
  for (const mode of modes) {
    modeButtons[mode].addEventListener("click", () => setMode(mode));
    dockButtons[mode].addEventListener("click", () => showSheet(mode));
  }
  layersPanel.inert = true;
  layersMenu.addEventListener("toggle", () => {
    layersPanel.inert = !layersMenu.open;
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) stopPaneMotions();
  });
  sheetClose.addEventListener("click", () => closeSheet(true));
  compact.addEventListener("change", updateLayout);
  shortLandscape.addEventListener("change", updateLayout);
  window.addEventListener("resize", updateLayout);
  visualViewport?.addEventListener("resize", updateVisibleViewport);
  visualViewport?.addEventListener("scroll", updateVisibleViewport);
  search.addEventListener("focus", () => {
    searchViewportWidth = window.innerWidth;
    updateVisibleViewport();
  });
  search.addEventListener("blur", updateVisibleViewport);
  search.addEventListener("input", () => {
    const leavingDetail = state.mode === "explore" && state.showPointDetail;
    if (leavingDetail) holdSheetHeight();
    if (state.mode === "explore") state.showPointDetail = false;
    renderInspector();
    renderShell();
    results.scrollTop = 0;
    scrollByMode[state.browserMode].list = 0;
    if (leavingDetail) movePane(panelBody, -10);
  });
  search.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Enter") {
      const firstResult = results.querySelector("[data-point]");
      if (firstResult && !resultsPanel.hidden) {
        event.preventDefault();
        selectPoint(firstResult.dataset.point, true);
      }
    } else if (event.key === "ArrowDown") {
      const firstResult = results.querySelector("button");
      if (firstResult && !resultsPanel.hidden) {
        event.preventDefault();
        firstResult.focus();
      }
    }
  });
  results.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const row = event.target.closest(".result");
    if (!row) return;
    event.preventDefault();
    if (event.key === "ArrowDown") row.nextElementSibling?.querySelector("button").focus();
    else (row.previousElementSibling?.querySelector("button") || search).focus();
  });
  document.addEventListener("pointerdown", (event) => {
    if (layersMenu.open && !layersMenu.contains(event.target)) closeLayers(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || sourceDialog.open) return;
    if (layersMenu.open) {
      event.preventDefault();
      closeLayers(layersMenu.contains(document.activeElement));
    } else if (usesSheet() && state.sheetOpen) {
      event.preventDefault();
      closeSheet(true);
    } else if (state.mode === "legend") {
      event.preventDefault();
      setMode(state.browserMode);
      modeButtons[state.browserMode].focus({ preventScroll: true });
    }
  });

  updateFilters();
  chart.setRanges(byId("ranges").checked);
  renderShell();
})();
