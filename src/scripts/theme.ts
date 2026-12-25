const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");

button?.addEventListener("click", () => {
  const next = root.dataset.theme === "light" ? "dark" : "light";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked; the toggle still works for this visit.
  }
});