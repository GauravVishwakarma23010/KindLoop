import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ showLabel = false, className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`group relative inline-flex items-center gap-2 rounded-full border border-line bg-surface-muted p-1 text-xs font-semibold text-ink-secondary hover:border-brand/50 hover:text-ink cursor-pointer ${className}`}
    >
      <span
        className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300 ${
          !isDark
            ? 'bg-surface text-amber-600 shadow-sm'
            : 'text-ink-muted hover:text-ink'
        }`}
      >
        <Sun className="h-4 w-4" strokeWidth={2.1} />
      </span>
      <span
        className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300 ${
          isDark
            ? 'bg-surface-elevated text-emerald-300 shadow-sm'
            : 'text-ink-muted hover:text-ink'
        }`}
      >
        <Moon className="h-4 w-4" strokeWidth={2.1} />
      </span>
      {showLabel && (
        <span className="pr-2 text-xs font-medium text-ink-secondary">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
}
