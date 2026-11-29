(() => {
  const topbar = document.getElementById("topbar");
  const dock = document.getElementById("dock");
  const logo = document.getElementById("dockLogo");
  const menuButton = document.getElementById("mOpen");
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  const dockRows = Array.from(dock.querySelectorAll(".dock-link"));
  const dockLinks = dockRows.filter(link => link.getAttribute("href").startsWith("#"));
  const sections = dockLinks.map(link => document.querySelector(link.hash));
  const darkBrandSurfaces = Array.from(document.querySelectorAll("[data-dark-brand]"));
  const hero = document.querySelector("[data-scroll-hero]");
  let detached = false;
  let manualOpen = false;
  let keyboardOpen = false;
  let pointerInside = false;
  let leaveTimer;
  let framePending = false;

  function syncNavigation() {
    framePending = false;
    detached = scrollY > (detached ? 4 : 16);
    const open = manualOpen || keyboardOpen || pointerInside;
    const visible = detached || open;
    const focusWasInDock = dock.contains(document.activeElement);
    const focusWasInHeader = topbar.contains(document.activeElement);

    document.body.classList.toggle("scrolled", detached);
    topbar.inert = detached || manualOpen;
    dock.inert = !visible;
    dock.classList.toggle("visible", visible);
    dock.classList.toggle("open", open);
    const darkBands = darkBrandSurfaces.map(surface => surface.getBoundingClientRect());
    const onDarkAt = y => darkBands.some(({top, bottom}) => top <= y && bottom > y);
    document.body.classList.toggle("brand-on-dark", onDarkAt(logo.offsetHeight / 2));
    if (visible) {
      [menuButton, ...dockRows].forEach(item => {
        const {top, height} = item.getBoundingClientRect();
        item.classList.toggle("on-dark", onDarkAt(top + height / 2));
      });
    }
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar secciones" : "Abrir secciones");
    if (hero) {
      const heroTravel = Math.max(1, hero.offsetHeight - 20);
      hero.style.setProperty("--hero-exit", String(Math.min(1, Math.max(0, (scrollY - 20) / heroTravel))));
    }

    if ((topbar.inert && focusWasInHeader) || (!visible && focusWasInDock)) {
      const target = menuButton.getClientRects().length ? menuButton : logo;
      target.focus({preventScroll: true});
    }

    let active = 0;
    const readingLine = innerHeight * .38;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= readingLine) active = index;
    });
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = sections.length - 1;
    dockLinks.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleNavigation() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(syncNavigation);
  }

  function closeMenu() {
    clearTimeout(leaveTimer);
    manualOpen = keyboardOpen = pointerInside = false;
    syncNavigation();
  }

  logo.addEventListener("click", closeMenu);
  menuButton.addEventListener("click", () => {
    if (dock.classList.contains("open")) closeMenu();
    else {
      manualOpen = true;
      syncNavigation();
    }
  });

  function withinMenu(target) {
    return target instanceof Node && (dock.contains(target) || logo.contains(target) || menuButton.contains(target));
  }

  function onPointerEnter(event) {
    if (event.pointerType !== "mouse" || !hover.matches) return;
    clearTimeout(leaveTimer);
    pointerInside = true;
    syncNavigation();
  }

  function onPointerLeave(event) {
    if (!pointerInside || withinMenu(event.relatedTarget)) return;
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      pointerInside = false;
      syncNavigation();
    }, 310);
  }

  [logo, dock].forEach(element => {
    element.addEventListener("pointerenter", onPointerEnter);
    element.addEventListener("pointerleave", onPointerLeave);
  });
  menuButton.addEventListener("pointerenter", () => {
    if (pointerInside) clearTimeout(leaveTimer);
  });
  menuButton.addEventListener("pointerleave", onPointerLeave);
  dock.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) {
      keyboardOpen = true;
      syncNavigation();
    }
  });
  dock.addEventListener("focusout", event => {
    if (dock.contains(event.relatedTarget)) return;
    keyboardOpen = false;
    scheduleNavigation();
  });

  dockLinks.forEach((link, index) => link.addEventListener("click", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const section = sections[index];
    section.tabIndex = -1;
    section.focus({preventScroll: true});
    closeMenu();
  }));
  document.addEventListener("pointerdown", event => {
    if (dock.classList.contains("open") && !withinMenu(event.target)) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !dock.classList.contains("open")) return;
    const focusWasInDock = dock.contains(document.activeElement);
    closeMenu();
    if (focusWasInDock) {
      const target = menuButton.getClientRects().length ? menuButton : logo;
      target.focus({preventScroll: true});
    }
  });
  addEventListener("scroll", scheduleNavigation, {passive: true});
  addEventListener("resize", scheduleNavigation);
  syncNavigation();
})();
