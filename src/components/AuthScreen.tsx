import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import {
  isValidIndianMobile,
  requestPhoneOtp,
  verifyOtpAndUpsertUser,
} from '../lib/frangoutApi';
import type {
  AuthMode,
  AuthStep,
  Language,
  UserProfile,
} from '../types/frangout';
import { DelhiSkyline } from './DelhiSkyline';

interface AuthScreenProps {
  step: Extract<AuthStep, 'phone' | 'otp'>;
  mode: AuthMode;
  language: Language;
  isOffline: boolean;
  phone: string;
  onPhoneChange: (phone: string) => void;
  onAdvanceToOtp: () => void;
  quickFillSignal: number;
  quickFillPhone: string;
  quickFillOtp: string;
  onAuthenticated: (result: {
    user: UserProfile;
    hasActiveRsvp: boolean;
  }) => void;
}

const OTP_LENGTH = 6;

export function AuthScreen({
  step,
  mode,
  language,
  isOffline,
  phone,
  onPhoneChange,
  onAdvanceToOtp,
  quickFillSignal,
  quickFillPhone,
  quickFillOtp,
  onAuthenticated,
}: AuthScreenProps) {
  const t = TRANSLATIONS[language].auth;
  const globalT = TRANSLATIONS[language];

  const [otpDigits, setOtpDigits] = useState<string[]>(
    Array(OTP_LENGTH).fill('')
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    setError(null);
    setStatusMessage(null);
    if (step === 'otp') {
      setSecondsLeft(60);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 40);
    }
  }, [step]);

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, secondsLeft]);

  useEffect(() => {
    if (quickFillSignal > 0) {
      onPhoneChange(quickFillPhone);
      setOtpDigits(quickFillOtp.slice(0, OTP_LENGTH).split(''));
      setError(null);
      setStatusMessage(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickFillSignal]);

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const digits = phone.replace(/\D/g, '');
    if (!isValidIndianMobile(digits)) {
      setError(t.phoneError);
      return;
    }

    setLoading(true);
    try {
      await requestPhoneOtp(digits, isOffline);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      onAdvanceToOtp();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const clean = rawValue.replace(/\D/g, '');
    setError(null);

    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, OTP_LENGTH - index).split('');
      setOtpDigits((prev) => {
        const next = [...prev];
        chars.forEach((ch, offset) => {
          next[index + offset] = ch;
        });
        return next;
      });
      const targetIdx = Math.min(index + chars.length, OTP_LENGTH - 1);
      inputRefs.current[targetIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (
    index: number,
    e: KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === 'Backspace') {
      if (otpDigits[index]) {
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, i) => {
      next[i] = ch;
    });
    setOtpDigits(next);
    setError(null);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleResendOtp = async () => {
    if (secondsLeft > 0 || resendLoading) return;
    setError(null);
    setStatusMessage(null);
    setResendLoading(true);
    try {
      await requestPhoneOtp(phone, isOffline);
      setSecondsLeft(60);
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setStatusMessage(t.otpResent);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to resend OTP.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    const code = otpDigits.join('');
    if (code !== '123456') {
      setError(t.invalidOtp);
      return;
    }

    setLoading(true);
    try {
      const result = await verifyOtpAndUpsertUser(phone, code, isOffline);
      onAuthenticated(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'phone') {
    return (
      <section className="bg-frangout-onboarding relative flex flex-col justify-between min-h-[calc(100vh-80px)] overflow-hidden">
        <div className="relative z-10 px-5 pt-8 pb-6 space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-[#B81D52] dark:text-rose-300">
              {mode === 'login' ? t.loginBadge : t.signupBadge}
            </p>
            <h1 className="font-display text-2xl font-bold leading-snug text-[#1A1A1A] dark:text-white text-balance">
              {t.phoneHeading}
            </h1>
          </div>

          <form
            onSubmit={handleSendOtp}
            noValidate
            className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm"
          >
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 dark:border-red-800 text-[#DC2626] dark:text-red-300 text-sm leading-snug"
              >
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="frangout-phone" className="sr-only">
                {t.phoneHeading}
              </label>
              <div className="flex items-center rounded-full border border-[#E5CED6] dark:border-rose-900/60 bg-white dark:bg-slate-950 focus-within:border-[#D92B6B] dark:focus-within:border-rose-400 transition-colors px-2">
                <span className="pl-3 pr-3 py-3 border-r border-[#E5CED6] dark:border-rose-900/50 text-base font-semibold text-[#52464A] dark:text-rose-100 tabular-nums select-none">
                  +91
                </span>
                <input
                  id="frangout-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => {
                    setError(null);
                    onPhoneChange(
                      e.target.value.replace(/\D/g, '').slice(0, 10)
                    );
                  }}
                  placeholder={t.phonePlaceholder}
                  disabled={loading}
                  autoFocus
                  className="w-full py-3 px-3.5 bg-transparent text-base text-[#52464A] dark:text-white placeholder:text-[#6B5E62]/60 dark:placeholder:text-rose-300/40 focus:outline-none tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2
                    className="w-5 h-5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>{globalT.loading}</span>
                </>
              ) : (
                <span>{t.sendOtp}</span>
              )}
            </button>
          </form>

          <p className="px-2 text-sm text-[#6B5E62] dark:text-rose-200/80 leading-relaxed text-center">
            {t.dpdpFooter}
          </p>
        </div>

        <DelhiSkyline />
      </section>
    );
  }

  return (
    <section className="bg-frangout-onboarding relative flex flex-col justify-between min-h-[calc(100vh-80px)] overflow-hidden">
      <div className="relative z-10 px-5 pt-8 pb-6 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold leading-snug text-[#1A1A1A] dark:text-white text-balance">
            {t.otpHeading}
          </h1>
          <p className="text-base text-[#6B5E62] dark:text-rose-200/80 tabular-nums">
            {t.otpSentTo} {phone}
          </p>
          <p className="text-sm text-[#B81D52] dark:text-rose-300 font-semibold tabular-nums">
            {t.pilotHint}
          </p>
        </div>

        <form
          onSubmit={handleVerifyOtp}
          noValidate
          className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 dark:border-red-800 text-[#DC2626] dark:text-red-300 text-sm leading-snug"
            >
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-sm"
            >
              <CheckCircle2
                className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]"
                aria-hidden="true"
              />
              <span>{statusMessage}</span>
            </div>
          )}

          <div
            className="grid grid-cols-6 gap-2"
            role="group"
            aria-label={t.otpHeading}
          >
            {otpDigits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                maxLength={1}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleDigitKeyDown(index, e)}
                onPaste={handleOtpPaste}
                disabled={loading}
                aria-label={`OTP digit ${index + 1}`}
                className="w-full h-12 rounded-2xl border border-[#E5CED6] dark:border-rose-900/60 bg-white dark:bg-slate-950 text-center text-lg font-bold text-[#52464A] dark:text-white focus:outline-none focus:border-[#D92B6B] dark:focus:border-rose-400 tabular-nums"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>{globalT.loading}</span>
              </>
            ) : (
              <span>{t.verifyOtp}</span>
            )}
          </button>

          <div className="flex items-center justify-between gap-3 pt-1 text-sm">
            {secondsLeft > 0 ? (
              <>
                <span className="text-[#6B5E62] dark:text-rose-200/80 tabular-nums">
                  {t.resendIn} {secondsLeft}s
                </span>
                <button
                  type="button"
                  onClick={() => setSecondsLeft(0)}
                  className="min-h-[36px] px-2 font-semibold text-[#8A2846] dark:text-rose-300 underline underline-offset-2 hover:text-[#B81D52]"
                >
                  {t.simulate60s}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resendLoading}
                className="min-h-[40px] px-2 font-semibold text-[#B81D52] dark:text-rose-300 underline underline-offset-2 flex items-center gap-1.5 disabled:opacity-60"
              >
                {resendLoading && (
                  <Loader2
                    className="w-4 h-4 animate-spin"
                    aria-hidden="true"
                  />
                )}
                <span>{t.resendOtp}</span>
              </button>
            )}
          </div>
        </form>
      </div>

      <DelhiSkyline />
    </section>
  );
}
