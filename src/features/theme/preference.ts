export const SITE_THEME_STORAGE_KEY = "bibleguessr:theme";

export const INITIALIZE_SITE_THEME = `try {
  const savedTheme = localStorage.getItem(${JSON.stringify(SITE_THEME_STORAGE_KEY)});
  document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light";
} catch {}`;
