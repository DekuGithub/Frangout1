interface FrangoutBrandMarkProps {
  variant?: 'default' | 'overlay';
  compact?: boolean;
}

export function FrangoutBrandMark({
  variant = 'default',
  compact = false,
}: FrangoutBrandMarkProps) {
  const isOverlay = variant === 'overlay';

  return (
    <div className="inline-flex flex-col items-center select-none leading-none">
      {/* Stylized Geometric Winged "F" Emblem */}
      <svg
        viewBox="0 0 64 30"
        className={compact ? 'w-10 h-[18px]' : 'w-14 h-[26px]'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Left wing */}
        <path
          d="M24 14C17 13 11 9.5 4 5C7.5 11 13 15 21 16.5C14.5 17 9.5 15.5 5 13C8.5 17.5 14.5 20 22 20"
          stroke={isOverlay ? '#FFFFFF' : '#C8235D'}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right wing */}
        <path
          d="M40 14C47 13 53 9.5 60 5C56.5 11 51 15 43 16.5C49.5 17 54.5 15.5 59 13C55.5 17.5 49.5 20 42 20"
          stroke={isOverlay ? '#FFFFFF' : '#C8235D'}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Central Geometric F */}
        <path
          d="M27 25V6.5C27 5.67 27.67 5 28.5 5H38.5M27 14.5H36"
          stroke={isOverlay ? '#FFFFFF' : '#C8235D'}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span
        className={`font-wordmark italic font-extrabold tracking-tight ${
          compact ? 'text-[17px] -mt-0.5' : 'text-[26px] mt-0.5'
        } ${
          isOverlay
            ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]'
            : 'text-[#B81D52] dark:text-rose-400'
        }`}
      >
        Frangout
      </span>
    </div>
  );
}
