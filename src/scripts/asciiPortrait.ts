interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lum: number;
  isShawl: boolean;
  touchesBg: boolean;
  fade: number;
  charIdx: number;
  bucket: number;
  seed: number;
}

const RAMP = " .:-=+*#%@";
const GLITCH_INDICES = [1, 2, 3, 4, 5, 6]; // . : - = + *
const ALPHAS = [0.18, 0.32, 0.48, 0.66, 0.84, 1.0];
const LEVELS = ALPHAS.length;
const HOVER_BUCKET = LEVELS * 2; // 0..5 = fg, 6..11 = burgundy shawl, 12 = hover

const container = document.querySelector<HTMLElement>("[data-ascii-wrap]");
const canvas = document.querySelector<HTMLCanvasElement>("[data-ascii-canvas]");

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

if (container && canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  const src = canvas.dataset.src ?? "/profile-ascii.png";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const img = new Image();
  const atlas = document.createElement("canvas");
  const actx = atlas.getContext("2d");

  let particles: Particle[] = [];
  let width = 0;
  let height = 0;
  let fontSize = 6;
  let dpr = 1;
  let slotW = 8;
  let slotH = 8;
  let halfSlotW = 4;
  let halfSlotH = 4;
  let rafId = 0;
  let isRunning = false;
  let isVisible = true;
  let startTime = 0;
  let isLight = false;

  let fgColor = "#f5f5f5";
  let accentColor = "#c42e52";
  let hoverColor = "#ff4d79";

  const pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    vy: 0,
    active: false,
  };

  // Head turn: eases from x/y toward tx/ty, each in the range -1..1
  const look = { x: 0, y: 0, tx: 0, ty: 0 };

  function alphaLevel(value: number): number {
    const clamped = Math.max(0, Math.min(1, value));
    return Math.min(LEVELS - 1, Math.floor(clamped * LEVELS));
  }

  function buildAtlas() {
    if (!actx || fontSize <= 0) return;

    const pxFont = Math.max(6, Math.round(fontSize * (isLight ? 1.08 : 1) * dpr));
    slotW = Math.ceil(pxFont * 1.12);
    slotH = Math.ceil(pxFont * 1.18);
    halfSlotW = slotW * 0.5;
    halfSlotH = slotH * 0.5;

    atlas.width = RAMP.length * slotW;
    atlas.height = (LEVELS * 2 + 1) * slotH;

    actx.clearRect(0, 0, atlas.width, atlas.height);
    actx.font = `700 ${pxFont}px "SF Mono", ui-monospace, Menlo, Monaco, monospace`;
    actx.textAlign = "center";
    actx.textBaseline = "middle";

    const drawRow = (row: number, color: string, alpha: number) => {
      actx.fillStyle = color;
      actx.globalAlpha = alpha;
      const cy = row * slotH + slotH * 0.5;
      for (let c = 1; c < RAMP.length; c++) {
        actx.fillText(RAMP[c], c * slotW + slotW * 0.5, cy);
      }
    };

    for (let i = 0; i < LEVELS; i++) drawRow(i, fgColor, ALPHAS[i]);
    for (let i = 0; i < LEVELS; i++) drawRow(LEVELS + i, accentColor, ALPHAS[i]);
    drawRow(HOVER_BUCKET, hoverColor, 1);

    actx.globalAlpha = 1;
  }

    function applyThemeToParticle(p: Particle) {
    let d: number;
    let alphaVal: number;
    const lum = p.touchesBg
      ? isLight
        ? Math.max(p.lum, 0.25)
        : Math.min(p.lum, 0.52)
      : p.lum;

    if (isLight) {
      if (p.isShawl) {
        // Bold oxblood burgundy while preserving draped fold lines
        d = Math.max(0.65, Math.min(1, 0.65 + (1 - lum) * 0.4));
        alphaVal = Math.max(0.85, Math.min(1, 0.85 + d * 0.15));
      } else {
        // Richer skin, rims, nose, and beard while keeping teeth open
        d = Math.pow(1 - lum, 0.52);
        alphaVal = Math.max(0.55, Math.min(1, 0.55 + d * 0.45));
      }
    } else {
      d = Math.max(0.15, Math.pow(lum, 0.8));
      alphaVal = Math.max(0.18, Math.min(1, 0.1 + d * 0.9));
    }

    // Soft outer contour + bottom fade
    if (p.touchesBg) alphaVal *= isLight ? 0.75 : 0.65;
    alphaVal *= p.fade;

    if (alphaVal < 0.08) {
      p.charIdx = 0;
      p.bucket = 0;
      return;
    }

    p.charIdx = Math.round(Math.max(0, Math.min(1, d)) * (RAMP.length - 1));
    p.bucket = (p.isShawl ? LEVELS : 0) + alphaLevel(alphaVal);
  }

  function startLoop() {
    if (isRunning || !isVisible || particles.length === 0 || atlas.width === 0) return;
    isRunning = true;
    rafId = requestAnimationFrame(render);
  }

  function drawFrame(now: number): boolean {
    if (!ctx || atlas.width === 0) return false;

    ctx.clearRect(0, 0, canvas!.width, canvas!.height);

    const radius = Math.min(width, height) * 0.2;
    const radiusSq = radius * radius;
    const elapsed = (now - startTime) * 0.001;
    const hasPointer = !reduced && pointer.active;
    let anyActive = hasPointer || Math.abs(pointer.vx) > 0.1 || Math.abs(pointer.vy) > 0.1;

    look.x += (look.tx - look.x) * 0.06;
    look.y += (look.ty - look.y) * 0.06;
    if (Math.abs(look.tx - look.x) + Math.abs(look.ty - look.y) > 0.005) anyActive = true;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let energy = 0;

      if (!reduced) {
        if (hasPointer) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq && distSq > 0.001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / radius;
            const force = falloff * falloff;
            const inv = 1 / dist;
            p.vx += dx * inv * force * 2.8 + pointer.vx * force * 0.14;
            p.vy += dy * inv * force * 2.8 + pointer.vy * force * 0.14;
          }
        }

        const hx = p.ox - p.x;
        const hy = p.oy - p.y;
        const moved =
          Math.abs(hx) > 0.05 ||
          Math.abs(hy) > 0.05 ||
          Math.abs(p.vx) > 0.02 ||
          Math.abs(p.vy) > 0.02;

        if (moved) {
          anyActive = true;
          p.vx = Math.max(-16, Math.min(16, (p.vx + hx * 0.085) * 0.8));
          p.vy = Math.max(-16, Math.min(16, (p.vy + hy * 0.085) * 0.8));
          p.x += p.vx;
          p.y += p.vy;
          const dSq = (p.x - p.ox) * (p.x - p.ox) + (p.y - p.oy) * (p.y - p.oy);
          if (dSq > 0.8) energy = Math.min(Math.sqrt(dSq) / 18, 1);
        } else {
          p.x = p.ox;
          p.y = p.oy;
          p.vx = 0;
          p.vy = 0;
        }
      }

      let charIdx = p.charIdx;
      if (charIdx === 0) continue;

      if (!reduced && energy > 0.35 && Math.sin(elapsed * 20 + p.seed) > 0.72) {
        charIdx = GLITCH_INDICES[Math.floor((elapsed * 10 + p.seed) % GLITCH_INDICES.length)];
      }

      const bucket = energy > 0.28 ? HOVER_BUCKET : p.bucket;
      // Shoulders stay still; the middle of the face travels furthest, like a turn
      const head = 1 - smoothstep(height * 0.5, height * 0.72, p.oy);
      const fx = (p.ox - width * 0.5) / (width * 0.22);
      const fy = (p.oy - height * 0.32) / (height * 0.26);
      const depth = head * (0.6 + 0.7 * Math.max(0, 1 - fx * fx - fy * fy));
      const drawX = Math.round((p.x + look.x * depth * width * 0.017) * dpr - halfSlotW);
      const drawY = Math.round((p.y + look.y * depth * height * 0.011) * dpr - halfSlotH);

      ctx.drawImage(
        atlas,
        charIdx * slotW,
        bucket * slotH,
        slotW,
        slotH,
        drawX,
        drawY,
        slotW,
        slotH
      );
    }

    pointer.vx *= 0.86;
    pointer.vy *= 0.86;

    return anyActive;
  }

  function render(now: number) {
    const anyActive = drawFrame(now);
    if (!reduced && isVisible && anyActive) {
      rafId = requestAnimationFrame(render);
    } else {
      isRunning = false;
    }
  }

  function syncTheme() {
    isLight = document.documentElement.dataset.theme === "light";
    fgColor = isLight ? "#000000" : "#f5f5f5";
    accentColor = isLight ? "#5f0018" : "#c42e52";
    hoverColor = isLight ? "#800020" : "#ff4d79";
    buildAtlas();
    for (let i = 0; i < particles.length; i++) {
      applyThemeToParticle(particles[i]);
    }
    if (particles.length > 0 && !isRunning) {
      drawFrame(performance.now());
    }
  }

  function isEdgeBackground(r: number, g: number, b: number, a: number): boolean {
    if (a < 50) return true;
    return r > 230 && g > 230 && b > 230;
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
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const imgAspect = img.naturalHeight / img.naturalWidth;
    const cols =
      dpr >= 2
        ? Math.max(118, Math.min(138, Math.round(width / 3.8)))
        : Math.max(94, Math.min(114, Math.round(width / 4.6)));
    const charAspect = 1.06;

    const maxW = width * 0.96;
    const maxH = height * 0.96;
    let finalW = maxW;
    let finalH = finalW * imgAspect;
    if (finalH > maxH) {
      finalH = maxH;
      finalW = finalH / imgAspect;
    }

    const offsetX = (width - finalW) / 2;
    const offsetY = (height - finalH) / 2;
    const cellW = finalW / cols;
    const cellH = cellW * charAspect;
    const rows = Math.floor(finalH / cellH);
    fontSize = Math.max(4.0, cellW * 1.15);

    buildAtlas();

    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const octx = off.getContext("2d", { willReadFrequently: true });
    if (!octx) return;
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = "high";
    octx.drawImage(img, 0, 0, cols, rows);
    const { data } = octx.getImageData(0, 0, cols, rows);

    // Flood-fill outer background from edges (keeps white teeth intact)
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

    const touchesBgAt = (x: number, y: number, idx: number) =>
      (x > 0 && bgMask[idx - 1] === 1) ||
      (x < cols - 1 && bgMask[idx + 1] === 1) ||
      (y > 0 && bgMask[idx - cols] === 1) ||
      (y < rows - 1 && bgMask[idx + cols] === 1);

    // 2-pass anti-aliased white border halo cleanup
    const passes: Array<[number, number]> = [
      [230, 0.42],
      [240, 0.62],
    ];
    for (const [aCut, lCut] of passes) {
      const halo: number[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          if (bgMask[idx] || !touchesBgAt(x, y, idx)) continue;
          const p = idx * 4;
          const l = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
          if (data[p + 3] < aCut || l > lCut) halo.push(idx);
        }
      }
      for (let i = 0; i < halo.length; i++) bgMask[halo[i]] = 1;
    }

    // Percentile histogram stretch on foreground luminance (1.5% -> 98.5%)
    const rawLum = new Float32Array(cols * rows);
    const hist = new Uint32Array(256);
    let fgCount = 0;

    for (let i = 0; i < cols * rows; i++) {
      if (bgMask[i]) {
        rawLum[i] = 1;
        continue;
      }
      const p = i * 4;
      const l = (0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2]) / 255;
      rawLum[i] = l;
      hist[Math.min(255, Math.max(0, Math.round(l * 255)))]++;
      fgCount++;
    }

    let pLow = 0;
    let pHigh = 1;
    if (fgCount > 0) {
      let sum = 0;
      const lowTarget = fgCount * 0.015;
      const highTarget = fgCount * 0.985;
      for (let b = 0; b < 256; b++) {
        sum += hist[b];
        if (sum >= lowTarget) {
          pLow = b / 255;
          break;
        }
      }
      sum = 0;
      for (let b = 0; b < 256; b++) {
        sum += hist[b];
        if (sum >= highTarget) {
          pHigh = b / 255;
          break;
        }
      }
    }
    const span = Math.max(0.05, pHigh - pLow);

    const norm = new Float32Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) {
      norm[i] = bgMask[i] ? 1 : Math.max(0, Math.min(1, (rawLum[i] - pLow) / span));
    }

    particles = [];
    for (let y = 0; y < rows; y++) {
      // Smooth dissolve across the bottom cropped edge of the shawl
      const fade = 1 - smoothstep(rows * 0.85, rows - 1, y);

      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        if (bgMask[idx]) continue;

        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];

        const touchesBg = touchesBgAt(x, y, idx);
        let lum = norm[idx];

        if (!touchesBg) {
          let acc = 0;
          let cnt = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (nx >= 0 && nx < cols && ny >= 0 && ny < rows) {
                const nIdx = ny * cols + nx;
                if (!bgMask[nIdx]) {
                  acc += norm[nIdx];
                  cnt++;
                }
              }
            }
          }
          const avg = cnt > 0 ? acc / cnt : lum;
          lum = Math.max(0, Math.min(1, lum + 0.85 * (lum - avg)));
        }

        const isShawl =
          y / rows > 0.585 &&
          r > 135 &&
          b < 85 &&
          g < r * 0.77 &&
          r - b > 105;

        const ox = offsetX + (x + 0.5) * cellW;
        const oy = offsetY + (y + 0.5) * cellH;
        const scatter = reduced ? 0 : 36;
        const angle = Math.random() * Math.PI * 2;
        const dist = scatter * (0.15 + Math.random() * 0.85);

        const particle: Particle = {
          ox,
          oy,
          x: ox + Math.cos(angle) * dist,
          y: oy + Math.sin(angle) * dist,
          vx: 0,
          vy: 0,
          lum,
          isShawl,
          touchesBg,
          fade,
          charIdx: 0,
          bucket: 0,
          seed: Math.random() * 100,
        };

        applyThemeToParticle(particle);
        if (particle.fade < 0.02) continue;
        particles.push(particle);
      }
    }

    startTime = performance.now();
    if (reduced) {
      drawFrame(startTime);
    } else {
      startLoop();
    }
  }

  function updatePointer(clientX: number, clientY: number) {
    const rect = canvas!.getBoundingClientRect();
    const nx = clientX - rect.left;
    const ny = clientY - rect.top;
    if (pointer.active) {
      pointer.vx = Math.max(-36, Math.min(36, nx - pointer.x));
      pointer.vy = Math.max(-36, Math.min(36, ny - pointer.y));
    }
    pointer.x = nx;
    pointer.y = ny;
    pointer.active = true;
    startLoop();
  }

  canvas.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("pointerdown", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
  });

  // The head follows the cursor anywhere on the page
  const clampUnit = (v: number) => Math.max(-1, Math.min(1, v));
  function turnToward(tx: number, ty: number) {
    if (reduced) return;
    look.tx = tx;
    look.ty = ty;
    startLoop();
  }
  window.addEventListener(
    "pointermove",
    (e) => {
      const rect = canvas.getBoundingClientRect();
      turnToward(
        clampUnit((e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)),
        clampUnit((e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2))
      );
    },
    { passive: true }
  );
  document.documentElement.addEventListener("pointerleave", () => turnToward(0, 0));

  // Pause rendering when scrolled off-screen
  if ("IntersectionObserver" in window) {
    const visibility = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          if (reduced) drawFrame(performance.now());
          else startLoop();
        } else {
          cancelAnimationFrame(rafId);
          isRunning = false;
        }
      },
      { threshold: 0.01 }
    );
    visibility.observe(container);
  }

  const themeObserver = new MutationObserver(syncTheme);
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  let resizeTimer = 0;
  const resizeObserver = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      cancelAnimationFrame(rafId);
      isRunning = false;
      buildParticles();
    }, 120);
  });

  img.addEventListener("load", () => {
    syncTheme();
    buildParticles();
    resizeObserver.observe(container);
  });

  img.addEventListener("error", () => {
    console.error("ASCII portrait failed to load:", src);
  });

  syncTheme();
  img.src = src;
}