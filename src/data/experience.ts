interface Role {
  title: string;
  company: string;
  start: string;
  end: string;
  points: string[];
}

export const experience: Role[] = [
  {
    title: "ABC Engineer Intern",
    company: "XYZ",
    start: "Jan 2027",
    end: "Present",
    points: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, building and testing internal services.",
      "Sed do eiusmod tempor incididunt ut labore, improving API response times and reliability.",
      "Ut enim ad minim veniam, working with the team on code reviews and documentation.",
    ],
  },
];