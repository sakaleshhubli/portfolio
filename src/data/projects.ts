export type ShapeName = "vectors" | "pulse" | "chip" | "book";

interface Project {
  name: string;
  tag: string;
  summary: string;
  stack: string;
  url: string;
  shape: ShapeName;
}

export const projects: Project[] = [
  {
    name: "Quiver",
    tag: "Vector database",
    summary: "Built from scratch. SIMD and Rayon cut top-k search over 100k vectors from 39 ms to 5.4 ms.",
    stack: "Rust · SIMD · Rayon · Criterion",
    url: "https://github.com/sakaleshhubli/quiver",
    shape: "vectors",
  },
  {
    name: "Early Sepsis Detection",
    tag: "Machine learning",
    summary: "Leak-free patient-level pipeline where XGBoost beat LSTM and GRU baselines.",
    stack: "Python · XGBoost · PyTorch · Streamlit",
    url: "https://github.com/sakaleshhubli/Sepsis-Detection",
    shape: "pulse",
  },
  {
    name: "GameBoy Emulator",
    tag: "Emulation",
    summary: "CPU, PPU, APU and cartridge banking, running homebrew ROMs.",
    stack: "Rust · Cargo",
    url: "https://github.com/sakaleshhubli/GameBoy-Emulator-Rust",
    shape: "chip",
  },
  {
    name: "Book Review API",
    tag: "Backend",
    summary: "REST API with JWT authentication and role-based access control.",
    stack: "Python · Flask · MySQL · JWT",
    url: "https://github.com/sakaleshhubli/flask-book-review-api",
    shape: "book",
  },
];