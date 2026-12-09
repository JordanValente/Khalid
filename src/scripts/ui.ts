function onScroll() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  header?.classList.toggle("is-stuck", window.scrollY > 12);
}

function boot() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const toggle = document.querySelector<HTMLButtonElement>("[data-nav-toggle]");
  const menu = document.querySelector<HTMLElement>("[data-nav]");

  if (header && header.dataset.bound !== "1") {
    header.dataset.bound = "1";
    const closeMenu = () => {
      header.classList.remove("is-open");
      toggle?.setAttribute("aria-expanded", "false");
    };
    toggle?.addEventListener("click", () => {
      const open = !header.classList.contains("is-open");
      header.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  }

  onScroll();
}

const flag = "__epcUi";
const host = window as Window & { [flag]?: boolean };
if (!host[flag]) {
  host[flag] = true;
  window.addEventListener("scroll", onScroll, { passive: true });
}
boot();
