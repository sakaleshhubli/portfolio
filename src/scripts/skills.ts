import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const grid = document.querySelector<HTMLElement>("[data-skill-grid]");
const highlight = document.querySelector<HTMLElement>("[data-skill-highlight]");
const cells = gsap.utils.toArray<HTMLElement>("[data-skill-cell]");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let active: HTMLElement | null = null;

// One block that slides to whichever cell is active
function activate(cell: HTMLElement) {
  if (!highlight || cell === active) return;
  const instant = reduced || !active;
  active?.removeAttribute("data-active");
  active = cell;
  cell.setAttribute("data-active", "");

  const box = { x: cell.offsetLeft, y: cell.offsetTop, width: cell.offsetWidth, height: cell.offsetHeight };
  if (instant) gsap.set(highlight, box);
  gsap.to(highlight, { ...box, opacity: 1, duration: reduced ? 0 : 0.4, ease: "power3.out", overwrite: true });

  if (!reduced) {
    gsap.fromTo(
      cell.querySelector("[data-skill-icon]"),
      { scale: 0.7, rotate: -12 },
      { scale: 1, rotate: 0, duration: 0.5, ease: "back.out(3)", overwrite: true },
    );
  }
}

function clear() {
  if (!highlight) return;
  active?.removeAttribute("data-active");
  active = null;
  gsap.to(highlight, { opacity: 0, duration: reduced ? 0 : 0.25, overwrite: true });
}

for (const cell of cells) {
  cell.addEventListener("pointerenter", () => activate(cell));
  cell.addEventListener("focus", () => activate(cell));
}
grid?.addEventListener("pointerleave", clear);
grid?.addEventListener("focusout", (e) => {
  if (!grid.contains(e.relatedTarget as Node | null)) clear();
});
window.addEventListener("resize", clear);

// Cells fade in as the grid scrolls into view
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from("[data-skill-cell] > *", {
    y: 16,
    opacity: 0,
    duration: 0.45,
    stagger: 0.012,
    ease: "power2.out",
    scrollTrigger: { trigger: grid, start: "top 80%", once: true },
  });
});