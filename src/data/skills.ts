import {
  siC, siFigma, siFlask, siGit, siJsonwebtokens, siMongodb, siMysql, siPython,
  siPytorch, siRocket, siRust, siScikitlearn, siStreamlit, siTokio, siTypescript,
} from "simple-icons";

interface Skill {
  name: string;
  tag: string;
  detail: string;
  icon?: { path: string };
  mark?: string; // used when there is no brand icon
}

export const skills: Skill[] = [
  { name: "Python", tag: "Language", detail: "ML pipelines & APIs", icon: siPython },
  { name: "Rust", tag: "Language", detail: "Vector DB & emulator", icon: siRust },
  { name: "C", tag: "Language", detail: "Close to the metal", icon: siC },
  { name: "TypeScript", tag: "Language", detail: "This very site", icon: siTypescript },
  { name: "SQL", tag: "Language", detail: "Schemas & queries", mark: "DB" },
  { name: "Scikit-learn", tag: "ML Library", detail: "Classic ML models", icon: siScikitlearn },
  { name: "XGBoost", tag: "ML Library", detail: "Early sepsis detection", mark: "XG" },
  { name: "PyTorch", tag: "Deep Learning", detail: "LSTM & GRU baselines", icon: siPytorch },
  { name: "Flask", tag: "Web Framework", detail: "Book review REST API", icon: siFlask },
  { name: "Tokio", tag: "Async Runtime", detail: "Async Rust", icon: siTokio },
  { name: "Rocket", tag: "Web Framework", detail: "Web services in Rust", icon: siRocket },
  { name: "Streamlit", tag: "Data Apps", detail: "Quick ML front ends", icon: siStreamlit },
  { name: "Git", tag: "Version Control", detail: "Traceable history", icon: siGit },
  { name: "VS Code", tag: "Editor", detail: "Daily driver", mark: "<>" },
  { name: "MongoDB", tag: "Database", detail: "Document storage", icon: siMongodb },
  { name: "MySQL", tag: "Database", detail: "Relational storage", icon: siMysql },
  { name: "JWT", tag: "Auth", detail: "Role-based access", icon: siJsonwebtokens },
  { name: "REST APIs", tag: "Architecture", detail: "Clean CRUD endpoints", mark: "{}" },
  { name: "Figma", tag: "UI Design", detail: "Layouts & prototypes", icon: siFigma },
  { name: "Premiere Pro", tag: "Video", detail: "Editing & cuts", mark: "PR" },
  { name: "After Effects", tag: "Motion", detail: "Motion graphics", mark: "AE" },
  { name: "Illustrator", tag: "Vector", detail: "Vector artwork", mark: "AI" },
  { name: "Lightroom", tag: "Photo", detail: "Colour grading", mark: "LR" },
  { name: "Canva", tag: "Graphics", detail: "Fast social posts", mark: "CA" },
];