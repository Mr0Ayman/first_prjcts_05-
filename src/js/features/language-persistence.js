export function initializeLanguagePersistence() {
  try {
    const currentLang = document.documentElement.lang || 'fr';
    localStorage.setItem('preferred_lang', currentLang);
  } catch {
    // Storage may be unavailable or blocked.
  }
}
