const root = document.querySelector<HTMLElement>("[data-projects]");

if (root) {
  const viewport = root.querySelector<HTMLElement>("[data-viewport]")!;
  const bar = root.querySelector<HTMLElement>("[data-bar]")!;
  const nav = root.querySelector<HTMLElement>("[data-nav]")!;
  const prev = root.querySelector<HTMLButtonElement>("[data-prev]")!;
  const next = root.querySelector<HTMLButtonElement>("[data-next]")!;
  let ticking = false;

  function update() {
    ticking = false;
    const max = viewport.scrollWidth - viewport.clientWidth;
    bar.style.transform = `scaleX(${max > 0 ? viewport.scrollLeft / max : 1})`;
    // Arrows only show when there is something off screen
    nav.hidden = max <= 1;
    prev.disabled = viewport.scrollLeft <= 1;
    next.disabled = viewport.scrollLeft >= max - 1;
  }

  function scheduleUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  // Move by exactly one card
  function step(direction: 1 | -1) {
    const card = viewport.querySelector<HTMLElement>("[data-track] > li");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(card.parentElement!).columnGap) || 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewport.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduced ? "auto" : "smooth",
    });
  }

  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  viewport.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  update();
}