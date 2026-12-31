// Lights up dots of the CSS grid in base.css: around the cursor, along
// travelling signals and in click ripples. Only lit dots are drawn.

const GRID = 24; // must match background-size in base.css
const HALF = GRID / 2;
const GLOW_RADIUS = 160;
const TRAIL = 9; // dots in a signal's tail
const MAX_SIGNALS = 6;
const RIPPLE_SPEED = 520; // px per second
const RIPPLE_LIFE = 1.1; // seconds

interface Signal {
  col: number;
  row: number;
  dx: number;
  dy: number;
  head: number; // dots travelled
  speed: number; // dots per second
  length: number;
}

interface Ripple {
  x: number;
  y: number;
  age: number;
}

const canvas = document.querySelector<HTMLCanvasElement>("[data-backdrop]");
const ctx = canvas?.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas && ctx && !reduced) {
  const signals: Signal[] = [];
  const ripples: Ripple[] = [];
  // glow follows the pointer with a little lag, and fades in and out
  const glow = { x: 0, y: 0, tx: 0, ty: 0, strength: 0, target: 0 };
  let color = "";
  let width = 0;
  let height = 0;
  let last = performance.now();
  let spawnIn = 0.5;

  function readColor() {
    color = getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim();
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas!.clientWidth;
    height = canvas!.clientHeight;
    canvas!.width = width * dpr;
    canvas!.height = height * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function dot(x: number, y: number, radius: number, alpha: number) {
    if (alpha <= 0.02) return;
    ctx!.globalAlpha = Math.min(alpha, 1);
    ctx!.beginPath();
    ctx!.arc(x, y, radius, 0, Math.PI * 2);
    ctx!.fill();
  }

  function spawnSignal() {
    const horizontal = Math.random() < 0.6;
    const forward = Math.random() < 0.5 ? 1 : -1;
    const cols = Math.ceil(width / GRID);
    const rows = Math.ceil(height / GRID);
    signals.push({
      col: horizontal ? (forward > 0 ? 0 : cols) : Math.floor(Math.random() * cols),
      row: horizontal ? Math.floor(Math.random() * rows) : forward > 0 ? 0 : rows,
      dx: horizontal ? forward : 0,
      dy: horizontal ? 0 : forward,
      head: 0,
      speed: 9 + Math.random() * 9,
      length: (horizontal ? cols : rows) + TRAIL,
    });
  }

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    // The CSS dots scroll with the page, so shift to stay on top of them
    const shift = -(window.scrollY % GRID);

    ctx!.clearRect(0, 0, width, height);
    ctx!.fillStyle = color;

    spawnIn -= dt;
    if (spawnIn <= 0 && signals.length < MAX_SIGNALS) {
      spawnSignal();
      spawnIn = 0.4 + Math.random() * 0.9;
    }

    for (let i = signals.length - 1; i >= 0; i--) {
      const s = signals[i];
      s.head += s.speed * dt;
      for (let t = 0; t < TRAIL; t++) {
        const step = Math.floor(s.head) - t;
        if (step < 0) break;
        const fade = 1 - t / TRAIL;
        dot(
          (s.col + s.dx * step) * GRID + HALF,
          (s.row + s.dy * step) * GRID + HALF + shift,
          1 + fade,
          fade * 0.75,
        );
      }
      if (s.head > s.length) signals.splice(i, 1);
    }

    glow.x += (glow.tx - glow.x) * 0.18;
    glow.y += (glow.ty - glow.y) * 0.18;
    glow.strength += (glow.target - glow.strength) * 0.08;

    if (glow.strength > 0.02) {
      const firstX = Math.floor((glow.x - GLOW_RADIUS) / GRID) * GRID + HALF;
      const firstY = Math.floor((glow.y - GLOW_RADIUS - shift) / GRID) * GRID + HALF + shift;
      for (let x = firstX; x <= glow.x + GLOW_RADIUS; x += GRID) {
        for (let y = firstY; y <= glow.y + GLOW_RADIUS; y += GRID) {
          const near = 1 - Math.hypot(x - glow.x, y - glow.y) / GLOW_RADIUS;
          if (near > 0) dot(x, y, 1 + 2 * near * near, near * glow.strength);
        }
      }
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.age += dt;
      if (r.age > RIPPLE_LIFE) {
        ripples.splice(i, 1);
        continue;
      }
      const radius = r.age * RIPPLE_SPEED;
      const fade = 1 - r.age / RIPPLE_LIFE;
      for (let x = HALF; x < width; x += GRID) {
        for (let y = HALF + shift; y < height; y += GRID) {
          const ring = 1 - Math.abs(Math.hypot(x - r.x, y - r.y) - radius) / GRID;
          if (ring > 0) dot(x, y, 1 + 1.5 * ring * fade, ring * fade);
        }
      }
    }

    requestAnimationFrame(frame);
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      // Jump straight there when the glow is invisible, instead of sliding across
      if (glow.strength < 0.02) {
        glow.x = e.clientX;
        glow.y = e.clientY;
      }
      glow.tx = e.clientX;
      glow.ty = e.clientY;
      glow.target = 1;
    },
    { passive: true },
  );
  window.addEventListener("pointerdown", (e) => ripples.push({ x: e.clientX, y: e.clientY, age: 0 }), {
    passive: true,
  });
  window.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") glow.target = 0;
  });
  window.addEventListener("pointercancel", () => (glow.target = 0));
  document.documentElement.addEventListener("pointerleave", () => (glow.target = 0));
  window.addEventListener("resize", resize);
  new MutationObserver(readColor).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  readColor();
  resize();
  requestAnimationFrame(frame);
}