import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SAFETY_CATEGORIES, TRANSLATIONS } from '../i18n/translations';
import { submitSafetyReport } from '../lib/frangoutApi';
import type { Language, SafetyReportRecord } from '../types/frangout';

interface SafetyReportModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
  userPhone?: string;
  circleId?: string | null;
  circleTitle?: string | null;
  language: Language;
  isOffline: boolean;
  onReportSubmitted?: (report: SafetyReportRecord) => void;
  onViewInProfile?: () => void;
}

export function SafetyReportModal({
  open,
  onClose,
  userId,
  userPhone,
  circleId,
  circleTitle,
  language,
  isOffline,
  onReportSubmitted,
  onViewInProfile,
}: SafetyReportModalProps) {
  const t = TRANSLATIONS[language].feedback;

  const [category, setCategory] = useState<string>(SAFETY_CATEGORIES[0]);
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCategory(SAFETY_CATEGORIES[0]);
      setDetails('');
      setError(null);
      setLoading(false);
      setSubmitted(false);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading || submitted) return;
    setError(null);
    setLoading(true);

    try {
      let saved: SafetyReportRecord;
      if (userId.startsWith('preview-')) {
        saved = {
          id: `preview-report-${Date.now()}`,
          reporter_id: userId,
          user_id: userId,
          user_phone: userPhone ?? null,
          circle_id: circleId ?? null,
          circle_title: circleTitle ?? null,
          category,
          details: details.trim(),
          status: 'SUBMITTED',
          created_at: new Date().toISOString(),
        };
      } else {
        saved = await submitSafetyReport(
          {
            reporter_id: userId,
            user_id: userId,
            user_phone: userPhone ?? null,
            circle_id: circleId ?? null,
            circle_title: circleTitle ?? null,
            category,
            details,
          },
          isOffline
        );
      }
      onReportSubmitted?.(saved);
      setDetails('');
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit safety report.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.safetyTitle}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] max-h-[85vh] bg-white dark:bg-slate-900 border border-[#E5CED6] dark:border-rose-900/60 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-xl"
      >
        <div className="px-5 py-4 border-b border-[#E5CED6]/70 dark:border-rose-900/50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#166534] dark:text-emerald-300">
            <ShieldCheck
              className="w-4 h-4 shrink-0 text-[#16A34A]"
              aria-hidden="true"
            />
            <span>{t.safetyTitle}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close safety modal"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#6B5E62] dark:text-rose-200 hover:bg-[#FDF2F5] dark:hover:bg-rose-950/50"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div
            role="status"
            className="p-6 overflow-y-auto flex flex-col items-center text-center space-y-4"
          >
            <div className="w-14 h-14 rounded-full bg-[#DCFCE7] dark:bg-emerald-950/60 border-2 border-[#86EFAC] dark:border-emerald-700 flex items-center justify-center shadow-xs">
              <CheckCircle2
                className="w-8 h-8 text-[#16A34A]"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white text-balance">
                {t.reportAcknowledgedTitle}
              </h2>
              <p className="text-sm text-[#6B5E62] dark:text-rose-200/85 leading-relaxed">
                {t.reportAcknowledgedSubtext}
              </p>
            </div>

            <div className="w-full space-y-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold"
              >
                {t.doneBtn}
              </button>

              {onViewInProfile && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewInProfile();
                  }}
                  className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold"
                >
                  {t.viewInProfileBtn}
                </button>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
            <p className="text-sm text-[#6B5E62] dark:text-rose-200/80 leading-relaxed">
              {t.safetySubtitle}
            </p>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
              >
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <span className="block text-sm font-semibold text-[#1A1A1A] dark:text-white">
                {t.safetyCategoryLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                {SAFETY_CATEGORIES.map((cat) => {
                  const selected = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      disabled={loading}
                      onClick={() => setCategory(cat)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-full border text-sm font-semibold whitespace-nowrap transition-all disabled:opacity-60 ${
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
                htmlFor="modal-safety-details"
                className="block text-sm font-semibold text-[#1A1A1A] dark:text-white"
              >
                {t.safetyDetailsLabel}
              </label>
              <textarea
                id="modal-safety-details"
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={t.safetyDetailsPlaceholder}
                disabled={loading}
                className="w-full px-4 py-3 rounded-2xl border border-[#E5CED6] dark:border-rose-900/60 bg-white dark:bg-slate-950 text-base text-[#52464A] dark:text-white focus:outline-none focus:border-[#D92B6B]"
              />
            </div>

            <p className="text-xs text-[#6B5E62] dark:text-rose-200/75">
              {t.safetyConfidential}
            </p>

            {loading ? (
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
    </div>
  );
}
