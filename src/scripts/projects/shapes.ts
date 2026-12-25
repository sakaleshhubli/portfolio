import type { ShapeName } from "../../data/projects";

export interface Point {
  x: number; // -1 to 1
  y: number; // -1 to 1
  z: number; // depth, for the slight 3D tilt
}

const SIZE = 200;

type Draw = (c: CanvasRenderingContext2D) => void;

const line = (c: CanvasRenderingContext2D, ...points: number[]) => {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.stroke();
};

// Each shape is drawn once on a hidden canvas, then sampled into points
const drawings: Record<ShapeName, Draw> = {
    ascii(c) {
    c.font = "bold 150px monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("@", SIZE / 2, SIZE / 2);
  },
  pulse(c) {
    line(c, 8, 105, 50, 105, 64, 88, 76, 105, 88, 105, 102, 28, 118, 176, 132, 105, 146, 105, 160, 80, 174, 105, 192, 105);
  },
  chip(c) {
    c.strokeRect(50, 50, 100, 100);
    c.strokeRect(76, 76, 48, 48);
    for (let p = 66; p <= 134; p += 17) {
      line(c, p, 22, p, 50);
      line(c, p, 150, p, 178);
      line(c, 22, p, 50, p);
      line(c, 150, p, 178, p);
    }
  },
  book(c) {
    for (const side of [-1, 1]) {
      const x = (dx: number) => 100 + side * dx;
      c.beginPath();
      c.moveTo(x(0), 60);
      c.quadraticCurveTo(x(40), 30, x(86), 46);
      c.lineTo(x(86), 154);
      c.quadraticCurveTo(x(40), 138, x(0), 168);
      c.closePath();
      c.stroke();
      for (const y of [78, 100, 122]) {
        c.beginPath();
        c.moveTo(x(14), y);
        c.quadraticCurveTo(x(42), y - 16, x(70), y - 8);
        c.stroke();
      }
    }
  },
};

export function sampleShape(name: ShapeName, count: number): Point[] {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) return [];

  c.lineWidth = 5;
  c.lineJoin = c.lineCap = "round";
  drawings[name](c);

  const { data } = c.getImageData(0, 0, SIZE, SIZE);
  const filled: number[] = [];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 128) filled.push((i - 3) / 4);
  }

  return Array.from({ length: count }, () => {
    const pixel = filled[Math.floor(Math.random() * filled.length)];
    return {
      x: ((pixel % SIZE) / SIZE) * 2 - 1,
      y: (Math.floor(pixel / SIZE) / SIZE) * 2 - 1,
      z: Math.random() * 0.3 - 0.15,
    };
  });
}