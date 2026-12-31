import {
  siC, siDocker, siFigma, siFlask, siGit, siGo, siMongodb, siMysql, siPostgresql, siPython,
  siPytorch, siReact, siRocket, siRust, siScikitlearn, siStreamlit, siTokio, siTypescript,
} from "simple-icons";
import { afterEffects, canva, illustrator, lightroom, premierePro } from "./brandIcons";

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
  { name: "Go", tag: "Language", detail: "goski server", icon: siGo },
  { name: "C", tag: "Language", detail: "Close to the metal", icon: siC },
  { name: "TypeScript", tag: "Language", detail: "This very site", icon: siTypescript },
  { name: "Scikit-learn", tag: "ML Library", detail: "Classic ML models", icon: siScikitlearn },
  { name: "PyTorch", tag: "Deep Learning", detail: "LSTM & GRU baselines", icon: siPytorch },
  { name: "React", tag: "UI Library", detail: "goski front end", icon: siReact },
  { name: "Flask", tag: "Web Framework", detail: "Book review REST API", icon: siFlask },
  { name: "Tokio", tag: "Async Runtime", detail: "Async Rust", icon: siTokio },
  { name: "Rocket", tag: "Web Framework", detail: "Web services in Rust", icon: siRocket },
  { name: "Streamlit", tag: "Data Apps", detail: "Quick ML front ends", icon: siStreamlit },
  { name: "Git", tag: "Version Control", detail: "Traceable history", icon: siGit },
  { name: "Docker", tag: "Containers", detail: "Portable builds", icon: siDocker },
  { name: "PostgreSQL", tag: "Database", detail: "SQL & schemas", icon: siPostgresql },
  { name: "MongoDB", tag: "Database", detail: "Document storage", icon: siMongodb },
  { name: "MySQL", tag: "Database", detail: "Relational storage", icon: siMysql },
  { name: "REST APIs", tag: "Architecture", detail: "Clean CRUD endpoints", mark: "{}" },
  { name: "Figma", tag: "UI Design", detail: "Layouts & prototypes", icon: siFigma },
  { name: "Premiere Pro", tag: "Video", detail: "Editing & cuts", icon: premierePro },
  { name: "After Effects", tag: "Motion", detail: "Motion graphics", icon: afterEffects },
  { name: "Illustrator", tag: "Vector", detail: "Vector artwork", icon: illustrator },
  { name: "Lightroom", tag: "Photo", detail: "Colour grading", icon: lightroom },
  { name: "Canva", tag: "Graphics", detail: "Fast social posts", icon: canva },
];