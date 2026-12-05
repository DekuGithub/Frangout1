import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  BUDGET_QUICK_PILLS,
  DELHI_NEIGHBOURHOOD_CARDS,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  TRAVEL_TOLERANCE_OPTIONS,
} from '../i18n/translations';
import {
  joinCircleWaitlist,
  saveOnboardingPreferencesAndFindCircle,
  uploadProfilePhoto,
} from '../lib/frangoutApi';
import type {
  CircleMatch,
  Language,
  OnboardingStep,
  RsvpRecord,
  UserProfile,
} from '../types/frangout';

interface OnboardingScreenProps {
  step: OnboardingStep;
  onStepChange: (step: OnboardingStep) => void;
  user: UserProfile;
  language: Language;
  isOffline: boolean;
  simulatedEmptyMatch: boolean;
  onMatchFound: (result: {
    user: UserProfile;
    circles: CircleMatch[];
    circle: CircleMatch;
    rsvp: RsvpRecord | null;
  }) => void;
  onUserUpdated: (user: UserProfile) => void;
}

export function OnboardingScreen({
  step,
  onStepChange,
  user,
  language,
  isOffline,
  simulatedEmptyMatch,
  onMatchFound,
  onUserUpdated,
}: OnboardingScreenProps) {
  const t = TRANSLATIONS[language].onboarding;
  const globalT = TRANSLATIONS[language];

  const [neighbourhood, setNeighbourhood] = useState<string>('');
  const [travelTolerance, setTravelTolerance] = useState<string>('');
  const [availability, setAvailability] = useState<string[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [budgetMax, setBudgetMax] = useState<number>(800);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string>(
    user.profile_photo_url || user.avatar_url || ''
  );
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [matchStatus, setMatchStatus] = useState<
    'idle' | 'loading' | 'empty' | 'error'
  >('idle');
  const [matchErrorDetail, setMatchErrorDetail] = useState<string | null>(null);
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [waitlistConfirmed, setWaitlistConfirmed] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const toggleAvailability = (item: string) => {
    setAvailability((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handlePhotoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError(null);
    setPhotoUploading(true);
    try {
      const uploaded = await uploadProfilePhoto(file, user.id, isOffline);
      setPhotoUrl(uploaded.photoUrl);
      onUserUpdated({
        ...user,
        ...(uploaded.user ?? {}),
        profile_photo_url: uploaded.photoUrl,
        avatar_url: uploaded.photoUrl,
      });
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Unable to upload photo.'
      );
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleFindCircle = async () => {
    if (!selectedLanguage) return;
    setMatchStatus('loading');
    setMatchErrorDetail(null);
    setWaitlistConfirmed(false);
    setWaitlistError(null);

    try {
      const result = await saveOnboardingPreferencesAndFindCircle(
        {
          userId: user.id,
          phone: user.phone,
          neighbourhood,
          travel_tolerance: travelTolerance,
          availability,
          languages: [selectedLanguage],
          budget_max: budgetMax,
        },
        isOffline
      );

      const activePhoto =
        result.user.profile_photo_url ||
        photoUrl ||
        user.profile_photo_url ||
        undefined;
      const mergedUser: UserProfile = {
        ...result.user,
        ...(activePhoto
          ? { profile_photo_url: activePhoto, avatar_url: activePhoto }
          : {}),
      };

      onUserUpdated(mergedUser);

      if (simulatedEmptyMatch || !result.circle) {
        setMatchStatus('empty');
        return;
      }

      onMatchFound({
        user: mergedUser,
        circles: result.circles,
        circle: result.circle,
        rsvp: result.rsvp,
      });
    } catch (err) {
      setMatchErrorDetail(
        err instanceof Error ? err.message : 'Unable to query circles.'
      );
      setMatchStatus('error');
    }
  };

  const handleJoinWaitlist = async () => {
    setWaitlistLoading(true);
    setWaitlistError(null);
    try {
      await joinCircleWaitlist(
        {
          user_id: user.id.startsWith('preview-') ? undefined : user.id,
          phone: user.phone,
          neighbourhood,
          travel_tolerance: travelTolerance,
          availability,
          languages: selectedLanguage ? [selectedLanguage] : [],
          budget_max: budgetMax,
        },
        isOffline
      );
      setWaitlistConfirmed(true);
    } catch (err) {
      setWaitlistError(
        err instanceof Error ? err.message : 'Unable to join waitlist.'
      );
    } finally {
      setWaitlistLoading(false);
    }
  };

  const stepIndex = step === 4 ? 1 : step === 5 ? 2 : 3;

  return (
    <section className="bg-frangout-onboarding min-h-[calc(100vh-80px)] px-5 py-6 space-y-6">
      {/* 3-Step Progress Indicator */}
      <div className="space-y-2" aria-label={`Step ${stepIndex} of 3`}>
        <div className="flex items-center justify-between text-xs font-semibold text-[#6B5E62] dark:text-rose-200/80 tabular-nums">
          <span>
            {t.stepLabel} {stepIndex} / 3
          </span>
          <span>{Math.round((stepIndex / 3) * 100)}%</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= stepIndex
                  ? 'chip-frangout-selected'
                  : 'bg-[#E5CED6] dark:bg-rose-950/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Screen 4: Profile Photo + Neighbourhood & Travel Tolerance */}
      {step === 4 && (
        <div className="space-y-6">
          {/* Profile Photo Upload Card */}
          <div className="bg-white/90 dark:bg-slate-900/90 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-4 flex flex-col items-center text-center gap-3 shadow-xs">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoFileChange}
              className="hidden"
              aria-label={
                photoUrl ? t.updatePhotoLabel : t.uploadPhotoLabel
              }
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={photoUploading}
              aria-label={
                photoUrl ? t.updatePhotoLabel : t.uploadPhotoLabel
              }
              className="relative group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B6B] rounded-full"
            >
              {photoUrl ? (
                <div className="relative w-[88px] h-[88px] rounded-full border-2 border-[#D92B6B] overflow-hidden shadow-sm">
                  <img
                    src={photoUrl}
                    alt="Profile preview"
                    className="w-full h-full object-cover block"
                  />
                </div>
              ) : (
                <div className="w-[88px] h-[88px] rounded-full bg-[#FCE4EC] dark:bg-rose-950/60 border-2 border-dashed border-[#D92B6B] flex items-center justify-center transition-colors group-hover:bg-[#F9DCE4]">
                  <Camera
                    className="w-7 h-7 text-[#D92B6B]"
                    aria-hidden="true"
                  />
                </div>
              )}

              {photoUrl && !photoUploading && (
                <span className="absolute -bottom-0.5 -right-0.5 w-7 h-7 rounded-full bg-[#D92B6B] border-2 border-white dark:border-slate-900 text-white flex items-center justify-center shadow-xs">
                  <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              )}

              {photoUploading && (
                <span className="absolute inset-0 rounded-full bg-black/45 flex items-center justify-center">
                  <Loader2
                    className="w-6 h-6 animate-spin text-white"
                    aria-hidden="true"
                  />
                </span>
              )}
            </button>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={photoUploading}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E2C6D0] dark:border-rose-800 text-xs font-semibold text-[#B81D52] dark:text-rose-200 hover:bg-[#FCE4EC] transition-colors disabled:opacity-60"
              >
                <span>
                  {photoUploading
                    ? t.uploadingPhoto
                    : photoUrl
                      ? t.updatePhotoLabel
                      : t.uploadPhotoLabel}
                </span>
                {!photoUrl && !photoUploading && (
                  <span className="text-[#6B5E62] dark:text-rose-300/75 font-medium">
                    ({t.optionalBadge})
                  </span>
                )}
              </button>

              <p className="text-xs text-[#6B5E62] dark:text-rose-200/75">
                {t.photoPrivacyHint}
              </p>
            </div>

            {photoError && (
              <p
                role="alert"
                className="text-xs font-medium text-[#DC2626] dark:text-red-400"
              >
                {photoError}
              </p>
            )}
          </div>

          <h1 className="font-display text-2xl font-bold leading-snug text-[#1A1A1A] dark:text-white text-balance">
            {t.screen4Heading}
          </h1>

          <div
            className="space-y-3"
            role="radiogroup"
            aria-label={t.screen4Heading}
          >
            {DELHI_NEIGHBOURHOOD_CARDS.map((card) => {
              const selected = neighbourhood === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setNeighbourhood(card.id)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all ${
                    selected
                      ? 'chip-frangout-selected shadow-sm'
                      : 'bg-white/90 dark:bg-slate-900/90 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-50 hover:bg-white dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-base font-bold">
                      {card.title}
                    </span>
                    {selected && (
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <p
                    className={`text-sm mt-1 ${
                      selected
                        ? 'text-white/90'
                        : 'text-[#6B5E62] dark:text-rose-200/75'
                    }`}
                  >
                    {card.areas}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
              {t.travelSubLabel}
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {TRAVEL_TOLERANCE_OPTIONS.map((option) => {
                const selected = travelTolerance === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTravelTolerance(option)}
                    className={`min-h-[44px] px-3 py-2 rounded-full border text-sm font-semibold tabular-nums whitespace-nowrap transition-all ${
                      selected
                        ? 'chip-frangout-selected shadow-sm'
                        : 'bg-white/85 dark:bg-slate-900/85 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100 hover:bg-white'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            disabled={!neighbourhood || !travelTolerance}
            onClick={() => onStepChange(5)}
            className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t.continueBtn}
          </button>
        </div>
      )}

      {/* Screen 5: Availability */}
      {step === 5 && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-bold leading-snug text-[#1A1A1A] dark:text-white text-balance">
            {t.screen5Heading}
          </h1>

          <div className="grid grid-cols-2 gap-2.5">
            {AVAILABILITY_OPTIONS.map((slot) => {
              const selected = availability.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleAvailability(slot)}
                  className={`min-h-[48px] px-3.5 py-2.5 rounded-full border text-sm font-semibold transition-all flex items-center justify-center text-center ${
                    selected
                      ? 'chip-frangout-selected shadow-sm'
                      : 'bg-white/85 dark:bg-slate-900/85 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100 hover:bg-white'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={availability.length === 0}
            onClick={() => onStepChange(6)}
            className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t.continueBtn}
          </button>
        </div>
      )}

      {/* Screen 6: Language & Budget */}
      {step === 6 && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-bold leading-snug text-[#1A1A1A] dark:text-white text-balance">
            {t.screen6Heading}
          </h1>

          {matchStatus === 'loading' ? (
            <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl px-5 py-14 flex flex-col items-center justify-center gap-3 text-center shadow-sm">
              <Loader2
                className="w-8 h-8 animate-spin text-[#D92B6B] dark:text-rose-400"
                aria-hidden="true"
              />
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.matchingLoading}
              </p>
            </div>
          ) : matchStatus === 'empty' ? (
            <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-4 shadow-sm">
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                {t.emptyTitle}
              </h2>
              <p className="text-base leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
                {t.emptySubtitle}
              </p>
              <p className="text-sm text-[#6B5E62] dark:text-rose-200/80 tabular-nums">
                {neighbourhood} · {travelTolerance} · Up to ₹
                {budgetMax.toLocaleString('en-IN')}
              </p>

              {waitlistError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
                >
                  <AlertCircle
                    className="w-5 h-5 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{waitlistError}</span>
                </div>
              )}

              {waitlistConfirmed ? (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-base font-medium"
                >
                  <CheckCircle2
                    className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>{t.waitlistConfirmed}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleJoinWaitlist}
                  disabled={waitlistLoading}
                  className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {waitlistLoading ? (
                    <>
                      <Loader2
                        className="w-5 h-5 animate-spin"
                        aria-hidden="true"
                      />
                      <span>{globalT.loading}</span>
                    </>
                  ) : (
                    <span>{t.joinWaitlistBtn}</span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMatchStatus('idle');
                  onStepChange(4);
                }}
                className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2 text-base font-semibold"
              >
                {t.neighbourhoodLabel}
              </button>
            </div>
          ) : matchStatus === 'error' ? (
            <div
              role="alert"
              className="bg-white/95 dark:bg-slate-900/95 border border-[#DC2626]/50 dark:border-red-800 rounded-3xl p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-start gap-2.5 text-[#DC2626] dark:text-red-300">
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="text-base font-semibold leading-snug">
                    {t.errorTitle}
                  </p>
                  {matchErrorDetail && (
                    <p className="text-sm opacity-90">{matchErrorDetail}</p>
                  )}
                </div>
              </div>

              {waitlistError && (
                <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm">
                  {waitlistError}
                </div>
              )}

              {waitlistConfirmed && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-sm font-medium"
                >
                  <CheckCircle2
                    className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>{t.waitlistConfirmed}</span>
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleFindCircle}
                  className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>{globalT.retry}</span>
                </button>

                {!waitlistConfirmed && (
                  <button
                    type="button"
                    onClick={handleJoinWaitlist}
                    disabled={waitlistLoading}
                    className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {waitlistLoading && (
                      <Loader2
                        className="w-4 h-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>{t.joinWaitlistBtn}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-6 shadow-sm">
              {/* Section 1: Single-select language radio group */}
              <div className="space-y-2.5">
                <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                  {t.languageSectionLabel}
                </span>
                <div
                  role="radiogroup"
                  aria-label={t.languageSectionLabel}
                  className="flex flex-wrap gap-2"
                >
                  {LANGUAGE_OPTIONS.map((langOpt) => {
                    const selected = selectedLanguage === langOpt;
                    return (
                      <button
                        key={langOpt}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSelectedLanguage(langOpt)}
                        className={`min-h-[42px] px-4 py-2 rounded-full border text-sm font-semibold whitespace-nowrap transition-all ${
                          selected
                            ? 'chip-frangout-selected shadow-sm'
                            : 'bg-white dark:bg-slate-900/85 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100 hover:bg-[#FDF2F5] dark:hover:bg-slate-900'
                        }`}
                      >
                        {langOpt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Maximum activity budget slider + quick-select pills */}
              <div className="space-y-3 pt-3 border-t border-[#E5CED6]/70 dark:border-rose-900/50">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="frangout-budget-slider"
                    className="text-base font-semibold text-[#1A1A1A] dark:text-white"
                  >
                    {t.budgetSectionLabel}
                  </label>
                  <span className="text-base font-bold text-[#B81D52] dark:text-rose-400 tabular-nums">
                    {t.upToLabel} ₹{budgetMax.toLocaleString('en-IN')}
                  </span>
                </div>

                <input
                  id="frangout-budget-slider"
                  type="range"
                  min={200}
                  max={4000}
                  step={100}
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(Number(e.target.value))}
                  className="w-full accent-[#D92B6B] h-2 bg-[#FCE4EC] dark:bg-rose-950 rounded-lg cursor-pointer"
                />

                <div className="grid grid-cols-2 gap-2">
                  {BUDGET_QUICK_PILLS.map((pill) => {
                    const selected = budgetMax === pill.value;
                    return (
                      <button
                        key={pill.label}
                        type="button"
                        onClick={() => setBudgetMax(pill.value)}
                        className={`min-h-[42px] px-3 py-2 rounded-full border text-sm font-semibold tabular-nums whitespace-nowrap transition-all ${
                          selected
                            ? 'chip-frangout-selected shadow-sm'
                            : 'bg-white/85 dark:bg-slate-900/85 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100 hover:bg-white'
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={!selectedLanguage}
                onClick={handleFindCircle}
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {t.findCircleBtn}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
