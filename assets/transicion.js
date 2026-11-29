(() => {
  const root = document.documentElement;
  const currentPage = new URL(location.href);
  const siteRoot = new URL("../", document.currentScript.src);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const started = performance.now();
  let recoveryTimer;
  let departureTimer;

  function clearTransition() {
    clearTimeout(recoveryTimer);
    clearTimeout(departureTimer);
    delete root.dataset.pageTransition;
  }

  root.dataset.pageTransition = "entering";
  recoveryTimer = setTimeout(clearTransition, 1600);
  addEventListener("load", () => {
    if (root.dataset.pageTransition !== "entering") return;
    const minimum = reduceMotion.matches ? 0 : 160;
    setTimeout(() => {
      if (root.dataset.pageTransition === "entering") clearTransition();
    }, Math.max(0, minimum - (performance.now() - started)));
  }, {once: true});

  addEventListener("pageshow", event => {
    if (event.persisted) clearTransition();
  });

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link || link.hasAttribute("download") || (link.target && link.target.toLowerCase() !== "_self")) return;

    const destination = new URL(link.href, currentPage);
    if (destination.protocol !== currentPage.protocol || !destination.href.startsWith(siteRoot.href)) return;
    if (destination.pathname === currentPage.pathname) return;
    if (/\.[^/]+$/.test(destination.pathname) && !/\.html?$/i.test(destination.pathname)) return;

    event.preventDefault();
    if (root.dataset.pageTransition === "leaving") return;
    clearTransition();
    root.dataset.pageTransition = "leaving";
    departureTimer = setTimeout(() => location.assign(destination.href), reduceMotion.matches ? 60 : 220);
    recoveryTimer = setTimeout(clearTransition, 8000);
  });
})();
