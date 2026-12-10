export type AppTheme = 'theme-dark-studio' | 'theme-light-paper';

const THEME_STORAGE_KEY = 'theme';
export const DEFAULT_THEME: AppTheme = 'theme-dark-studio';

export function getSavedTheme(): AppTheme {
  if (typeof window === 'undefined') return DEFAULT_THEME;
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'theme-light-paper' || saved === 'theme-dark-studio') {
    return saved;
  }
  return DEFAULT_THEME;
}

export function applyTheme(theme: AppTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.className = theme;
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'theme-light-paper' ? '#F5F4F0' : '#111312');
  }
}
