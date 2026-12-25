interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: string;
  baseAlpha: number;
  accent: boolean;
  seed: number;
}

const RAMP = "@#%&WM8B$0OQ*+=:-·";
const GLITCH = "01/+#*.:";

const container = document.querySelector<HTMLElement>("[data-ascii-wrap]");
const canvas = document.querySelector<HTMLCanvasElement>("[data-ascii-canvas]");

if (container && canvas) {
  const ctx = canvas.getContext("2d");
  const src = canvas.dataset.src ?? "/profile-ascii.png";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;

  let particles: Particle[] = [];
  let width = 0;
  let height = 0;
  let cellSize = 7;
  let dpr = 1;
  let rafId = 0;
  let startTime = 0;

  let fgColor = "#f5f5f5";
  let accentColor = "#c92a4f";
  let hoverColor = "#e0315a";

  const pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
  };

  function syncTheme() {
    const isLight = document.documentElement.dataset.theme === "light";
    fgColor = isLight ? "#0a0a0a" : "#f5f5f5";
    accentColor = isLight ? "#800020" : "#c4244a";
    hoverColor = isLight ? "#800020" : "#ff4d79";
  }

  function isEdgeBackground(r: number, g: number, b: number, a: number): boolean {
    if (a < 40) return true;
    return r > 235 && g > 235 && b > 235;
  }

  function buildParticles() {
    if (!img.naturalWidth || !container || !canvas || !ctx) return;

    const rect = container.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.round(rect.width);
    height = Math.round(rect.height);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Pick grid resolution to keep portrait crisp and fast
    const targetCols = Math.max(58, Math.min(92, Math.round(width / 6.2)));
    const imgAspect = img.naturalHeight / img.naturalWidth;
    const cols = targetCols;
    const charAspect = 1.18;
    const drawW = width * 0.94;
    const drawH = Math.min(height * 0.96, drawW * imgAspect);
    const finalW = drawH / imgAspect;
    const offsetX = (width - finalW) / 2;
    const offsetY = (height - drawH) / 2;

    const cellW = finalW / cols;
    const cellH = cellW * charAspect;
    const rows = Math.floor(drawH / cellH);
    cellSize = Math.max(6, cellW * 1.18);

    // Sample image on an offscreen canvas
    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const octx = off.getContext("2d", { willReadFrequently: true });
    if (!octx) return;
    octx.drawImage(img, 0, 0, cols, rows);
    const { data } = octx.getImageData(0, 0, cols, rows);

    // Flood-fill outer transparent/white background from edges so teeth stay filled
    const bgMask = new Uint8Array(cols * rows);
    const queue: number[] = [];

    const pushIfBg = (x: number, y: number) => {
      const idx = y * cols + x;
      if (bgMask[idx]) return;
      const p = idx * 4;
      if (isEdgeBackground(data[p], data[p + 1], data[p + 2], data[p + 3])) {
        bgMask[idx] = 1;
        queue.push(idx);
      }
    };

    for (let x = 0; x < cols; x++) {
      pushIfBg(x, 0);
      pushIfBg(x, rows - 1);
    }
    for (let y = 0; y < rows; y++) {
      pushIfBg(0, y);
      pushIfBg(cols - 1, y);
    }

    for (let q = 0; q < queue.length; q++) {
      const idx = queue[q];
      const x = idx % cols;
      const y = (idx - x) / cols;
      if (x > 0) pushIfBg(x - 1, y);
      if (x < cols - 1) pushIfBg(x + 1, y);
      if (y > 0) pushIfBg(x, y - 1);
      if (y < rows - 1) pushIfBg(x, y + 1);
    }

    particles = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        if (bgMask[idx]) continue;

        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        const a = data[p + 3];
        if (a < 40) continue;

        // Perceived luminance 0 (dark) -> 1 (bright)
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        // Ink density: dark hair/shades/lines get dense characters
        const density = Math.pow(1 - lum, 0.85);
        const charIdx = Math.min(
          RAMP.length - 1,
          Math.max(0, Math.round((1 - density) * (RAMP.length - 1)))
        );

        // Detect warm orange shawl pixels and map them to burgundy
        const isShawl = r > 165 && g > 65 && r - b > 85 && r > g * 1.25;

        const ox = offsetX + (x + 0.5) * cellW;
        const oy = offsetY + (y + 0.5) * cellH;
        const scatter = reduced ? 0 : 48;
        const angle = Math.random() * Math.PI * 2;
        const dist = scatter * (0.25 + Math.random() * 0.75);

        particles.push({
          ox,
          oy,
          x: ox + Math.cos(angle) * dist,
          y: oy + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
          char: RAMP[charIdx],
          baseAlpha: isShawl ? 0.72 + density * 0.28 : 0.32 + density * 0.68,
          accent: isShawl,
          seed: Math.random() * 100,
        });
      }
    }

    startTime = performance.now();
  }

  function render(now: number) {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    ctx.font = `600 ${cellSize.toFixed(1)}px "SF Mono", ui-monospace, Menlo, Monaco, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const radius = Math.min(width, height) * 0.23;
    const radiusSq = radius * radius;
    const elapsed = (now - startTime) * 0.001;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (!reduced) {
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / radius;
            const force = falloff * falloff;

            // Soft radial push + cursor momentum swirl
            const nx = dx / dist;
            const ny = dy / dist;
            p.vx += nx * force * 4.2 + pointer.vx * force * 0.16;
            p.vy += ny * force * 4.2 + pointer.vy * force * 0.16;
          }
        }

        // Smooth damped spring back to home position
        const hx = p.ox - p.x;
        const hy = p.oy - p.y;
        p.vx = (p.vx + hx * 0.075) * 0.8;
        p.vy = (p.vy + hy * 0.075) * 0.8;
        p.x += p.vx;
        p.y += p.vy;
      } else {
        p.x = p.ox;
        p.y = p.oy;
      }

      const disp = Math.hypot(p.x - p.ox, p.y - p.oy);
      const energy = Math.min(disp / 22, 1);

      // Gentle alive shimmer on hover
      let glyph = p.char;
      if (!reduced && energy > 0.35 && Math.sin(elapsed * 22 + p.seed) > 0.72) {
        glyph = GLITCH[Math.floor((elapsed * 10 + p.seed) % GLITCH.length)];
      }

      ctx.globalAlpha = Math.min(1, p.baseAlpha + energy * 0.35);
      ctx.fillStyle = energy > 0.28 ? hoverColor : p.accent ? accentColor : fgColor;
      ctx.fillText(glyph, p.x, p.y);
    }

    ctx.globalAlpha = 1;
    // Decay pointer momentum so particles settle smoothly when mouse stops
    pointer.vx *= 0.86;
    pointer.vy *= 0.86;

    rafId = requestAnimationFrame(render);
  }

  function updatePointer(clientX: number, clientY: number) {
    const rect = canvas!.getBoundingClientRect();
    const nx = clientX - rect.left;
    const ny = clientY - rect.top;
    if (pointer.active) {
      pointer.vx = Math.max(-40, Math.min(40, nx - pointer.x));
      pointer.vy = Math.max(-40, Math.min(40, ny - pointer.y));
    }
    pointer.x = nx;
    pointer.y = ny;
    pointer.active = true;
  }

  canvas.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("pointerdown", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
  });

  // React to light/dark theme toggle
  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  // Rebuild on resize
  let resizeTimer = 0;
  const resizeObserver = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(buildParticles, 120);
  });

  syncTheme();
  img.addEventListener("load", () => {
    buildParticles();
    resizeObserver.observe(container);
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(render);
  });

  if (img.complete && img.naturalWidth > 0) {
    buildParticles();
    resizeObserver.observe(container);
    rafId = requestAnimationFrame(render);
  }
}