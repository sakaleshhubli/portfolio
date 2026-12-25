import type { ShapeName } from "../../data/projects";
import { createParticles } from "./particles";

const root = document.querySelector<HTMLElement>("[data-projects]");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const tooShort = window.innerHeight < 600; // e.g. a phone held sideways

// Otherwise the plain, stacked layout from the CSS stays as it is
if (root && !reduced && !tooShort) {
  const track = root.querySelector<HTMLElement>("[data-track]")!;
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-project]"));
  const canvas = root.querySelector<HTMLCanvasElement>("[data-particles]")!;
  const counter = root.querySelector<HTMLElement>("[data-count]")!;
  const bar = root.querySelector<HTMLElement>("[data-bar]")!;

  root.classList.add("is-scrolling");
  const particles = createParticles(canvas, items.map((item) => item.dataset.shape as ShapeName));
  let active = -1;

  const scrollable = () => root.offsetHeight - window.innerHeight;

  function update() {
    const progress = Math.min(Math.max(-root!.getBoundingClientRect().top / scrollable(), 0), 1);
    const position = progress * (items.length - 1);
    const step = items[1].offsetLeft - items[0].offsetLeft;
    track.style.transform = `translateX(${-position * step}px)`;
    bar.style.transform = `scaleX(${progress})`;

    const next = Math.round(position);
    if (next === active) return;
    items[active]?.removeAttribute("data-active");
    active = next;
    items[active].setAttribute("data-active", "");
    counter.textContent = String(active + 1).padStart(2, "0");
    particles.show(active);
  }

  function goTo(index: number) {
    const top = root!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (index / (items.length - 1)) * scrollable(), behavior: "smooth" });
  }

  // Clicking or tabbing to a side card brings it to the middle
  items.forEach((item, i) => {
    item.addEventListener("click", () => i !== active && goTo(i));
    item.addEventListener("focusin", () => i !== active && goTo(i));
  });

  root.addEventListener("pointermove", (e) => particles.tiltTo((e.clientX / window.innerWidth - 0.5) * 0.9));
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", () => {
    particles.resize();
    update();
  });
  new MutationObserver(particles.readColors).observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? particles.start() : particles.stop())).observe(root);

  update();
}