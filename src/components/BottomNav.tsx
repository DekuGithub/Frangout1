import { MessageSquareHeart, UserRound, Users } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppTab, Language } from '../types/frangout';

interface BottomNavProps {
  activeTab: AppTab;
  language: Language;
  onSelectTab: (tab: AppTab) => void;
}

export function BottomNav({
  activeTab,
  language,
  onSelectTab,
}: BottomNavProps) {
  const t = TRANSLATIONS[language].nav;

  const tabs: { id: AppTab; label: string; icon: typeof Users }[] = [
    { id: 'circle', label: t.circle, icon: Users },
    { id: 'feedback', label: t.feedback, icon: MessageSquareHeart },
    { id: 'profile', label: t.profile, icon: UserRound },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="bg-white/90 dark:bg-[#190B11]/95 backdrop-blur-md border-t border-[#E5CED6] dark:border-rose-950/60 grid grid-cols-3"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            aria-current={active ? 'page' : undefined}
            className={`min-h-[46px] py-1 px-2 flex flex-col items-center justify-center gap-0.5 transition-colors whitespace-nowrap ${
              active
                ? 'text-[#B81D52] dark:text-rose-400 font-bold'
                : 'text-[#6B5E62] dark:text-rose-200/70 font-medium hover:text-[#1A1A1A] dark:hover:text-white'
            }`}
          >
            <Icon className="w-[20px] h-[20px]" aria-hidden="true" />
            <span className="text-[11px] leading-tight">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
