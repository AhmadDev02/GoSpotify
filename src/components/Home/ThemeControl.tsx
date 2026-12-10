import { useEffect, useState } from 'react';
import { AppTheme, applyTheme, getSavedTheme } from '../../libs/theme';
import { MoonIcon, SunIcon } from '../Icons';

interface ThemeControlProps {
  compact?: boolean;
}

function ThemeControl({ compact }: ThemeControlProps) {
  const [theme, setTheme] = useState<AppTheme>(() => getSavedTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const isLight = theme === 'theme-light-paper';
  const nextTheme: AppTheme = isLight ? 'theme-dark-studio' : 'theme-light-paper';

  return (
    <button
      type="button"
      className="gs-theme-toggle"
      onClick={() => setTheme(nextTheme)}
      aria-pressed={isLight}
      aria-label={isLight ? 'Switch to Dark Studio theme' : 'Switch to Light Paper theme'}
      title={isLight ? 'Switch to Dark Studio' : 'Switch to Light Paper'}
    >
      {isLight ? <MoonIcon size={17} /> : <SunIcon size={17} />}
      {!compact && (
        <span>{isLight ? 'Dark Studio' : 'Light Paper'}</span>
      )}
    </button>
  );
}

ThemeControl.defaultProps = {
  compact: false,
};

export default ThemeControl;
