type Theme = "dark" | "light";

export const THEME_EVENT = "anton-theme-change";

export function readTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export const flipTheme = () => {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  const apply = () => {
    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "dark" ? "#060606" : "#fbfaf8");
    window.dispatchEvent(new Event(THEME_EVENT));
  };
  try {
    localStorage.setItem("theme", next);
  } catch {
    /* private mode */
  }
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    doc.startViewTransition(apply);
  } else {
    apply();
  }
};
