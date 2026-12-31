interface Role {
  title: string;
  company: string;
  start?: string; // leave both dates out to hide the date line
  end?: string;
  points: string[];
}

export const experience: Role[] = [
  {
    title: "Solutions Engineer Intern",
    company: "Redacto.ai",
    start: "Jan 2027",
    end: "Present",
    points: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, building and testing internal services.",
      "Sed do eiusmod tempor incididunt ut labore, improving API response times and reliability.",
      "Ut enim ad minim veniam, working with the team on code reviews and documentation.",
    ],
  },
  {
    title: "Video Editor",
    company: "Tech with Yeshwanth - Tech Education YouTube Channel",
    start: "Nov 2025",
    end: "May 2026",
    points: [
      "Edited long form tutorial videos, from raw recordings to the final upload.",
      "Cut pauses and mistakes and tightened pacing to keep lessons easy to follow.",
      "Added animations, on-screen text and graphics to explain technical concepts.",
    ],
  },
];