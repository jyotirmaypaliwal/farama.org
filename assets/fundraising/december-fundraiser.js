(() => {
  const now = new Date();
  if (now.getUTCMonth() !== 11) return;

  const docsPage = document.querySelector(".page");
  const docsHeader = document.querySelector(".farama-header");
  const siteNavigation = document.getElementById("nav");
  if (!docsPage && !siteNavigation) return;

  document.getElementById("farama-donate-banner")?.remove();

  const dismissalKey = `farama-fundraiser-${now.getUTCFullYear()}-dismissed`;
  try {
    if (localStorage.getItem(dismissalKey)) return;
  } catch {
    // Storage may be disabled. Dismissal still works on the current page.
  }

  if (document.getElementById("farama-december-fundraiser")) return;

  const banner = document.createElement("aside");
  banner.id = "farama-december-fundraiser";
  banner.setAttribute("aria-labelledby", "farama-fundraiser-heading");
  banner.hidden = true;
  banner.innerHTML = `
    <div class="farama-fundraiser__inner">
      <div class="farama-fundraiser__copy">
        <p class="farama-fundraiser__label">Farama’s annual December fundraiser</p>
        <h2 id="farama-fundraiser-heading">Help keep Farama’s tools free and open</h2>
        <p>If Gymnasium, PettingZoo, or another Farama library has helped you learn, teach, or build, please consider giving this December. Your donation supports the developers who maintain these tools.</p>
      </div>
      <a class="farama-fundraiser__donate" href="https://farama.org/donations">Donate to Farama</a>
      <button class="farama-fundraiser__close" type="button" aria-label="Dismiss fundraising banner">×</button>
    </div>
  `;

  let restoreHeader = () => {};
  const close = banner.querySelector("button");
  close.addEventListener("click", () => {
    try {
      localStorage.setItem(dismissalKey, "true");
    } catch {
      // The banner can still be dismissed when storage is unavailable.
    }
    const restoreFocus = document.activeElement === close;
    restoreHeader();
    banner.remove();
    if (restoreFocus) {
      document.querySelector(".farama-header a, #nav a")?.focus();
    }
  });

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = new URL("december-fundraiser.css", document.currentScript.src).href;
  stylesheet.onload = () => {
    banner.hidden = false;
    if (!siteNavigation && docsHeader) offsetDocsHeader();
  };
  document.head.append(stylesheet);

  if (siteNavigation) {
    siteNavigation.before(banner);
  } else {
    banner.classList.add("farama-fundraiser--docs");
    (docsHeader || docsPage).before(banner);
  }
  function offsetDocsHeader() {
    const previousTop = docsHeader.style.getPropertyValue("top");
    const previousPriority = docsHeader.style.getPropertyPriority("top");
    let frame = null;

    function update() {
      frame = null;
      // Mobile headers are fixed to the viewport; desktop headers scroll with
      // the page. Keep both below the notice without leaving a gap on scroll.
      const offset = getComputedStyle(docsHeader).position === "fixed"
        ? Math.max(0, banner.getBoundingClientRect().bottom)
        : banner.offsetHeight;
      docsHeader.style.setProperty("top", `${offset}px`);
    }

    function scheduleUpdate() {
      if (frame === null) frame = requestAnimationFrame(update);
    }

    const observer = typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(scheduleUpdate);
    observer?.observe(banner);
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    update();

    restoreHeader = () => {
      observer?.disconnect();
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("scroll", scheduleUpdate);
      if (frame !== null) cancelAnimationFrame(frame);
      if (previousTop) {
        docsHeader.style.setProperty("top", previousTop, previousPriority);
      } else {
        docsHeader.style.removeProperty("top");
      }
    };
  }
})();
