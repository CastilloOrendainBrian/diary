import { useState } from "react";
import { useTranslation } from "react-i18next";
import { applyTheme, currentTheme, type Theme } from "../lib/theme";
import { linkButton } from "./ui";

/** Switches between light and dark and remembers the choice. */
export function ThemeToggle() {
  const { t } = useTranslation();
  const [theme, setTheme] = useState<Theme>(() => currentTheme());
  const next: Theme = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      className={linkButton}
      aria-label={t(next === "dark" ? "theme.toDark" : "theme.toLight")}
      title={t(next === "dark" ? "theme.toDark" : "theme.toLight")}
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
