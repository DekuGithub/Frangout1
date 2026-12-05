import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { SAFETY_CATEGORIES, TRANSLATIONS } from '../i18n/translations';
import {
  submitHangoutFeedback,
  submitSafetyReport,
} from '../lib/frangoutApi';
import type {
  CircleMatch,
  Language,
  SafetyReportRecord,
  UserProfile,
} from '../types/frangout';
import { SilkWaveBackdrop } from './SilkWaveBackdrop';

interface FeedbackSafetyScreenProps {
  user: UserProfile;
  circle: CircleMatch | null;
  language: Language;
  isOffline: boolean;
  initialMode: 'feedback' | 'safety';
  onReportSubmitted?: (report: SafetyReportRecord) => void;
  onViewInProfile?: () => void;
}

export function FeedbackSafetyScreen({
  user,
  circle,
  language,
  isOffline,
  initialMode,
  onReportSubmitted,
  onViewInProfile,
}: FeedbackSafetyScreenProps) {
  const t = TRANSLATIONS[language].feedback;
  const globalT = TRANSLATIONS[language];

  const [mode, setMode] = useState<'feedback' | 'safety'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const [rating, setRating] = useState<number>(5);
  const [allShowedUp, setAllShowedUp] = useState<boolean>(true);
  const [wouldMeetAgain, setWouldMeetAgain] = useState<'yes' | 'maybe' | 'no'>(
    'yes'
  );
  const [notes, setNotes] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null);

  const [category, setCategory] = useState<string>(SAFETY_CATEGORIES[0]);
  const [details, setDetails] = useState('');
  const [safetyLoading, setSafetyLoading] = useState(false);
  const [safetySubmitted, setSafetySubmitted] = useState(false);
  const [safetyError, setSafetyError] = useState<string | null>(null);

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    setFeedbackSuccess(null);
    setFeedbackLoading(true);
    try {
      await submitHangoutFeedback(
        {
          user_id: user.id,
          circle_id: circle?.id ?? 'general-delhi-circle',
          rating,
          all_showed_up: allShowedUp,
          would_meet_again: wouldMeetAgain,
          notes,
        },
        isOffline
      );
      setFeedbackSuccess(t.feedbackSuccess);
      setNotes('');
    } catch (err) {
      setFeedbackError(
        err instanceof Error ? err.message : 'Unable to submit feedback.'
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleSafetySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (safetyLoading || safetySubmitted) return;
    setSafetyError(null);
    setSafetyLoading(true);

    try {
      let saved: SafetyReportRecord;
      if (user.id.startsWith('preview-')) {
        saved = {
          id: `preview-report-${Date.now()}`,
          reporter_id: user.id,
          user_id: user.id,
          user_phone: user.phone,
          circle_id: circle?.id ?? null,
          circle_title: circle?.title ?? null,
          category,
          details: details.trim(),
          status: 'SUBMITTED',
          created_at: new Date().toISOString(),
        };
      } else {
        saved = await submitSafetyReport(
          {
            reporter_id: user.id,
            user_id: user.id,
            user_phone: user.phone,
            circle_id: circle?.id ?? null,
            circle_title: circle?.title ?? null,
            category,
            details,
          },
          isOffline
        );
      }
      onReportSubmitted?.(saved);
      setDetails('');
      setSafetySubmitted(true);
    } catch (err) {
      setSafetyError(
        err instanceof Error ? err.message : 'Unable to submit report.'
      );
    } finally {
      setSafetyLoading(false);
    }
  };

  return (
    <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
      <SilkWaveBackdrop />
      <div className="relative z-10 space-y-5">
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-white/75 dark:bg-slate-900/80 border border-[#E2C6D0] dark:border-rose-900/60 rounded-full">
          <button
            type="button"
            onClick={() => setMode('feedback')}
            className={`min-h-[42px] px-3 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              mode === 'feedback'
                ? 'chip-frangout-selected shadow-sm'
                : 'text-[#3D3236] dark:text-rose-200 hover:text-[#1A1A1A]'
            }`}
          >
            {t.tabFeedback}
          </button>
          <button
            type="button"
            onClick={() => setMode('safety')}
            className={`min-h-[42px] px-3 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              mode === 'safety'
                ? 'chip-frangout-selected shadow-sm'
                : 'text-[#3D3236] dark:text-rose-200 hover:text-[#1A1A1A]'
            }`}
          >
            {t.tabSafety}
          </button>
        </div>

        {mode === 'feedback' ? (
          <form
            onSubmit={handleFeedbackSubmit}
            className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm"
          >
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
                {t.feedbackTitle}
              </h1>
              <p className="text-base text-[#6B5E62] dark:text-rose-200/80">
                {t.feedbackSubtitle}
              </p>
            </div>

            {feedbackError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
              >
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{feedbackError}</span>
              </div>
            )}

            {feedbackSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-sm"
              >
                <CheckCircle2
                  className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>{feedbackSuccess}</span>
              </div>
            )}

            <div className="space-y-2">
              <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.ratingLabel}
              </span>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = value <= rating;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} stars`}
                      className={`min-h-[44px] rounded-2xl border flex items-center justify-center transition-colors ${
                        active
                          ? 'bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FBBF24] text-[#FBBF24]'
                          : 'bg-white dark:bg-slate-950 border-[#E2C6D0] dark:border-rose-900/60 text-[#D98FA8]'
                      }`}
                    >
                      <Star
                        className={`w-5 h-5 ${active ? 'fill-[#FBBF24] text-[#FBBF24]' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.allShowedLabel}
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAllShowedUp(true)}
                  className={`min-h-[44px] px-4 py-2 rounded-full border text-base font-semibold transition-all ${
                    allShowedUp
                      ? 'chip-frangout-selected shadow-sm'
                      : 'bg-white/85 dark:bg-slate-950 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100'
                  }`}
                >
                  {t.yes}
                </button>
                <button
                  type="button"
                  onClick={() => setAllShowedUp(false)}
                  className={`min-h-[44px] px-4 py-2 rounded-full border text-base font-semibold transition-all ${
                    !allShowedUp
                      ? 'chip-frangout-selected shadow-sm'
                      : 'bg-white/85 dark:bg-slate-950 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100'
                  }`}
                >
                  {t.no}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.meetAgainLabel}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'yes', label: t.yes },
                    { id: 'maybe', label: t.maybe },
                    { id: 'no', label: t.no },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWouldMeetAgain(opt.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-full border text-base font-semibold transition-all ${
                      wouldMeetAgain === opt.id
                        ? 'chip-frangout-selected shadow-sm'
                        : 'bg-white/85 dark:bg-slate-950 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="feedback-notes"
                className="block text-base font-semibold text-[#1A1A1A] dark:text-white"
              >
                {t.notesLabel}
              </label>
              <textarea
                id="feedback-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.notesPlaceholder}
                disabled={feedbackLoading}
                className="w-full px-4 py-3 rounded-2xl border border-[#E5CED6] dark:border-rose-900/60 bg-white dark:bg-slate-950 text-base text-[#52464A] dark:text-white focus:outline-none focus:border-[#D92B6B]"
              />
            </div>

            <button
              type="submit"
              disabled={feedbackLoading}
              className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {feedbackLoading ? (
                <>
                  <Loader2
                    className="w-5 h-5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>{globalT.loading}</span>
                </>
              ) : (
                <span>{t.submitFeedback}</span>
              )}
            </button>
          </form>
        ) : safetySubmitted ? (
          <div
            role="status"
            className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center space-y-4"
          >
            <div className="w-14 h-14 rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border-2 border-[#86EFAC] dark:border-emerald-700 flex items-center justify-center shadow-xs">
              <CheckCircle2
                className="w-8 h-8 text-[#16A34A]"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white text-balance">
                {t.reportAcknowledgedTitle}
              </h1>
              <p className="text-sm text-[#6B5E62] dark:text-rose-200/85 leading-relaxed">
                {t.reportAcknowledgedSubtext}
              </p>
            </div>

            <div className="w-full space-y-2.5 pt-2">
              {onViewInProfile && (
                <button
                  type="button"
                  onClick={onViewInProfile}
                  className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold"
                >
                  {t.viewInProfileBtn}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSafetySubmitted(false);
                  setCategory(SAFETY_CATEGORIES[0]);
                  setDetails('');
                  setSafetyError(null);
                }}
                className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold"
              >
                {t.doneBtn}
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSafetySubmit}
            className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#166534] dark:text-emerald-300">
                <ShieldCheck
                  className="w-4 h-4 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>Frangout Trust &amp; Safety</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
                {t.safetyTitle}
              </h1>
              <p className="text-base text-[#6B5E62] dark:text-rose-200/80">
                {t.safetySubtitle}
              </p>
            </div>

            {safetyError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
              >
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{safetyError}</span>
              </div>
            )}

            <div className="space-y-2">
              <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.safetyCategoryLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                {SAFETY_CATEGORIES.map((cat) => {
                  const selected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      disabled={safetyLoading}
                      onClick={() => setCategory(cat)}
                      className={`min-h-[42px] px-4 py-2 rounded-full border text-sm font-semibold transition-all disabled:opacity-60 ${
                        selected
                          ? 'chip-frangout-selected shadow-sm'
                          : 'bg-white/85 dark:bg-slate-950 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100 hover:bg-[#FDF2F5]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="safety-details"
                className="block text-base font-semibold text-[#1A1A1A] dark:text-white"
              >
                {t.safetyDetailsLabel}
              </label>
              <textarea
                id="safety-details"
                rows={4}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={t.safetyDetailsPlaceholder}
                disabled={safetyLoading}
                className="w-full px-4 py-3 rounded-2xl border border-[#E5CED6] dark:border-rose-900/60 bg-white dark:bg-slate-950 text-base text-[#52464A] dark:text-white focus:outline-none focus:border-[#D92B6B]"
              />
            </div>

            <p className="text-sm text-[#6B5E62] dark:text-rose-200/75">
              {t.safetyConfidential}
            </p>

            {safetyLoading ? (
              <div
                role="status"
                className="w-full min-h-[48px] px-6 py-3 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E2C6D0] dark:border-rose-800 text-[#B81D52] dark:text-rose-200 text-base font-semibold flex items-center justify-center gap-2"
              >
                <Loader2
                  className="w-5 h-5 animate-spin text-[#D92B6B]"
                  aria-hidden="true"
                />
                <span>{t.submittingSafety}</span>
              </div>
            ) : (
              <button
                type="submit"
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2"
              >
                <span>{t.submitSafety}</span>
              </button>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
