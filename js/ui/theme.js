"use strict";
function applyTheme(value, persist = true) {
  const theme = value === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  document.body.classList.toggle("dark", theme === "dark");
  document.querySelector('meta[name="theme-color"]').content =
    theme === "dark" ? "#101010" : "#fafafa";
  if (persist) {
    try {
      localStorage.setItem("psend-theme", theme);
    } catch {}
  }
}
let initialTheme = "dark";
try {
  initialTheme = localStorage.getItem("psend-theme") || "dark";
} catch {}
applyTheme(initialTheme, false);
