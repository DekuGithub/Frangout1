import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  IndianRupee,
  Languages,
  Loader2,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  DELHI_NEIGHBOURHOOD_CARDS,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  TRAVEL_TOLERANCE_OPTIONS,
} from '../i18n/translations';
import {
  computeAttendanceStats,
  formatMaskedPhone,
} from '../lib/attendanceStats';
import {
  deleteSafetyReport,
  fetchUserRsvps,
  fetchUserSafetyReports,
  normalizeSafetyReportStatus,
  uploadProfilePhoto,
  upsertUserProfile,
} from '../lib/frangoutApi';
import type {
  CircleMatch,
  Language,
  MeetupHistoryEntry,
  RsvpRecord,
  SafetyReportRecord,
  UserProfile,
} from '../types/frangout';
import { SilkWaveBackdrop } from './SilkWaveBackdrop';

interface ProfileScreenProps {
  user: UserProfile;
  language: Language;
  isOffline: boolean;
  simulatedPaused: boolean;
  sessionMeetups: MeetupHistoryEntry[];
  activeRsvp: RsvpRecord | null;
  availableCircles?: CircleMatch[];
  sessionSafetyReports?: SafetyReportRecord[];
  safetyReportRefreshKey?: number;
  onSafetyReportDeleted?: (reportId: string) => void;
  onUserUpdated: (user: UserProfile) => void;
  onSignOut: () => void;
}

export function ProfileScreen({
  user,
  language,
  isOffline,
  simulatedPaused,
  sessionMeetups,
  activeRsvp,
  availableCircles = [],
  sessionSafetyReports = [],
  safetyReportRefreshKey = 0,
  onSafetyReportDeleted,
  onUserUpdated,
  onSignOut,
}: ProfileScreenProps) {
  const t = TRANSLATIONS[language].profile;
  const onboardT = TRANSLATIONS[language].onboarding;
  const globalT = TRANSLATIONS[language];

  const [neighbourhood, setNeighbourhood] = useState(user.neighbourhood);
  const [travelTolerance, setTravelTolerance] = useState(user.travel_tolerance);
  const [availability, setAvailability] = useState<string[]>(user.availability);
  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    user.languages?.[0] || 'English/Hindi'
  );
  const [budgetMax, setBudgetMax] = useState<number>(user.budget_max);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [langSaving, setLangSaving] = useState(false);
  const [langToast, setLangToast] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoToast, setPhotoToast] = useState<string | null>(null);

  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [rsvpsLoading, setRsvpsLoading] = useState(false);
  const [rsvpsError, setRsvpsError] = useState<string | null>(null);

  const [safetyReports, setSafetyReports] = useState<SafetyReportRecord[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);
  const [deleteToast, setDeleteToast] = useState<string | null>(null);

  useEffect(() => {
    if (user.languages?.[0]) {
      setSelectedLanguage(user.languages[0]);
    }
  }, [user.languages]);

  useEffect(() => {
    if (user.id.startsWith('preview-')) {
      setRsvps(activeRsvp ? [activeRsvp] : []);
      setRsvpsLoading(false);
      setRsvpsError(null);
      return;
    }

    let active = true;
    const loadRsvps = async () => {
      setRsvpsLoading(true);
      setRsvpsError(null);
      try {
        const list = await fetchUserRsvps(user.id, isOffline);
        if (active) {
          setRsvps(list);
        }
      } catch (err) {
        if (active) {
          setRsvpsError(
            err instanceof Error ? err.message : 'Unable to load RSVP history.'
          );
        }
      } finally {
        if (active) setRsvpsLoading(false);
      }
    };
    loadRsvps();
    return () => {
      active = false;
    };
  }, [
    user.id,
    isOffline,
    activeRsvp?.id,
    activeRsvp?.status,
    activeRsvp?.first_meeting_attended,
    activeRsvp?.second_meeting_confirmed,
    activeRsvp?.meeting_number,
  ]);

  const loadSafetyReports = useCallback(async () => {
    if (user.id.startsWith('preview-')) {
      setSafetyReports([]);
      setReportsLoading(false);
      setReportsError(null);
      return;
    }

    setReportsLoading(true);
    setReportsError(null);
    setDeleteToast(null);
    try {
      const list = await fetchUserSafetyReports(user.id, user.phone, isOffline);
      setSafetyReports(list);
    } catch (err) {
      setReportsError(
        err instanceof Error ? err.message : 'Unable to load safety reports.'
      );
    } finally {
      setReportsLoading(false);
    }
  }, [user.id, user.phone, isOffline]);

  const handleDeleteReport = async (reportId: string) => {
    setReportsError(null);
    setDeleteToast(null);
    setDeletingReportId(reportId);

    try {
      if (
        !user.id.startsWith('preview-') &&
        !reportId.startsWith('preview-report-')
      ) {
        await deleteSafetyReport(reportId, user.id, isOffline);
      }
      setSafetyReports((prev) => prev.filter((item) => item.id !== reportId));
      onSafetyReportDeleted?.(reportId);
      setConfirmDeleteId(null);
      setDeleteToast(t.reportDeletedToast);
    } catch (err) {
      setReportsError(
        err instanceof Error ? err.message : 'Unable to delete safety report.'
      );
    } finally {
      setDeletingReportId(null);
    }
  };

  useEffect(() => {
    loadSafetyReports();
  }, [loadSafetyReports, safetyReportRefreshKey]);

  const mergedSafetyReports = useMemo(() => {
    const circleTitleById = new Map<string, string>();
    for (const c of availableCircles) {
      circleTitleById.set(c.id, c.title);
    }

    const byId = new Map<string, SafetyReportRecord>();
    for (const item of safetyReports) {
      byId.set(item.id, item);
    }
    for (const sessionItem of sessionSafetyReports) {
      if (!byId.has(sessionItem.id)) {
        byId.set(sessionItem.id, sessionItem);
      }
    }

    return Array.from(byId.values())
      .map((item) => ({
        ...item,
        circle_title:
          item.circle_title ||
          (item.circle_id ? circleTitleById.get(item.circle_id) ?? null : null),
      }))
      .sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
  }, [safetyReports, sessionSafetyReports, availableCircles]);

  const stats = useMemo(() => {
    const mergedRsvps =
      activeRsvp && !rsvps.some((r) => r.id === activeRsvp.id)
        ? [...rsvps, activeRsvp]
        : rsvps.map((r) => (activeRsvp && r.id === activeRsvp.id ? activeRsvp : r));

    return computeAttendanceStats(mergedRsvps, sessionMeetups);
  }, [rsvps, activeRsvp, sessionMeetups]);

  const toggleItem = (
    list: string[],
    setter: (next: string[]) => void,
    item: string
  ) => {
    setter(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item]
    );
  };

  const handleLanguageSelect = async (langOpt: string) => {
    if (langOpt === selectedLanguage || langSaving) return;

    const previousLang = selectedLanguage;
    setSelectedLanguage(langOpt);
    setSaveError(null);
    setLangToast(null);
    setLangSaving(true);

    try {
      if (user.id.startsWith('preview-')) {
        onUserUpdated({
          ...user,
          languages: [langOpt],
        });
      } else {
        const updated = await upsertUserProfile(
          {
            ...user,
            languages: [langOpt],
          },
          isOffline
        );
        onUserUpdated(updated);
      }
      setLangToast(t.languageUpdatedToast);
    } catch (err) {
      setSelectedLanguage(previousLang);
      setSaveError(
        err instanceof Error ? err.message : 'Unable to update language.'
      );
    } finally {
      setLangSaving(false);
    }
  };

  const handlePhotoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setPhotoError(null);
    setPhotoToast(null);
    setPhotoUploading(true);
    try {
      const result = await uploadProfilePhoto(file, user.id, isOffline);
      onUserUpdated({
        ...user,
        ...(result.user ?? {}),
        profile_photo_url: result.photoUrl,
        avatar_url: result.photoUrl,
      });
      setPhotoToast(t.photoUpdatedToast);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Unable to upload profile picture.'
      );
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveSuccess(null);
    setLangToast(null);

    if (availability.length === 0) {
      setSaveError('Select at least 1 availability slot.');
      return;
    }

    setSaving(true);
    try {
      const updated = await upsertUserProfile(
        {
          ...user,
          neighbourhood,
          travel_tolerance: travelTolerance,
          availability,
          languages: [selectedLanguage],
          budget_max: budgetMax,
        },
        isOffline
      );
      onUserUpdated(updated);
      setSaveSuccess(t.savedSuccess);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const effectiveNoShows = simulatedPaused ? 2 : user.no_show_count;
  const isPaused = simulatedPaused || user.is_paused || user.no_show_count >= 2;
  const maskedPhone = formatMaskedPhone(user.phone);
  const preferredLanguageDisplay =
    selectedLanguage || user.languages?.[0] || 'English/Hindi';
  const photoUrl = user.profile_photo_url || user.avatar_url || '';
  const userInitial = (user.name || 'F').trim().charAt(0).toUpperCase();

  // Circular SVG ring math (radius = 20, circumference = 2 * pi * 20 = 125.66)
  const ringRadius = 20;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset =
    ringCircumference - (stats.showUpPercentage / 100) * ringCircumference;

  return (
    <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
      <SilkWaveBackdrop />
      <div className="relative z-10 space-y-5">
        {/* User Summary Card */}
        <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-5 space-y-4 shadow-sm">
          {/* Circular 96x96 Profile Avatar & Update Picture Controls */}
          <div className="flex flex-col items-center text-center gap-2.5 pb-1">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoFileChange}
              className="hidden"
              aria-label={photoUrl ? t.updatePictureBtn : t.uploadPictureBtn}
            />

            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={photoUploading}
              aria-label={photoUrl ? t.updatePictureBtn : t.uploadPictureBtn}
              className="relative group rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B6B]"
            >
              <div className="w-24 h-24 rounded-full border-2 border-[#D92B6B] shadow-sm overflow-hidden bg-[#FCE4EC] dark:bg-rose-950/60 flex items-center justify-center">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={
                      user.name
                        ? `${user.name}'s profile picture`
                        : 'Your profile picture'
                    }
                    className="w-full h-full object-cover block"
                  />
                ) : user.name ? (
                  <span className="font-display text-3xl font-bold text-[#B81D52] dark:text-rose-300">
                    {userInitial}
                  </span>
                ) : (
                  <Camera
                    className="w-8 h-8 text-[#D92B6B]"
                    aria-hidden="true"
                  />
                )}
              </div>

              {!photoUploading && (
                <span className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#D92B6B] border-2 border-white dark:border-slate-900 text-white flex items-center justify-center shadow-xs">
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

            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={photoUploading}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E2C6D0] dark:border-rose-800 text-xs font-semibold text-[#B81D52] dark:text-rose-200 hover:bg-[#FCE4EC] transition-colors disabled:opacity-60 min-h-[34px]"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {photoUploading
                  ? t.uploadingPhoto
                  : photoUrl
                    ? t.updatePictureBtn
                    : t.uploadPictureBtn}
              </span>
            </button>

            <p className="text-[11px] text-[#6B5E62] dark:text-rose-200/75">
              {onboardT.photoPrivacyHint}
            </p>

            {photoToast && (
              <div
                role="status"
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-xs font-semibold"
              >
                <CheckCircle2
                  className="w-4 h-4 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>{photoToast}</span>
              </div>
            )}

            {photoError && (
              <div
                role="alert"
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-xs font-medium"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{photoError}</span>
              </div>
            )}
          </div>

          <div className="flex items-start justify-between gap-3 pt-2 border-t border-[#E5CED6]/70 dark:border-rose-900/50">
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white truncate">
                {user.name || 'Frangout Member'}
              </h1>
              <p className="text-sm font-semibold text-[#6B5E62] dark:text-rose-200/85 tabular-nums mt-0.5">
                {maskedPhone}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 ${
                isPaused
                  ? 'bg-red-50 dark:bg-red-950/40 border-[#DC2626]/40 text-[#DC2626] dark:text-red-300'
                  : 'bg-[#DCFCE7] dark:bg-emerald-950/50 border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300'
              }`}
            >
              {isPaused ? (
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldCheck
                  className="w-3.5 h-3.5 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
              )}
              <span>{isPaused ? t.statusPaused : t.statusActive}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 pt-3 border-t border-[#E5CED6]/70 dark:border-rose-900/50 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[#6B5E62] dark:text-rose-200/80">
                <MapPin
                  className="w-4 h-4 text-[#D92B6B] dark:text-rose-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{onboardT.neighbourhoodLabel}</span>
              </span>
              <span className="font-semibold text-[#1A1A1A] dark:text-white">
                {user.neighbourhood}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[#6B5E62] dark:text-rose-200/80">
                <Languages
                  className="w-4 h-4 text-[#D92B6B] dark:text-rose-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{t.preferredLanguageLabel}</span>
              </span>
              <span className="font-semibold text-[#1A1A1A] dark:text-white text-right">
                {preferredLanguageDisplay}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[#6B5E62] dark:text-rose-200/80">
                <IndianRupee
                  className="w-4 h-4 text-[#D92B6B] dark:text-rose-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{t.activityBudgetLabel}</span>
              </span>
              <span className="font-semibold text-[#1A1A1A] dark:text-white tabular-nums">
                {t.upToBudgetPrefix} ₹{user.budget_max.toLocaleString('en-IN')}
              </span>
            </div>

            {effectiveNoShows > 0 && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E5CED6]/40 dark:border-rose-900/40">
                <span className="text-[#6B5E62] dark:text-rose-200/80">
                  {t.reliabilityLabel}
                </span>
                <span className="font-bold text-[#DC2626] dark:text-red-400 tabular-nums">
                  {effectiveNoShows} / 2 {t.noShowsUnit}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Meetup Reliability & Attendance Stats Card (2-Column Metric Grid) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
              {t.reliabilityLabel}
            </h2>
            {rsvpsLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A2846] dark:text-rose-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>{t.syncingStats}</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Card 1: Successful Meetups */}
            <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-4 flex flex-col justify-between gap-2 shadow-sm">
              <p className="font-display text-3xl font-extrabold text-[#B81D52] dark:text-rose-400 tabular-nums leading-tight">
                {stats.successfulMeetups} / {stats.totalMeetups}
              </p>
              <p className="text-sm font-medium text-[#6B5E62] dark:text-rose-200/85 leading-snug">
                {t.successfulMeetupsLabel}
              </p>
            </div>

            {/* Card 2: Show-Up Rate */}
            <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-4 flex flex-col justify-between gap-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="font-display text-3xl font-extrabold text-[#1A1A1A] dark:text-white tabular-nums leading-tight">
                  {stats.showUpPercentage}%
                </p>
                <svg
                  viewBox="0 0 48 48"
                  className="w-11 h-11 shrink-0 -rotate-90"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id="frangoutShowUpGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#D92B6B" />
                      <stop offset="100%" stopColor="#B81D52" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="24"
                    cy="24"
                    r={ringRadius}
                    fill="none"
                    stroke="#FCE4EC"
                    strokeWidth="5"
                    className="dark:stroke-rose-950"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#frangoutShowUpGradient)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringDashOffset}
                  />
                </svg>
              </div>

              <div className="space-y-1.5">
                <svg
                  viewBox="0 0 100 6"
                  preserveAspectRatio="none"
                  className="w-full h-1.5 rounded-full overflow-hidden block"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id="frangoutBarGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#D92B6B" />
                      <stop offset="100%" stopColor="#B81D52" />
                    </linearGradient>
                  </defs>
                  <rect
                    x="0"
                    y="0"
                    width="100"
                    height="6"
                    rx="3"
                    fill="#FCE4EC"
                    className="dark:fill-rose-950"
                  />
                  {stats.showUpPercentage > 0 && (
                    <rect
                      x="0"
                      y="0"
                      width={stats.showUpPercentage}
                      height="6"
                      rx="3"
                      fill="url(#frangoutBarGradient)"
                    />
                  )}
                </svg>
                <p className="text-xs font-medium text-[#6B5E62] dark:text-rose-200/85 leading-snug">
                  {t.showUpRateLabel}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Meetup History List */}
        <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
              {t.meetupHistoryTitle}
            </h2>
            {stats.history.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E5CED6] dark:border-rose-800 text-xs font-semibold text-[#8A2846] dark:text-rose-200 tabular-nums">
                {stats.history.length}
              </span>
            )}
          </div>

          {rsvpsLoading && stats.history.length === 0 && (
            <div className="flex items-center gap-2 py-2 text-sm text-[#6B5E62] dark:text-rose-200/80">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{globalT.loading}</span>
            </div>
          )}

          {rsvpsError && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{rsvpsError}</span>
            </div>
          )}

          {!rsvpsLoading && !rsvpsError && stats.history.length === 0 && (
            <p className="text-sm leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
              {t.noRsvpHistory}
            </p>
          )}

          {stats.history.length > 0 && (
            <ul className="divide-y divide-[#E5CED6]/70 dark:divide-rose-900/50">
              {stats.history.map((item) => {
                const isAttended = item.status === 'ATTENDED';
                const isNoShow = item.status === 'NO_SHOW';
                const titlePrefix =
                  language === 'hi'
                    ? `मीटअप #${item.meetingNumber}`
                    : `Meetup #${item.meetingNumber}`;
                const statusLabel = isAttended
                  ? t.statusAttended
                  : isNoShow
                    ? t.statusNoShow
                    : t.statusUpcoming;

                return (
                  <li key={item.key} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1A1A1A] dark:text-rose-50 leading-snug">
                        {titlePrefix} — {item.circleTitle}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold whitespace-nowrap shrink-0 ${
                          isAttended
                            ? 'bg-[#DCFCE7] dark:bg-emerald-950/50 border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300'
                            : isNoShow
                              ? 'bg-red-50 dark:bg-red-950/40 border-[#DC2626]/40 text-[#DC2626] dark:text-red-300'
                              : 'bg-[#FDF2F5] dark:bg-rose-950/60 border-[#E2C6D0] dark:border-rose-800 text-[#B81D52] dark:text-rose-200'
                        }`}
                      >
                        {!isAttended && !isNoShow && (
                          <Clock className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{statusLabel}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B5E62] dark:text-rose-200/80">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#D92B6B]" aria-hidden="true" />
                        <span>{item.venueName}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#D92B6B]" aria-hidden="true" />
                        <span>{item.meetupTime}</span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* My Safety Reports Tracker */}
        <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldAlert
                className="w-5 h-5 text-[#D92B6B] dark:text-rose-400 shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white truncate">
                {t.safetyReportsTitle}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FCE4EC] dark:bg-rose-950/70 text-[#B81D52] dark:text-rose-200 text-xs font-bold tabular-nums whitespace-nowrap">
                {mergedSafetyReports.length}{' '}
                {mergedSafetyReports.length === 1
                  ? t.reportsCountSingular
                  : t.reportsCountPlural}
              </span>
              <button
                type="button"
                onClick={loadSafetyReports}
                disabled={reportsLoading}
                aria-label={t.refreshReports}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#8A2846] dark:text-rose-300 hover:bg-[#FCE4EC] dark:hover:bg-rose-950/60 transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${reportsLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {reportsLoading && mergedSafetyReports.length === 0 && (
            <div className="flex items-center gap-2 py-2 text-sm text-[#6B5E62] dark:text-rose-200/80">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{t.syncingReports}</span>
            </div>
          )}

          {reportsError && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{reportsError}</span>
            </div>
          )}

          {deleteToast && (
            <div
              role="status"
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-xs font-semibold"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0 text-[#16A34A]"
                aria-hidden="true"
              />
              <span>{deleteToast}</span>
            </div>
          )}

          {!reportsLoading &&
            !reportsError &&
            mergedSafetyReports.length === 0 && (
              <p className="text-sm leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
                {t.noSafetyReports}
              </p>
            )}

          {mergedSafetyReports.length > 0 && (
            <div className="space-y-3">
              {mergedSafetyReports.map((report) => {
                const normalizedStatus = normalizeSafetyReportStatus(
                  report.status
                );
                const stageIndex =
                  normalizedStatus === 'RESOLVED'
                    ? 3
                    : normalizedStatus === 'REVIEWING'
                      ? 2
                      : 1;

                const formattedDate = report.created_at
                  ? new Intl.DateTimeFormat(
                      language === 'hi' ? 'hi-IN' : 'en-IN',
                      {
                        day: 'numeric',
                        month: 'short',
                        hour: 'numeric',
                        minute: '2-digit',
                      }
                    ).format(new Date(report.created_at))
                  : null;

                const statusNote =
                  normalizedStatus === 'RESOLVED'
                    ? t.noteResolved
                    : normalizedStatus === 'REVIEWING'
                      ? t.noteReviewing
                      : t.noteSubmitted;

                const isConfirmingDelete = confirmDeleteId === report.id;
                const isDeleting = deletingReportId === report.id;

                return (
                  <article
                    key={report.id}
                    className="bg-white dark:bg-slate-950/90 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-4 space-y-3.5"
                  >
                    {/* Header Row: Category Pill + Date + Top-Right Delete Action */}
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center flex-wrap gap-2 min-w-0">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FCE4EC] dark:bg-rose-950/70 text-[#B81D52] dark:text-rose-200 text-xs font-semibold">
                            {report.category}
                          </span>
                          {formattedDate && (
                            <span className="text-xs font-medium text-[#6B5E62] dark:text-rose-200/75 tabular-nums">
                              {formattedDate}
                            </span>
                          )}
                        </div>

                        {!isConfirmingDelete && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteToast(null);
                              setReportsError(null);
                              setConfirmDeleteId(report.id);
                            }}
                            disabled={Boolean(deletingReportId)}
                            aria-label={`${t.deleteReportBtn} ${report.category}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-full border border-[#E5CED6] dark:border-rose-800 text-xs font-semibold text-[#8A2846] dark:text-rose-200 hover:bg-[#FDF2F5] dark:hover:bg-rose-950/60 transition-colors shrink-0 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.deleteReportBtn}</span>
                          </button>
                        )}
                      </div>

                      {report.circle_title && (
                        <p className="text-xs font-semibold text-[#8A2846] dark:text-rose-300">
                          {report.circle_title}
                        </p>
                      )}
                    </div>

                    {/* Inline Delete Confirmation */}
                    {isConfirmingDelete && (
                      <div
                        role="alertdialog"
                        aria-label={t.deleteConfirmPrompt}
                        className="flex items-center justify-between gap-2 flex-wrap p-3 rounded-xl bg-[#FDF2F5] dark:bg-rose-950/50 border border-[#E5CED6] dark:border-rose-800"
                      >
                        <span className="text-xs font-semibold text-[#8A2846] dark:text-rose-200">
                          {t.deleteConfirmPrompt}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-3 py-1.5 min-h-[34px] rounded-full bg-white dark:bg-slate-900 border border-[#E5CED6] dark:border-rose-800 text-xs font-semibold text-[#3D3236] dark:text-rose-100 hover:bg-[#FCE4EC]/50 transition-colors disabled:opacity-50"
                          >
                            {t.cancelDeleteBtn}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDeleteReport(report.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors disabled:opacity-60"
                          >
                            {isDeleting ? (
                              <>
                                <Loader2
                                  className="w-3.5 h-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>{t.deletingReport}</span>
                              </>
                            ) : (
                              <span>{t.confirmDeleteBtn}</span>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Details Snippet */}
                    {report.details && (
                      <p className="text-sm text-[#3D3236] dark:text-rose-100/90 leading-relaxed">
                        {report.details}
                      </p>
                    )}

                    {/* 3-Stage Status Progress Bar */}
                    <div className="pt-1 space-y-2">
                      <div
                        className="flex items-center w-full"
                        role="progressbar"
                        aria-valuemin={1}
                        aria-valuemax={3}
                        aria-valuenow={stageIndex}
                        aria-label={`${report.category} report status: ${normalizedStatus}`}
                      >
                        {/* Step 1 Node: Submitted */}
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            stageIndex >= 1
                              ? 'bg-frangout-gradient text-white shadow-xs'
                              : 'bg-[#FCE4EC] dark:bg-rose-950 text-[#6B5E62]'
                          }`}
                        >
                          <Check
                            className="w-3.5 h-3.5 stroke-[2.5]"
                            aria-hidden="true"
                          />
                        </span>

                        {/* Line 1 -> 2 */}
                        <div
                          className={`flex-1 h-1 mx-1.5 rounded-full transition-colors ${
                            stageIndex >= 2
                              ? 'bg-frangout-gradient'
                              : 'bg-[#FCE4EC] dark:bg-rose-950'
                          }`}
                        />

                        {/* Step 2 Node: Reviewing */}
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold transition-colors ${
                            stageIndex >= 2
                              ? 'bg-frangout-gradient text-white shadow-xs'
                              : 'bg-[#FCE4EC] dark:bg-rose-950 border border-[#E5CED6] dark:border-rose-800 text-[#6B5E62] dark:text-rose-300/70'
                          }`}
                        >
                          {stageIndex >= 2 ? (
                            <Check
                              className="w-3.5 h-3.5 stroke-[2.5]"
                              aria-hidden="true"
                            />
                          ) : (
                            '2'
                          )}
                        </span>

                        {/* Line 2 -> 3 */}
                        <div
                          className={`flex-1 h-1 mx-1.5 rounded-full transition-colors ${
                            stageIndex >= 3
                              ? 'bg-frangout-gradient'
                              : 'bg-[#FCE4EC] dark:bg-rose-950'
                          }`}
                        />

                        {/* Step 3 Node: Resolved */}
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[11px] font-bold transition-colors ${
                            stageIndex >= 3
                              ? 'bg-frangout-gradient text-white shadow-xs'
                              : 'bg-[#FCE4EC] dark:bg-rose-950 border border-[#E5CED6] dark:border-rose-800 text-[#6B5E62] dark:text-rose-300/70'
                          }`}
                        >
                          {stageIndex >= 3 ? (
                            <Check
                              className="w-3.5 h-3.5 stroke-[2.5]"
                              aria-hidden="true"
                            />
                          ) : (
                            '3'
                          )}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 text-[11px] font-semibold">
                        <span
                          className={`text-left ${
                            stageIndex >= 1
                              ? 'text-[#B81D52] dark:text-rose-300'
                              : 'text-[#6B5E62] dark:text-rose-300/60'
                          }`}
                        >
                          {t.statusSubmitted}
                        </span>
                        <span
                          className={`text-center ${
                            stageIndex >= 2
                              ? 'text-[#B81D52] dark:text-rose-300'
                              : 'text-[#6B5E62] dark:text-rose-300/60'
                          }`}
                        >
                          {t.statusReviewing}
                        </span>
                        <span
                          className={`text-right ${
                            stageIndex >= 3
                              ? 'text-[#B81D52] dark:text-rose-300'
                              : 'text-[#6B5E62] dark:text-rose-300/60'
                          }`}
                        >
                          {t.statusResolved}
                        </span>
                      </div>

                      <div
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium ${
                          normalizedStatus === 'RESOLVED'
                            ? 'bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300'
                            : 'bg-[#FDF2F5] dark:bg-rose-950/40 border border-[#E5CED6]/70 dark:border-rose-900/50 text-[#8A2846] dark:text-rose-200'
                        }`}
                      >
                        {normalizedStatus === 'RESOLVED' ? (
                          <CheckCircle2
                            className="w-4 h-4 shrink-0 text-[#16A34A]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Clock
                            className="w-4 h-4 shrink-0 text-[#D92B6B]"
                            aria-hidden="true"
                          />
                        )}
                        <span>{statusNote}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Preferences Form */}
        <form
          onSubmit={handleSave}
          className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-2xl p-5 space-y-5 shadow-sm"
        >
          <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
            {t.editPreferences}
          </h2>

          {saveError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
            >
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{saveError}</span>
            </div>
          )}

          {saveSuccess && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-sm"
            >
              <CheckCircle2
                className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]"
                aria-hidden="true"
              />
              <span>{saveSuccess}</span>
            </div>
          )}

          <div className="space-y-2">
            <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
              {onboardT.neighbourhoodLabel}
            </span>
            <div className="space-y-2">
              {DELHI_NEIGHBOURHOOD_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setNeighbourhood(card.id)}
                  className={`w-full px-4 py-3 rounded-2xl border text-left transition-all ${
                    neighbourhood === card.id
                      ? 'chip-frangout-selected shadow-sm'
                      : 'bg-white/85 dark:bg-slate-900 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100'
                  }`}
                >
                  <div className="text-sm font-semibold">{card.title}</div>
                  <div
                    className={`text-xs ${
                      neighbourhood === card.id
                        ? 'text-white/90'
                        : 'text-[#6B5E62] dark:text-rose-200/75'
                    }`}
                  >
                    {card.areas}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
              {onboardT.travelSubLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TRAVEL_TOLERANCE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setTravelTolerance(opt)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-full border text-sm font-semibold tabular-nums transition-all ${
                    travelTolerance === opt
                      ? 'chip-frangout-selected shadow-sm'
                      : 'bg-white/85 dark:bg-slate-900 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
              {onboardT.availabilityLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {AVAILABILITY_OPTIONS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleItem(availability, setAvailability, slot)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-full border text-sm font-semibold transition-all ${
                    availability.includes(slot)
                      ? 'chip-frangout-selected shadow-sm'
                      : 'bg-white/85 dark:bg-slate-900 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                {onboardT.languageSectionLabel}
              </span>
              {langSaving && (
                <Loader2
                  className="w-4 h-4 animate-spin text-[#D92B6B]"
                  aria-hidden="true"
                />
              )}
            </div>
            <div
              role="radiogroup"
              aria-label={onboardT.languageSectionLabel}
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
                    disabled={langSaving || saving}
                    onClick={() => handleLanguageSelect(langOpt)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full border text-sm font-semibold whitespace-nowrap transition-all disabled:opacity-70 ${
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
            {langToast && (
              <div
                role="status"
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-xs font-semibold"
              >
                <CheckCircle2
                  className="w-4 h-4 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>{langToast}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-[#1A1A1A] dark:text-white">
                {onboardT.budgetSectionLabel}
              </span>
              <span className="text-sm font-bold text-[#B81D52] dark:text-rose-400 tabular-nums">
                ₹{budgetMax.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={4000}
              step={100}
              value={budgetMax}
              onChange={(e) => setBudgetMax(Number(e.target.value))}
              className="w-full accent-[#D92B6B] h-2 bg-[#FCE4EC] dark:bg-rose-950 rounded-lg cursor-pointer"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>{globalT.loading}</span>
              </>
            ) : (
              <span>{t.savePreferences}</span>
            )}
          </button>
        </form>

        <button
          type="button"
          onClick={onSignOut}
          className="btn-frangout-secondary w-full min-h-[48px] px-4 py-3 text-base font-semibold flex items-center justify-center gap-2"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{t.signOut}</span>
        </button>
      </div>
    </section>
  );
}
