"use client";

import { useEffect, useState, type MouseEvent } from "react";

type Theme = "dark" | "light";
type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => unknown;
};

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>("light");
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const nextTheme: Theme = root.dataset.theme === "dark" ? "light" : "dark";
    const rect = event.currentTarget.getBoundingClientRect();
    root.style.setProperty("--theme-x", `${rect.left + rect.width / 2}px`);
    root.style.setProperty("--theme-y", `${rect.top + rect.height / 2}px`);

    const changeTheme = () => {
      root.dataset.theme = nextTheme;
      root.dataset.mode = nextTheme;
      root.dataset.tone = nextTheme;
      root.style.colorScheme = nextTheme;
      setTheme(nextTheme);

      try {
        localStorage.setItem("theme", nextTheme);
      } catch {
        // Theme changes still work when browser storage is unavailable.
      }

      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", nextTheme === "dark" ? "#11151c" : "#ffffff");
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startViewTransition = (document as TransitionDocument).startViewTransition;

    if (!reduceMotion && startViewTransition) {
      startViewTransition.call(document, changeTheme);
    } else {
      changeTheme();
    }
  }

  return (
    <button
      className={`theme-toggle ${className}`.trim()}
      type="button"
      data-theme-toggle
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
      onClick={toggleTheme}
    >
      <svg className="theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
      <svg className="theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.2 15.3A8.6 8.6 0 0 1 8.7 3.8 8.7 8.7 0 1 0 20.2 15.3Z" />
        <path d="M16.8 4.1v3m-1.5-1.5h3" />
      </svg>
    </button>
  );
}
