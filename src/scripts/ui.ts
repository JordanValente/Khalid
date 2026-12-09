function reduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function onScroll() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const progress = document.querySelector<HTMLElement>("[data-progress]");
  const y = window.scrollY;
  header?.classList.toggle("is-stuck", y > 12);
  if (progress && !reduced()) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
}

function bootMotion() {
  document.documentElement.classList.add("js");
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

  if (reduced()) return;

  const reveals = document.querySelectorAll<HTMLElement>("[data-reveal]");
  if (reveals.length && "IntersectionObserver" in window) {
    const seen = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          seen.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
    );
    reveals.forEach((node) => seen.observe(node));
  } else {
    reveals.forEach((node) => node.classList.add("is-in"));
  }

  if (!window.matchMedia("(pointer: fine)").matches) return;
  document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
    card.addEventListener("pointerenter", () => card.classList.add("is-tilting"));
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-tilting");
      card.style.transform = "";
    });
  });
}

const flag = "__khalidUi";
const host = window as Window & { [flag]?: boolean };
if (!host[flag]) {
  host[flag] = true;
  document.addEventListener("astro:page-load", bootMotion);
  window.addEventListener("scroll", onScroll, { passive: true });
}
bootMotion();
