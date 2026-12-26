const root = document.querySelector<HTMLElement>("[data-projects]");

if (root) {
  const viewport = root.querySelector<HTMLElement>("[data-viewport]")!;
  const track = root.querySelector<HTMLElement>("[data-track]")!;
  const bar = root.querySelector<HTMLElement>("[data-bar]")!;
  const canPin = matchMedia(
    "(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
  );

  let distance = 0; // how far the cards need to travel sideways

  const progressBar = (value: number) => (bar.style.transform = `scaleX(${value})`);

  function update() {
    if (distance > 0) {
      const progress = Math.min(Math.max(-root!.getBoundingClientRect().top / distance, 0), 1);
      track.style.transform = `translateX(${-progress * distance}px)`;
      progressBar(progress);
    } else {
      const max = viewport.scrollWidth - viewport.clientWidth;
      progressBar(max > 0 ? viewport.scrollLeft / max : 1);
    }
  }

  function measure() {
    root!.classList.toggle("is-pinned", canPin.matches);
    track.style.transform = "";
    root!.style.height = "";
    viewport.scrollLeft = 0;

    distance = canPin.matches ? Math.max(track.scrollWidth - viewport.clientWidth, 0) : 0;
    if (distance > 0) root!.style.height = `${window.innerHeight + distance}px`;
    else root!.classList.remove("is-pinned");
    update();
  }

  // Tabbing to a card that is off screen scrolls the page until it shows
  track.addEventListener("focusin", (e) => {
    if (distance === 0) return;
    viewport.scrollLeft = 0;
    const card = (e.target as Element).closest<HTMLElement>("[data-track] > li");
    if (!card) return;
    const offset = card.offsetLeft - track.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2;
    const top = root!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + Math.min(Math.max(offset, 0), distance) });
  });

  window.addEventListener("scroll", update, { passive: true });
  viewport.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", measure);
  measure();
}