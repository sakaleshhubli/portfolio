interface Project {
  name: string;
  status: string;
  meta: string;
  tagline: string;
  description: string;
  stack: string[];
  repo: string;
  demo?: string;
  image?: string; // a screenshot in public/projects/
  mark: string; // shown when there is no screenshot
}

export const projects: Project[] = [
  {
    name: "goski",
    status: "Live",
    meta: "Web app / 2026",
    tagline: "Drop an image, get it back in type.",
    description: "Image to ASCII converter. The preview runs in your browser, and a Go server exports TXT, HTML and PNG.",
    stack: ["Go", "TypeScript", "React", "Tailwind"],
    repo: "https://github.com/sakaleshhubli/goski",
    demo: "https://goski-kujf.onrender.com/",
    image: "/projects/goski.webp",
    mark: "@#",
  },
  {
    name: "Quiver",
    status: "In progress",
    meta: "Database / 2026",
    tagline: "A vector database from scratch.",
    description: "Stores embeddings and finds nearest neighbours with exact search or an HNSW graph index.",
    stack: ["Rust", "Rayon", "HNSW", "Criterion"],
    repo: "https://github.com/sakaleshhubli/quiver",
    image: "/projects/quiver.webp",
    mark: "TOP-K",
  },
  {
    name: "GameBoy Emulator",
    status: "Playable",
    meta: "Emulator / 2026",
    tagline: "The original Game Boy, in Rust.",
    description: "CPU, graphics, all four sound channels and cartridge banking, built to run homebrew ROMs.",
    stack: ["Rust", "Cargo"],
    repo: "https://github.com/sakaleshhubli/GameBoy-Emulator-Rust",
    image: "/projects/gameboy.webp",
    mark: "DMG",
  },
  {
    name: "Early Sepsis Detection",
    status: "Research",
    meta: "Machine learning / 2026",
    tagline: "Spotting sepsis risk hour by hour.",
    description: "Scores ICU patient records every hour and shows which measurements pushed the risk up.",
    stack: ["Python", "XGBoost", "PyTorch", "Streamlit"],
    repo: "https://github.com/sakaleshhubli/Sepsis-Detection",
    image: "/projects/sepsis.webp",
    mark: "ICU",
  },
];