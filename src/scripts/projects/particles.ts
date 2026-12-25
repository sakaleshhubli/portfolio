import type { ShapeName } from "../../data/projects";
import { sampleShape, type Point } from "./shapes";

const COUNT = 1400;

export function createParticles(canvas: HTMLCanvasElement, names: ShapeName[]) {
  const ctx = canvas.getContext("2d")!;
  const shapes = names.map((name) => sampleShape(name, COUNT));
  const dots = Array.from({ length: COUNT }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));

  let target: Point[] = shapes[0];
  let frame = 0;
  let tilt = 0;
  let pointerTilt = 0;
  let color = "#f5f5f5";
  let accent = "#800020";
  let width = 0;
  let height = 0;
  let radius = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    radius = Math.min(width * 0.45, height * 0.42);
  }

  function readColors() {
    const style = getComputedStyle(document.documentElement);
    color = style.getPropertyValue("--text").trim();
    accent = style.getPropertyValue("--burgundy").trim();
  }

  function draw(time: number) {
    ctx.clearRect(0, 0, width, height);
    tilt += (pointerTilt + Math.sin(time / 1600) * 0.35 - tilt) * 0.05;
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);

    for (let i = 0; i < COUNT; i++) {
      const dot = dots[i];
      const point = target[i];
      const x = width / 2 + (point.x * cos + point.z * sin) * radius;
      const y = height / 2 + point.y * radius;

      dot.vx = (dot.vx + (x - dot.x) * 0.018) * 0.86;
      dot.vy = (dot.vy + (y - dot.y) * 0.018) * 0.86;
      dot.x += dot.vx;
      dot.y += dot.vy;

      ctx.fillStyle = i % 5 === 0 ? accent : color;
      ctx.fillRect(dot.x, dot.y, 1.8, 1.8);
    }
    frame = requestAnimationFrame(draw);
  }

  resize();
  readColors();
  for (const dot of dots) {
    dot.x = Math.random() * width;
    dot.y = Math.random() * height;
  }

  return {
    resize,
    readColors,
    tiltTo(value: number) {
      pointerTilt = value;
    },
    show(index: number) {
      target = shapes[index];
      // Burst apart, then the spring pulls the dots into the new shape
      for (const dot of dots) {
        dot.vx += (Math.random() - 0.5) * 22;
        dot.vy += (Math.random() - 0.5) * 22;
      }
    },
    start() {
      if (!frame) frame = requestAnimationFrame(draw);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}