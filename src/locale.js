(() => {
  "use strict";

  const storageKey = "work-hours-atlas.language";
  const supported = /^(en|zh)(?:[-_]|$)/i;
  const canSetPath = location.protocol === "http:" || location.protocol === "https:";
  const listeners = new Set();
  let preference = readPreference();
  let routeLanguage = readRoute();
  let language;

  function normalizePreference(value) {
    return value === "en" || value === "zh" ? value : "auto";
  }

  function readPreference() {
    try {
      return normalizePreference(localStorage.getItem(storageKey));
    } catch {
      return "auto";
    }
  }

  function readRoute() {
    if (!canSetPath) return null;
    return /^\/(en|zh)(?:\/(?:index\.html)?)?$/.exec(location.pathname)?.[1] ?? null;
  }

  function systemLanguage() {
    for (const locale of navigator.languages || []) {
      const match = supported.exec(locale);
      if (match) return match[1].toLowerCase();
    }
    return "en";
  }

  function publish() {
    language = routeLanguage || (preference === "auto" ? systemLanguage() : preference);
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.title = window.PANORAMA_COPY[language].title;
    window.PANORAMA_SET_PAGE_META?.(language);
    for (const notify of listeners) notify(language);
  }

  function choose(value) {
    if (value !== "auto" && value !== "en" && value !== "zh") return;
    preference = value;
    routeLanguage = canSetPath && value !== "auto" ? value : null;
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // The in-memory preference still works without storage.
    }
    if (canSetPath) {
      const next = routeLanguage ? "/" + routeLanguage + "/" : "/";
      if (location.pathname !== next) {
        try {
          history.replaceState(history.state, "", next + location.search + location.hash);
        } catch {
          // The view can switch even in a context that restricts history changes.
        }
      }
    }
    publish();
  }

  window.PANORAMA_LOCALE = {
    get language() { return language; },
    get choice() { return routeLanguage || preference; },
    choose,
    subscribe(notify) { listeners.add(notify); }
  };

  window.addEventListener("languagechange", () => {
    if (!routeLanguage && preference === "auto") publish();
  });
  window.addEventListener("popstate", () => {
    routeLanguage = readRoute();
    publish();
  });
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      preference = readPreference();
      if (!routeLanguage) publish();
    }
  });

  publish();
})();
