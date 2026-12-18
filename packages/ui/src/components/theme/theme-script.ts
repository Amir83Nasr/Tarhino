/** Hex approximations of the shared `--background` surfaces in globals.css. */
export const THEME_COLORS = { light: "#ffffff", dark: "#1b1b21" } as const;

/**
 * Runs synchronously before paint (inline in <head>/<body>) so the app is
 * always dark from the first frame, matching the shared `.dark` class strategy.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(() => {
  document.documentElement.classList.add("dark");
  document.documentElement.style.colorScheme = "dark";
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute("content", "${THEME_COLORS.dark}");
  });
})();`;
