import { useState } from 'react';
import { Users } from 'lucide-react';
import welcomeHeroImg from '../assets/images/welcome_friends_delhi_1796404958124.jpg';
import { TRANSLATIONS } from '../i18n/translations';
import type { AuthMode, Language } from '../types/frangout';
import { FrangoutBrandMark } from './FrangoutBrandMark';

interface WelcomeScreenProps {
  language: Language;
  onContinue: (mode: AuthMode) => void;
}

export function WelcomeScreen({ language, onContinue }: WelcomeScreenProps) {
  const t = TRANSLATIONS[language].welcome;
  const [imgError, setImgError] = useState(false);

  return (
    <section className="flex flex-col justify-between min-h-[calc(100vh-28px)] bg-white dark:bg-[#160A10]">
      {/* Top Hero Card with sunlit Delhi friends photo and overlaid winged F Frangout logo */}
      <div className="relative rounded-b-3xl overflow-hidden bg-[#FCE4EC] dark:bg-rose-950/60">
        {!imgError ? (
          <img
            src={welcomeHeroImg}
            alt="Young adults in Delhi laughing together at an outdoor sunlit cafe table"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-[300px] object-cover object-center block"
          />
        ) : (
          <div className="w-full h-[300px] bg-gradient-to-br from-[#FCE4EC] via-[#F48FB1] to-[#D92B6B] flex items-center justify-center">
            <Users className="w-16 h-16 text-white/90" aria-hidden="true" />
          </div>
        )}

        {/* Measured top contrast scrim for overlaid logo */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 via-black/25 to-transparent pointer-events-none"
        />

        <div className="absolute inset-x-0 top-2.5 flex justify-center pointer-events-none">
          <FrangoutBrandMark variant="overlay" />
        </div>
      </div>

      {/* Center Copy & Primary CTA on crisp white */}
      <div className="flex-1 flex flex-col justify-between px-6 pt-6 pb-4 space-y-6">
        <div className="space-y-3 text-center">
          <h1 className="font-display text-[26px] font-extrabold leading-tight text-[#1A1A1A] dark:text-white text-balance">
            {t.headline}
          </h1>
          <p className="text-base leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
            {t.subtext}
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onContinue('signup')}
            className="btn-frangout-primary w-full min-h-[52px] px-6 py-3.5 text-base font-bold flex items-center justify-center"
          >
            {t.getStarted}
          </button>

          <button
            type="button"
            onClick={() => onContinue('login')}
            className="w-full min-h-[44px] px-4 py-2 text-base font-semibold text-[#8A2846] dark:text-rose-300 underline underline-offset-4 hover:text-[#B81D52] dark:hover:text-rose-200 transition-colors"
          >
            {t.alreadyHaveAccount}
          </button>
        </div>
      </div>

      {/* Bottom Crimson-Pink Gradient Wave Band */}
      <div aria-hidden="true" className="w-full overflow-hidden leading-none">
        <svg
          viewBox="0 0 420 52"
          className="w-full h-[46px] block"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="welcomeBottomWave"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#D92B6B" />
              <stop offset="100%" stopColor="#B81D52" />
            </linearGradient>
          </defs>
          <path
            d="M0 24C95 -4 215 48 420 12V52H0V24Z"
            fill="url(#welcomeBottomWave)"
          />
        </svg>
      </div>
    </section>
  );
}
