const bar = document.querySelector<HTMLElement>("[data-ticks]");

if (bar) {
  const ticks = Array.from(bar.children) as HTMLElement[];
  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;
  let ticking = false;
  let lastActive = -1;

  // The current tick is longest, and its neighbours taper off
  function update() {
    ticking = false;
    const max = maxScroll();
    const position = max > 0 ? (window.scrollY / max) * (ticks.length - 1) : 0;
    const activeIdx = Math.round(position);

    ticks.forEach((tick, i) => {
      const closeness = Math.max(0, 1 - Math.abs(i - position) / 3);
      tick.style.transform = `scaleX(${0.5 + closeness * 0.5})`;
      if (activeIdx !== lastActive) {
        tick.toggleAttribute("data-active", i === activeIdx);
      }
    });
    lastActive = activeIdx;
  }

  function scheduleUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  // Click or drag to move through the page
  function scrubTo(clientY: number) {
    const { top, height } = bar!.getBoundingClientRect();
    const progress = Math.min(Math.max((clientY - top) / height, 0), 1);
    window.scrollTo({ top: progress * maxScroll(), behavior: "instant" });
  }

  bar.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    bar.setPointerCapture(e.pointerId);
    scrubTo(e.clientY);
  });
  bar.addEventListener("pointermove", (e) => {
    if (bar.hasPointerCapture(e.pointerId)) scrubTo(e.clientY);
  });

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  update();
}