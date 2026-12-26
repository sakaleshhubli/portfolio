import gsap from "gsap";

const header = document.querySelector<HTMLElement>("[data-navbar]");
const navBar = document.querySelector<HTMLElement>("[data-nav-shell]");
const navList = document.querySelector<HTMLUListElement>("[data-nav-list]");
const indicator = document.querySelector<HTMLElement>("[data-nav-indicator]");
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"));
const progressBar = document.querySelector<HTMLElement>("[data-scroll-progress]");
const menuBtn = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
const drawer = document.querySelector<HTMLElement>("[data-mobile-drawer]");
const drawerLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-drawer-link]"));

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const GLYPHS = "•01/+#*";

let activeLink: HTMLAnchorElement | null = null;
const scrambleTimers = new WeakMap<HTMLElement, number>();

function moveIndicator(target: HTMLAnchorElement | null, instant = false) {
  if (!indicator || !navList) return;

  if (!target || target.offsetWidth === 0) {
    gsap.to(indicator, { opacity: 0, duration: instant ? 0 : 0.2, overwrite: "auto" });
    return;
  }

  const vars = {
    x: target.offsetLeft,
    width: target.offsetWidth,
    opacity: 1,
    overwrite: "auto" as const,
  };

  if (instant || reduced) {
    gsap.set(indicator, vars);
  } else {
    gsap.to(indicator, { ...vars, duration: 0.35, ease: "power3.out" });
  }
}

function scramble(el: HTMLElement) {
  if (reduced) return;
  const label = el.dataset.label;
  if (!label) return;

  const textEl = el.querySelector<HTMLElement>("[data-scramble-text]") ?? el;
  const prev = scrambleTimers.get(el);
  if (prev) window.clearInterval(prev);

  let frame = 0;
  const total = label.length * 2;
  const timer = window.setInterval(() => {
    const resolved = Math.floor(frame / 2);
    const frag = document.createDocumentFragment();

    for (let i = 0; i < label.length; i++) {
      if (i < resolved) {
        frag.append(label[i]);
      } else {
        const span = document.createElement("span");
        span.className = "glyph";
        span.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        frag.append(span);
      }
    }

    textEl.replaceChildren(frag);
    frame += 1;
    if (frame > total) {
      window.clearInterval(timer);
      textEl.textContent = label;
    }
  }, 24);

  scrambleTimers.set(el, timer);
}

// Entrance choreography
if (!reduced && navBar) {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.from(navBar, {
    y: -28,
    opacity: 0,
    duration: 0.7,
    clearProps: "transform",
  })
    .from(
      "[data-nav-stagger]",
      {
        y: -10,
        opacity: 0,
        duration: 0.45,
        stagger: 0.045,
        clearProps: "transform",
      },
      "-=0.4"
    );
}

// Hover indicator + dot-matrix scramble
for (const link of links) {
  link.addEventListener("mouseenter", () => {
    moveIndicator(link);
    scramble(link);
  });
  link.addEventListener("focus", () => moveIndicator(link));
}

navList?.addEventListener("mouseleave", () => moveIndicator(activeLink));
navList?.addEventListener("focusout", (e) => {
  if (!navList.contains(e.relatedTarget as Node | null)) {
    moveIndicator(activeLink);
  }
});

function setActiveLink(match: HTMLAnchorElement | null) {
  if (match === activeLink) return;
  activeLink?.removeAttribute("aria-current");
  activeLink = match;
  activeLink?.setAttribute("aria-current", "true");
  moveIndicator(activeLink);
}

const isAtBottom = () =>
  window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

// Track active section while scrolling
const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
if (sections.length > 0 && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (window.scrollY < 40 || isAtBottom()) return;

      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      const id = visible.target.id;
      const match = links.find((l) => l.getAttribute("href") === `#${id}`) ?? null;
      setActiveLink(match);
    },
    { rootMargin: "-35% 0px -45% 0px", threshold: [0, 0.25, 0.5, 0.75] }
  );

  for (const section of sections) observer.observe(section);
}

// Scroll progress hairline + scrolled state (rAF-throttled)
let scrollTicking = false;
function onScroll() {
  scrollTicking = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;

  if (progressBar) {
    progressBar.style.transform = `scaleX(${progress})`;
  }
  header?.classList.toggle("is-scrolled", window.scrollY > 40);

  if (window.scrollY < 40) {
    setActiveLink(null);
  } else if (isAtBottom() && links.length > 0) {
    setActiveLink(links[links.length - 1]);
  }
}

function scheduleScroll() {
  if (scrollTicking) return;
  scrollTicking = true;
  requestAnimationFrame(onScroll);
}

window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", () => moveIndicator(activeLink, true));
document.fonts?.ready.then(() => moveIndicator(activeLink, true));
onScroll();

// Mobile drawer
let drawerOpen = false;
function setDrawer(open: boolean) {
  if (!drawer || !menuBtn) return;
  drawerOpen = open;
  menuBtn.setAttribute("aria-expanded", String(open));
  header?.classList.toggle("menu-open", open);

  if (open) {
    drawer.hidden = false;
    if (!reduced) {
      gsap.fromTo(
        drawer,
        { opacity: 0, y: -12, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "power3.out" }
      );
      gsap.fromTo(
        drawerLinks,
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.25, stagger: 0.035, ease: "power2.out" }
      );
    }
  } else if (!reduced) {
    gsap.to(drawer, {
      opacity: 0,
      y: -8,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => {
        drawer.hidden = true;
      },
    });
  } else {
    drawer.hidden = true;
  }
}

menuBtn?.addEventListener("click", () => setDrawer(!drawerOpen));
for (const link of drawerLinks) {
  link.addEventListener("click", () => setDrawer(false));
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drawerOpen) setDrawer(false);
});

// Close the drawer when the window widens past the mobile layout
matchMedia("(min-width: 981px)").addEventListener("change", (e) => {
  if (e.matches && drawerOpen) setDrawer(false);
});