import { ArrowLeft, Moon, Sun, UserRound, WifiOff } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { Language } from '../types/frangout';
import { FrangoutBrandMark } from './FrangoutBrandMark';

interface TopBarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: Language;
  onToggleLanguage: () => void;
  isOffline: boolean;
  onBack?: () => void;
  hideBrandMark?: boolean;
  showProfileShortcut?: boolean;
  onOpenProfile?: () => void;
}

export function TopBar({
  darkMode,
  onToggleDarkMode,
  language,
  onToggleLanguage,
  isOffline,
  onBack,
  hideBrandMark = false,
  showProfileShortcut = false,
  onOpenProfile,
}: TopBarProps) {
  const t = TRANSLATIONS[language];

  if (hideBrandMark) {
    return (
      <div className="sticky top-0 z-30 h-0 overflow-visible pointer-events-none">
        <div className="flex items-center justify-between px-4 pt-3">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="pointer-events-auto min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full bg-black/35 backdrop-blur-sm text-white hover:bg-black/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {darkMode ? (
              <Sun className="w-[16px] h-[16px]" aria-hidden="true" />
            ) : (
              <Moon className="w-[16px] h-[16px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Toggle language between English and Hindi"
            className="pointer-events-auto min-h-[36px] px-3 flex items-center justify-center rounded-full bg-black/35 backdrop-blur-sm text-xs font-semibold text-white hover:bg-black/50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {language === 'en' ? 'EN · हिं' : 'हिं · EN'}
          </button>
        </div>

        {isOffline && (
          <div
            role="alert"
            className="pointer-events-auto mx-4 mt-1 px-4 py-2 rounded-full bg-[#DC2626] text-white text-sm font-medium flex items-center gap-2 shadow-sm"
          >
            <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.offlineBanner}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="sticky top-0 z-30 bg-white/85 dark:bg-[#190B11]/90 backdrop-blur-md border-b border-[#E5CED6]/70 dark:border-rose-950/60">
      <header className="grid grid-cols-[1fr_auto_1fr] items-center h-[52px] px-4">
        <div className="flex items-center justify-start gap-1">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B6B]"
            >
              <span className="w-7 h-7 rounded-full bg-[#D92B6B] hover:bg-[#B81D52] text-white flex items-center justify-center shadow-sm transition-colors">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[40px] min-w-[40px] -ml-2 flex items-center justify-center rounded-full text-[#6B5E62] dark:text-rose-200 hover:bg-[#FDF2F5] dark:hover:bg-rose-950/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B6B]"
            >
              {darkMode ? (
                <Sun className="w-[18px] h-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="w-[18px] h-[18px]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <FrangoutBrandMark compact />

        <div className="flex items-center justify-end gap-1">
          {onBack && (
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[36px] min-w-[34px] flex items-center justify-center rounded-full text-[#6B5E62] dark:text-rose-200 hover:bg-[#FDF2F5] dark:hover:bg-rose-950/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B6B]"
            >
              {darkMode ? (
                <Sun className="w-[16px] h-[16px]" aria-hidden="true" />
              ) : (
                <Moon className="w-[16px] h-[16px]" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Toggle language between English and Hindi"
            className="min-h-[36px] px-2 flex items-center justify-center rounded-full text-xs font-semibold text-[#8A2846] dark:text-rose-200 hover:bg-[#FDF2F5] dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B6B]"
          >
            {language === 'en' ? 'EN · हिं' : 'हिं · EN'}
          </button>
          {showProfileShortcut && onOpenProfile && (
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label={t.nav.profile}
              title={t.nav.profile}
              className="min-h-[34px] px-2.5 flex items-center justify-center gap-1 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E5CED6] dark:border-rose-800 text-[#B81D52] dark:text-rose-200 hover:bg-[#FCE4EC] dark:hover:bg-rose-900/60 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B6B]"
            >
              <UserRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-[11px] font-semibold hidden sm:inline">
                {t.nav.profile}
              </span>
            </button>
          )}
        </div>
      </header>

      {isOffline && (
        <div
          role="alert"
          className="px-4 py-2 bg-[#DC2626] text-white text-sm font-medium flex items-center gap-2 border-t border-red-700"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t.offlineBanner}</span>
        </div>
      )}
    </div>
  );
}
