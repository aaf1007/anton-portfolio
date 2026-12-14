import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { readTheme, flipTheme, THEME_EVENT } from "@/lib/theme";

export default function ThemeToggle({ className = "ink-theme-btn" }: { className?: string }) {
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  return (
    <button
      type="button"
      className={className}
      onClick={flipTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? <Sun size={16} strokeWidth={1.8} /> : <Moon size={16} strokeWidth={1.8} />}
    </button>
  );
}
