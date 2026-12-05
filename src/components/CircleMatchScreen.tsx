import { useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  IndianRupee,
  Languages,
  Loader2,
  MapPin,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import delhiCafeImg from '../assets/images/delhi_cafe_interior_1796404959398.jpg';
import { TRANSLATIONS } from '../i18n/translations';
import {
  fetchAllActiveCircles,
  joinCircleWaitlist,
  requestAccountReactivation,
  submitHangoutFeedback,
  submitRsvpAction,
} from '../lib/frangoutApi';
import {
  getMeetingSession,
  TOTAL_CIRCLE_MEETINGS,
} from '../lib/meetingSchedule';
import type {
  CircleMatch,
  CircleScreenStep,
  Language,
  MeetupHistoryEntry,
  RsvpRecord,
  SafetyReportRecord,
  UserProfile,
} from '../types/frangout';
import { SafetyReportModal } from './SafetyReportModal';
import { SilkWaveBackdrop } from './SilkWaveBackdrop';

interface CircleMatchScreenProps {
  step: CircleScreenStep;
  onStepChange: (step: CircleScreenStep) => void;
  meetingNumber: number;
  onMeetingNumberChange: (nextNumber: number) => void;
  user: UserProfile;
  availableCircles: CircleMatch[];
  rejectedCircleIds: string[];
  currentCircleIndex: number;
  onAvailableCirclesChange: (circles: CircleMatch[]) => void;
  onRejectedCircleIdsChange: (ids: string[]) => void;
  onCurrentCircleIndexChange: (index: number) => void;
  circle: CircleMatch | null;
  rsvp: RsvpRecord | null;
  loading: boolean;
  error: string | null;
  language: Language;
  isOffline: boolean;
  simulatedEmptyMatch: boolean;
  simulatedPaused: boolean;
  onRefresh: () => void;
  onCircleChanged: (circle: CircleMatch | null) => void;
  onRsvpUpdated: (rsvp: RsvpRecord | null) => void;
  onUserUpdated: (user: UserProfile) => void;
  onClearSimulatedPaused: () => void;
  onGoToProfile: () => void;
  onUpsertSessionMeetup: (entry: MeetupHistoryEntry) => void;
  onRemoveSessionMeetup: (circleId: string, meetingNumber: number) => void;
  onReportSubmitted: (report: SafetyReportRecord) => void;
}

export function CircleMatchScreen({
  step,
  onStepChange,
  meetingNumber,
  onMeetingNumberChange,
  user,
  availableCircles,
  rejectedCircleIds,
  currentCircleIndex,
  onAvailableCirclesChange,
  onRejectedCircleIdsChange,
  onCurrentCircleIndexChange,
  circle,
  rsvp,
  loading,
  error,
  language,
  isOffline,
  simulatedEmptyMatch,
  simulatedPaused,
  onRefresh,
  onCircleChanged,
  onRsvpUpdated,
  onUserUpdated,
  onClearSimulatedPaused,
  onGoToProfile,
  onUpsertSessionMeetup,
  onRemoveSessionMeetup,
  onReportSubmitted,
}: CircleMatchScreenProps) {
  const t = TRANSLATIONS[language].circle;
  const onboardT = TRANSLATIONS[language].onboarding;
  const globalT = TRANSLATIONS[language];

  const [mutating, setMutating] = useState(false);
  const [findingNextCircle, setFindingNextCircle] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [cafeImgError, setCafeImgError] = useState(false);

  // Screen 9 commitment checkbox
  const [committed, setCommitted] = useState(false);

  // Screen 11 check-in toast
  const [arrivedToast, setArrivedToast] = useState(false);

  // Screen 12 post-meeting feedback
  const [welcomeRating, setWelcomeRating] = useState<number>(5);
  const [meetAgain, setMeetAgain] = useState<'yes' | 'no'>('yes');
  const [feedbackNotes, setFeedbackNotes] = useState('');

  // Screen 13 exit confirmation
  const [exitedCircle, setExitedCircle] = useState(false);

  // Screen 14 referral copied toast
  const [copiedToast, setCopiedToast] = useState(false);

  // Global Safety modal (Screens 8, 11, 12, 13)
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);

  // Waitlist state
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [waitlistConfirmed, setWaitlistConfirmed] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const effectiveNoShows = simulatedPaused ? 2 : user.no_show_count;
  const isAccountPaused =
    simulatedPaused || user.is_paused || user.no_show_count >= 2;

  const currentSession = getMeetingSession(meetingNumber, circle);
  const isAfterFinale = meetingNumber >= TOTAL_CIRCLE_MEETINGS;
  const nextMeetingNumber = isAfterFinale ? 1 : meetingNumber + 1;
  const nextSession = getMeetingSession(nextMeetingNumber, circle);
  const isRepeatSession = meetingNumber >= 2;

  const handleReactivate = async () => {
    setActionError(null);
    setActionSuccess(null);
    setMutating(true);
    try {
      if (simulatedPaused && user.no_show_count < 2 && !user.is_paused) {
        onClearSimulatedPaused();
        setActionSuccess(
          language === 'en'
            ? 'Attendance pledge recorded. Matching reactivated.'
            : 'उपस्थिति का वादा दर्ज हो गया। मैचिंग सक्रिय हो गई है।'
        );
        return;
      }
      const updatedUser = await requestAccountReactivation(user.id, isOffline);
      onClearSimulatedPaused();
      onUserUpdated(updatedUser);
      setActionSuccess(
        language === 'en'
          ? 'Attendance pledge saved. Your account is active again.'
          : 'उपस्थिति का वादा सहेजा गया। आपका खाता फिर से सक्रिय है।'
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Reactivation failed.'
      );
    } finally {
      setMutating(false);
    }
  };

  // Screen 7 -> "Not a fit"
  const handleNotAFit = async () => {
    if (!circle || findingNextCircle) return;
    setActionError(null);
    setActionSuccess(null);
    setFindingNextCircle(true);
    setMutating(true);

    const nextRejected = rejectedCircleIds.includes(circle.id)
      ? rejectedCircleIds
      : [...rejectedCircleIds, circle.id];
    onRejectedCircleIdsChange(nextRejected);

    try {
      const [queue] = await Promise.all([
        availableCircles.length > 0
          ? Promise.resolve(availableCircles)
          : fetchAllActiveCircles(user.neighbourhood, isOffline),
        new Promise<void>((resolve) => window.setTimeout(resolve, 300)),
      ]);

      if (availableCircles.length === 0 && queue.length > 0) {
        onAvailableCirclesChange(queue);
      }

      let nextIdx = -1;
      for (let i = currentCircleIndex + 1; i < queue.length; i++) {
        if (!nextRejected.includes(queue[i].id)) {
          nextIdx = i;
          break;
        }
      }
      if (nextIdx === -1) {
        nextIdx = queue.findIndex((c) => !nextRejected.includes(c.id));
      }

      if (nextIdx !== -1) {
        onCurrentCircleIndexChange(nextIdx);
        onCircleChanged(queue[nextIdx]);
        onRsvpUpdated(null);
        onMeetingNumberChange(1);
        onStepChange(7);
      } else {
        onCircleChanged(null);
        setWaitlistConfirmed(false);
        setWaitlistError(null);
        onStepChange('waitlist');
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to fetch another circle.'
      );
    } finally {
      setFindingNextCircle(false);
      setMutating(false);
    }
  };

  const handleResetAndBrowse = () => {
    onRejectedCircleIdsChange([]);
    setWaitlistConfirmed(false);
    setWaitlistError(null);
    setActionError(null);
    if (availableCircles.length > 0) {
      onCurrentCircleIndexChange(0);
      onCircleChanged(availableCircles[0]);
      onRsvpUpdated(null);
      onMeetingNumberChange(1);
      onStepChange(7);
    } else {
      onMeetingNumberChange(1);
      onStepChange(7);
      onRefresh();
    }
  };

  // Screen 9 -> "Confirm"
  const handleConfirmAttendance = async () => {
    if (!circle || !committed) return;
    setActionError(null);
    setActionSuccess(null);
    setMutating(true);

    try {
      const createdOrUpdated = await submitRsvpAction(
        {
          userId: user.id,
          circle,
          status: 'CONFIRMED',
          existingRsvpId: rsvp?.id,
          meeting_number: meetingNumber,
          venue_name: currentSession.venueExact,
          meetup_time: currentSession.dateTimeLabel,
          first_meeting_attended: false,
          ...(isRepeatSession ? { second_meeting_confirmed: true } : {}),
        },
        isOffline
      );
      onRsvpUpdated(createdOrUpdated);
      onUpsertSessionMeetup({
        key: `${circle.id}-m${meetingNumber}`,
        circleId: circle.id,
        circleTitle: circle.title,
        meetingNumber,
        venueName: currentSession.venueExact,
        meetupTime: currentSession.dateTimeLabel,
        status: 'CONFIRMED',
        updatedAt: new Date().toISOString(),
      });
      setCommitted(false);
      setArrivedToast(false);
      onStepChange(10);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to confirm attendance.'
      );
    } finally {
      setMutating(false);
    }
  };

  // Screen 10 -> "Cancel Reminder"
  const handleCancelReminder = async () => {
    if (!circle) return;
    setActionError(null);
    setActionSuccess(null);
    setMutating(true);

    try {
      const cancelled = await submitRsvpAction(
        {
          userId: user.id,
          circle,
          status: 'CANCELLED',
          existingRsvpId: rsvp?.id,
          meeting_number: meetingNumber,
          venue_name: currentSession.venueExact,
          meetup_time: currentSession.dateTimeLabel,
        },
        isOffline
      );
      onRsvpUpdated(cancelled);
      onRemoveSessionMeetup(circle.id, meetingNumber);
      setActionSuccess(t.reminderCancelledMsg);
      onStepChange(8);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to cancel reminder.'
      );
    } finally {
      setMutating(false);
    }
  };

  // Screen 11 -> "I've arrived"
  const handleIveArrived = async () => {
    if (!circle) return;
    setActionError(null);
    setMutating(true);

    try {
      const attended = await submitRsvpAction(
        {
          userId: user.id,
          circle,
          status: 'ATTENDED',
          existingRsvpId: rsvp?.id,
          meeting_number: meetingNumber,
          venue_name: currentSession.venueExact,
          meetup_time: currentSession.dateTimeLabel,
          first_meeting_attended: true,
        },
        isOffline
      );
      onRsvpUpdated(attended);
      onUpsertSessionMeetup({
        key: `${circle.id}-m${meetingNumber}`,
        circleId: circle.id,
        circleTitle: circle.title,
        meetingNumber,
        venueName: currentSession.venueExact,
        meetupTime: currentSession.dateTimeLabel,
        status: 'ATTENDED',
        updatedAt: new Date().toISOString(),
      });
      setArrivedToast(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to check in.'
      );
    } finally {
      setMutating(false);
    }
  };

  // Screen 12 -> Submit Post-Meeting Feedback
  const handleSubmitMeetingFeedback = async () => {
    if (!circle) return;
    setActionError(null);
    setMutating(true);

    try {
      await submitHangoutFeedback(
        {
          user_id: user.id,
          circle_id: circle.id,
          rating: welcomeRating,
          would_meet_again: meetAgain,
          notes: feedbackNotes,
        },
        isOffline
      );
      setFeedbackNotes('');
      setExitedCircle(false);
      onStepChange(13);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to submit feedback.'
      );
    } finally {
      setMutating(false);
    }
  };

  // Screen 13 -> "Confirm Next Meetup"
  const handleConfirmNextMeetup = async () => {
    if (!circle) return;
    setActionError(null);
    setMutating(true);

    try {
      const updated = await submitRsvpAction(
        {
          userId: user.id,
          circle,
          status: 'CONFIRMED',
          existingRsvpId: rsvp?.id,
          meeting_number: nextMeetingNumber,
          venue_name: nextSession.venueExact,
          meetup_time: nextSession.dateTimeLabel,
          first_meeting_attended: false,
          second_meeting_confirmed: true,
        },
        isOffline
      );
      if (
        rsvp?.first_meeting_attended ||
        rsvp?.status?.toUpperCase() === 'ATTENDED'
      ) {
        onUpsertSessionMeetup({
          key: `${circle.id}-m${meetingNumber}`,
          circleId: circle.id,
          circleTitle: circle.title,
          meetingNumber,
          venueName: currentSession.venueExact,
          meetupTime: currentSession.dateTimeLabel,
          status: 'ATTENDED',
          updatedAt: new Date().toISOString(),
        });
      }
      onUpsertSessionMeetup({
        key: `${circle.id}-m${nextMeetingNumber}`,
        circleId: circle.id,
        circleTitle: circle.title,
        meetingNumber: nextMeetingNumber,
        venueName: nextSession.venueExact,
        meetupTime: nextSession.dateTimeLabel,
        status: 'CONFIRMED',
        updatedAt: new Date().toISOString(),
      });
      onMeetingNumberChange(nextMeetingNumber);
      onRsvpUpdated(updated);
      setArrivedToast(false);
      setCopiedToast(false);
      onStepChange(14);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to confirm next meetup.'
      );
    } finally {
      setMutating(false);
    }
  };

  // Screen 13 -> "Decline / Exit Circle"
  const handleDeclineExit = async () => {
    if (!circle) return;
    setActionError(null);
    setMutating(true);

    try {
      const declined = await submitRsvpAction(
        {
          userId: user.id,
          circle,
          status: 'DECLINED',
          existingRsvpId: rsvp?.id,
          meeting_number: meetingNumber,
        },
        isOffline
      );
      onRsvpUpdated(declined);
      setExitedCircle(true);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to exit circle.'
      );
    } finally {
      setMutating(false);
    }
  };

  // Screen 14 -> "Invite a friend"
  const handleInviteFriend = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(t.referralMessage);
      } else {
        const el = document.createElement('textarea');
        el.value = t.referralMessage;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 3000);
    } catch {
      setCopiedToast(true);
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
          neighbourhood: user.neighbourhood,
          travel_tolerance: user.travel_tolerance,
          availability: user.availability,
          languages: user.languages,
          budget_max: user.budget_max,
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

  const renderCafeHeader = (altTitle: string) => (
    <div className="relative rounded-2xl overflow-hidden bg-[#FCE4EC] dark:bg-rose-950/60">
      {!cafeImgError ? (
        <img
          src={delhiCafeImg}
          alt={`Cozy Delhi cafe venue for ${altTitle}`}
          referrerPolicy="no-referrer"
          onError={() => setCafeImgError(true)}
          className="w-full h-36 object-cover object-center block"
        />
      ) : (
        <div className="w-full h-36 bg-gradient-to-br from-[#FCE4EC] via-[#F9DCE4] to-[#E05282] flex items-center justify-center">
          <Coffee className="w-10 h-10 text-[#B81D52]" aria-hidden="true" />
        </div>
      )}
    </div>
  );

  const meetupBadgeLabel = (num: number, finale: boolean) => {
    if (language === 'hi') {
      return finale
        ? `मीटअप #${num} · ${t.finaleBadge}`
        : `मीटअप #${num} · ${t.sameGroupLabel}`;
    }
    return finale
      ? `Meetup #${num} · ${t.finaleBadge}`
      : `Meetup #${num} • ${t.sameGroupLabel}`;
  };

  const meetupOfTotalLabel = (num: number) =>
    language === 'hi'
      ? `मीटअप #${num} / ${TOTAL_CIRCLE_MEETINGS}`
      : `Meetup #${num} of ${TOTAL_CIRCLE_MEETINGS}`;

  if (loading) {
    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-16 flex flex-col items-center justify-center gap-3 text-center overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2
            className="w-7 h-7 animate-spin text-[#D92B6B] dark:text-rose-400"
            aria-hidden="true"
          />
          <p className="text-base font-medium text-[#6B5E62] dark:text-rose-200/80">
            {globalT.loading}
          </p>
        </div>
      </section>
    );
  }

  // Account Paused (2 No-Shows)
  if (isAccountPaused) {
    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#DC2626] dark:text-red-400">
            <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.pausedBadge}</span>
          </div>

          <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white text-balance">
            {t.pausedTitle}
          </h1>

          <p className="text-base leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
            {t.pausedBody}
          </p>

          <div className="flex items-center justify-between py-3 border-y border-[#E5CED6]/70 dark:border-rose-900/50">
            <span className="text-base font-medium text-[#1A1A1A] dark:text-rose-100">
              {t.noShowLabel}
            </span>
            <span className="text-lg font-bold text-[#DC2626] dark:text-red-400 tabular-nums">
              {effectiveNoShows} / 2
            </span>
          </div>

          {actionError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
            >
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{actionError}</span>
            </div>
          )}

          <div className="space-y-2 pt-1">
            <h2 className="text-base font-semibold text-[#1A1A1A] dark:text-white">
              {t.pledgeTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
              {t.pledgeBody}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReactivate}
            disabled={mutating}
            className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {mutating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                <span>{globalT.loading}</span>
              </>
            ) : (
              <span>{t.pledgeButton}</span>
            )}
          </button>
        </div>
      </section>
    );
  }

  // Empty Match / Waitlist Screen
  if (simulatedEmptyMatch || step === 'waitlist' || (!error && !circle)) {
    const hasExhaustedQueue =
      !simulatedEmptyMatch &&
      rejectedCircleIds.length > 0 &&
      availableCircles.length > 0;

    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-4 shadow-sm">
          <p className="text-sm font-semibold text-[#B81D52] dark:text-rose-400">
            {t.kicker}
          </p>
          <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white text-balance">
            {hasExhaustedQueue ? t.noMoreCirclesTitle : t.emptyTitle}
          </h1>
          <p className="text-base leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
            {hasExhaustedQueue ? t.noMoreCirclesBody : t.emptyBody}
          </p>

          <div className="py-3 border-y border-[#E5CED6]/70 dark:border-rose-900/50 text-sm text-[#6B5E62] dark:text-rose-200/80 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{user.neighbourhood}</span>
            <span aria-hidden="true">·</span>
            <span>{user.travel_tolerance}</span>
          </div>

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
              <span>{onboardT.waitlistConfirmed}</span>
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
                <span>{onboardT.joinWaitlistBtn}</span>
              )}
            </button>
          )}

          <div className="flex flex-col gap-2.5">
            {hasExhaustedQueue ? (
              <button
                type="button"
                onClick={handleResetAndBrowse}
                className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{t.resetBrowseBtn}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetAndBrowse}
                className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{t.refreshMatch}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onGoToProfile}
              className="w-full min-h-[40px] px-4 py-2 text-sm font-semibold text-[#8A2846] dark:text-rose-300 hover:underline"
            >
              {t.adjustPrefs}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (error || !circle) {
    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div
          role="alert"
          className="relative z-10 bg-white/95 dark:bg-slate-900/95 border border-[#DC2626]/50 dark:border-red-800 rounded-3xl p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-start gap-2.5 text-[#DC2626] dark:text-red-300">
            <AlertCircle
              className="w-5 h-5 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-base font-medium leading-snug">
              {error || onboardT.errorTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="btn-frangout-primary min-h-[44px] px-5 py-2 text-sm font-semibold inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{globalT.retry}</span>
          </button>
        </div>
      </section>
    );
  }

  // Screen 7: Matching / Circle Card
  if (step === 7) {
    const totalOptions = Math.max(availableCircles.length, 1);
    const activeIdxInQueue = availableCircles.findIndex(
      (c) => c.id === circle.id
    );
    const optionNumber =
      activeIdxInQueue >= 0
        ? activeIdxInQueue + 1
        : Math.min(totalOptions, Math.max(1, currentCircleIndex + 1));
    const optionCounterLabel =
      language === 'hi'
        ? `विकल्प ${optionNumber}/${totalOptions} · ${circle.neighbourhood}`
        : `Option ${optionNumber} of ${totalOptions} in ${circle.neighbourhood}`;

    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h1 className="font-display text-2xl font-bold leading-snug text-[#1A1A1A] dark:text-white text-balance">
              {t.screen7Heading}
            </h1>
            <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 border border-[#E5CED6] dark:border-rose-800 text-xs font-semibold text-[#8A2846] dark:text-rose-200 whitespace-nowrap tabular-nums">
              {optionCounterLabel}
            </span>
          </div>

          {actionError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
            >
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{actionError}</span>
            </div>
          )}

          {findingNextCircle ? (
            <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl px-5 py-16 flex flex-col items-center justify-center gap-3 text-center shadow-sm">
              <Loader2
                className="w-8 h-8 animate-spin text-[#D92B6B] dark:text-rose-400"
                aria-hidden="true"
              />
              <p className="text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.findingAnotherCircle}
              </p>
            </div>
          ) : (
            <article className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-4 space-y-4 shadow-sm">
              {renderCafeHeader(circle.title)}

              <div className="px-1 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-xl font-bold text-[#B81D52] dark:text-rose-400 leading-snug">
                    {circle.title}
                  </h2>
                  <span className="px-3 py-1 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E2C6D0] dark:border-rose-800 text-xs font-semibold text-[#8A2846] dark:text-rose-200 whitespace-nowrap shrink-0 tabular-nums">
                    {circle.joined_count}/{circle.group_size} {t.peopleUnit}
                  </span>
                </div>

                <div className="space-y-3 py-3.5 border-y border-[#E5CED6]/70 dark:border-rose-900/50 text-base text-[#1A1A1A] dark:text-rose-50">
                  <div className="flex items-center gap-3">
                    <Calendar
                      className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span className="font-medium tabular-nums">
                      {currentSession.dateTimeLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin
                      className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span>
                      {currentSession.venueType}, {currentSession.areaLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Users
                      className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span>
                      {t.hostedBy}{' '}
                      <strong className="font-semibold">{circle.host_name}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <Sparkles
                      className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span>{currentSession.activity}</span>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <IndianRupee
                      className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span className="tabular-nums">{circle.cost_range}</span>
                    <span aria-hidden="true" className="text-[#6B5E62]">
                      ·
                    </span>
                    <Languages
                      className="w-4 h-4 shrink-0 text-[#D92B6B] dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span>{circle.language}</span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActionError(null);
                      setActionSuccess(null);
                      onStepChange(8);
                    }}
                    disabled={mutating}
                    className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold disabled:opacity-60"
                  >
                    {t.viewDetailsBtn}
                  </button>

                  <button
                    type="button"
                    onClick={handleNotAFit}
                    disabled={mutating}
                    className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <span>{t.notAFitBtn}</span>
                  </button>
                </div>
              </div>
            </article>
          )}
        </div>
      </section>
    );
  }

  // Screen 8: Circle Details
  if (step === 8) {
    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 space-y-5">
          {actionSuccess && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-sm"
            >
              <CheckCircle2
                className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]"
                aria-hidden="true"
              />
              <span>{actionSuccess}</span>
            </div>
          )}

          <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-4 space-y-4 shadow-sm">
            {renderCafeHeader(circle.title)}

            <div className="px-1 space-y-4">
              <div className="space-y-2">
                {isRepeatSession && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full chip-frangout-selected text-xs font-semibold">
                    {meetupBadgeLabel(meetingNumber, currentSession.isFinale)}
                  </span>
                )}
                <h1 className="font-display text-2xl font-bold leading-snug text-[#B81D52] dark:text-rose-400 text-balance">
                  {circle.title}
                </h1>
              </div>

              <div className="space-y-3 py-3.5 border-y border-[#E5CED6]/70 dark:border-rose-900/50 text-base text-[#1A1A1A] dark:text-rose-50">
                <div className="flex items-center gap-3">
                  <Calendar
                    className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                    aria-hidden="true"
                  />
                  <span className="font-medium tabular-nums">
                    {currentSession.dateTimeLabel}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium">
                      {currentSession.venueType}, {currentSession.areaLabel}
                    </p>
                    {isRepeatSession && (
                      <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
                        {currentSession.venueExact}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Sparkles
                    className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold">
                      {t.activityLabel}:
                    </strong>{' '}
                    {currentSession.activity}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-3">
                    <Users
                      className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                      aria-hidden="true"
                    />
                    <span className="font-semibold">
                      {t.hostedBy} {circle.host_name}
                    </span>
                  </div>
                  {circle.host_verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] dark:bg-emerald-950/50 border border-[#86EFAC] dark:border-emerald-700 text-xs font-semibold text-[#166534] dark:text-emerald-300 whitespace-nowrap">
                      <BadgeCheck
                        className="w-3.5 h-3.5 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <span>{t.verifiedHost}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <Languages
                    className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                    aria-hidden="true"
                  />
                  <span>{circle.language}</span>
                  <span aria-hidden="true" className="text-[#6B5E62]">
                    ·
                  </span>
                  <span className="tabular-nums">{circle.cost_range}</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#1A1A1A] dark:text-white">
                    {t.peersHeading}
                  </h2>
                  <span className="text-sm font-medium text-[#6B5E62] dark:text-rose-200/80 tabular-nums">
                    6–8 {t.peopleUnit}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(user.profile_photo_url || user.avatar_url) && (
                    <span className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#FCE4EC] dark:bg-rose-950/70 border border-[#D92B6B]/40 text-sm font-semibold text-[#8A2846] dark:text-rose-100">
                      <img
                        src={user.profile_photo_url || user.avatar_url}
                        alt={user.name || 'You'}
                        className="w-6 h-6 rounded-full object-cover border border-[#D92B6B]"
                      />
                      <span>
                        {user.name ? `${user.name} (You)` : 'You'} ·{' '}
                        {user.neighbourhood}
                      </span>
                    </span>
                  )}
                  {circle.peer_tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-full bg-[#FDF2F5] dark:bg-rose-950/50 border border-[#E2C6D0] dark:border-rose-800 text-sm text-[#3D3236] dark:text-rose-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Mint-Green Safety Checklist Box */}
              <div className="p-4 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-200 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck
                    className="w-4 h-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>{t.trustPublicVenue}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck
                    className="w-4 h-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>{t.trustHostIntro}</span>
                </div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ShieldCheck
                    className="w-4 h-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>{t.trustNoDating}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setActionError(null);
                  setCommitted(false);
                  onStepChange(9);
                }}
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold"
              >
                {t.confirmAttendanceBtn}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSafetyModalOpen(true)}
            className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2 text-sm font-semibold flex items-center justify-center gap-1.5"
          >
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>{t.reportIssueLink}</span>
          </button>

          <SafetyReportModal
            open={safetyModalOpen}
            onClose={() => setSafetyModalOpen(false)}
            userId={user.id}
            userPhone={user.phone}
            circleId={circle.id}
            circleTitle={circle.title}
            language={language}
            isOffline={isOffline}
            onReportSubmitted={onReportSubmitted}
            onViewInProfile={onGoToProfile}
          />
        </div>
      </section>
    );
  }

  // Screen 9: Confirm Attendance
  if (step === 9) {
    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-4 space-y-5 shadow-sm">
          {renderCafeHeader(circle.title)}

          <div className="px-1 space-y-5">
            <div className="space-y-2">
              {isRepeatSession && (
                <span className="inline-flex items-center px-3 py-1 rounded-full chip-frangout-selected text-xs font-semibold">
                  {meetupBadgeLabel(meetingNumber, currentSession.isFinale)}
                </span>
              )}
              <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white text-balance">
                {t.screen9Heading}
              </h1>
              <p className="text-sm font-semibold text-[#B81D52] dark:text-rose-400 tabular-nums">
                {circle.title} · {currentSession.dateTimeLabel}
              </p>
              <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
                {currentSession.venueExact} · {currentSession.activity}
              </p>
            </div>

            {actionError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
              >
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{actionError}</span>
              </div>
            )}

            <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#FDF2F5] dark:bg-rose-950/40 border border-[#E5CED6] dark:border-rose-900/60 cursor-pointer min-h-[48px]">
              <input
                type="checkbox"
                checked={committed}
                onChange={(e) => setCommitted(e.target.checked)}
                disabled={mutating}
                className="mt-1 w-5 h-5 rounded border-[#E2C6D0] accent-[#D92B6B] shrink-0"
              />
              <span className="text-base leading-relaxed text-[#1A1A1A] dark:text-rose-50">
                {t.commitmentCheckbox}
              </span>
            </label>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={!committed || mutating}
                onClick={handleConfirmAttendance}
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {mutating ? (
                  <>
                    <Loader2
                      className="w-5 h-5 animate-spin"
                      aria-hidden="true"
                    />
                    <span>{globalT.loading}</span>
                  </>
                ) : (
                  <span>{t.confirmBtn}</span>
                )}
              </button>

              <button
                type="button"
                disabled={mutating}
                onClick={() => {
                  setActionError(null);
                  onStepChange(8);
                }}
                className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold"
              >
                {t.cancelBtn}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Screen 10: Reminder Set / Active Circle Screen
  if (step === 10) {
    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm">
          <div className="flex flex-col items-center text-center space-y-3 pt-1">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full chip-frangout-selected text-xs font-bold tabular-nums">
              {meetupOfTotalLabel(meetingNumber)}
              {currentSession.isFinale ? ` · ${t.finaleBadge}` : ''}
            </span>
            <div className="w-16 h-16 rounded-full bg-[#D92B6B] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(184,29,82,0.35)]">
              <Check className="w-8 h-8 stroke-[3]" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
              {t.reminderHeading}
            </h1>
            <p className="text-base text-[#6B5E62] dark:text-rose-200/80">
              {t.reminderSubtext}
            </p>
          </div>

          {actionError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
            >
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{actionError}</span>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#FDF2F5] dark:bg-rose-950/40 border border-[#E5CED6] dark:border-rose-900/60 space-y-2.5">
            <p className="text-xs font-semibold text-[#B81D52] dark:text-rose-400">
              {t.exactVenueLabel}
            </p>
            <div className="flex items-start gap-2.5">
              <MapPin
                className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-base font-bold text-[#1A1A1A] dark:text-white">
                  {currentSession.venueExact}
                </p>
                <p className="text-sm font-medium text-[#6B5E62] dark:text-rose-200/80 tabular-nums">
                  {currentSession.dateTimeLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 pt-1 text-sm text-[#1A1A1A] dark:text-rose-100">
              <Sparkles
                className="w-4 h-4 shrink-0 text-[#D92B6B] dark:text-rose-400"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold">{t.activityLabel}:</strong>{' '}
                {currentSession.activity}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E5CED6]/70 dark:border-rose-900/50">
              <p className="text-xs font-semibold text-[#6B5E62] dark:text-rose-200/80">
                {t.hostNoteLabel}
              </p>
              <p className="text-sm text-[#1A1A1A] dark:text-rose-100 mt-0.5 leading-relaxed">
                {circle.host_checkin_note}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={mutating}
              onClick={() => {
                setActionError(null);
                setArrivedToast(false);
                onStepChange(11);
              }}
              className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold disabled:opacity-60"
            >
              {t.proceedToMeetupBtn}
            </button>

            <button
              type="button"
              disabled={mutating}
              onClick={handleCancelReminder}
              className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {mutating && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{t.cancelReminderBtn}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Screen 12: Post-Meeting Feedback
  if (step === 12) {
    const screen12Title =
      language === 'hi'
        ? `मीटअप #${meetingNumber} कैसा रहा?`
        : `How was meetup #${meetingNumber}?`;

    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 space-y-5">
          <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm">
            <div className="space-y-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E2C6D0] dark:border-rose-800 text-xs font-bold text-[#B81D52] dark:text-rose-300 tabular-nums">
                {meetupOfTotalLabel(meetingNumber)}
              </span>
              <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white text-balance pt-1">
                {screen12Title}
              </h1>
              <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
                {currentSession.venueExact} · {currentSession.activity}
              </p>
            </div>

            {actionError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
              >
                <AlertCircle
                  className="w-5 h-5 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{actionError}</span>
              </div>
            )}

            {/* Q1: 5-star interactive rating with Warm Gold (#FBBF24) */}
            <div className="space-y-2">
              <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.q1FeelWelcome}
              </span>
              <div
                className="flex items-center justify-between gap-2"
                role="radiogroup"
                aria-label={t.q1FeelWelcome}
              >
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const active = starValue <= welcomeRating;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      role="radio"
                      aria-checked={welcomeRating === starValue}
                      aria-label={`${starValue} stars`}
                      onClick={() => setWelcomeRating(starValue)}
                      className={`min-h-[48px] flex-1 rounded-2xl border flex items-center justify-center transition-colors ${
                        active
                          ? 'bg-[#FFFBEB] dark:bg-amber-950/40 border-[#FBBF24] text-[#FBBF24]'
                          : 'bg-white dark:bg-slate-950 border-[#E2C6D0] dark:border-rose-900/60 text-[#D98FA8] dark:text-rose-400/50'
                      }`}
                    >
                      <Star
                        className={`w-6 h-6 ${active ? 'fill-[#FBBF24] text-[#FBBF24]' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Q2: Would you meet this group again? Yes | No */}
            <div className="space-y-2">
              <span className="block text-base font-semibold text-[#1A1A1A] dark:text-white">
                {t.q2MeetAgain}
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { id: 'yes', label: TRANSLATIONS[language].feedback.yes },
                    { id: 'no', label: TRANSLATIONS[language].feedback.no },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMeetAgain(opt.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-full border text-base font-semibold transition-all ${
                      meetAgain === opt.id
                        ? 'chip-frangout-selected shadow-sm'
                        : 'bg-white/85 dark:bg-slate-950 border-[#E2C6D0] dark:border-rose-900/60 text-[#3D3236] dark:text-rose-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Q3: Any additional feedback? */}
            <div className="space-y-1.5">
              <label
                htmlFor="screen12-notes"
                className="block text-base font-semibold text-[#1A1A1A] dark:text-white"
              >
                {t.q3Additional}
              </label>
              <textarea
                id="screen12-notes"
                rows={3}
                value={feedbackNotes}
                onChange={(e) => setFeedbackNotes(e.target.value)}
                placeholder={t.q3Placeholder}
                disabled={mutating}
                className="w-full px-4 py-3 rounded-2xl border border-[#E5CED6] dark:border-rose-900/60 bg-white dark:bg-slate-950 text-base text-[#52464A] dark:text-white placeholder:text-[#6B5E62]/60 focus:outline-none focus:border-[#D92B6B]"
              />
            </div>

            <button
              type="button"
              disabled={mutating}
              onClick={handleSubmitMeetingFeedback}
              className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {mutating ? (
                <>
                  <Loader2
                    className="w-5 h-5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>{globalT.loading}</span>
                </>
              ) : (
                <span>{t.submitFeedbackBtn}</span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSafetyModalOpen(true)}
            className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2 text-sm font-semibold flex items-center justify-center gap-1.5"
          >
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>{t.reportIssueLink}</span>
          </button>

          <SafetyReportModal
            open={safetyModalOpen}
            onClose={() => setSafetyModalOpen(false)}
            userId={user.id}
            userPhone={user.phone}
            circleId={circle.id}
            circleTitle={circle.title}
            language={language}
            isOffline={isOffline}
            onReportSubmitted={onReportSubmitted}
            onViewInProfile={onGoToProfile}
          />
        </div>
      </section>
    );
  }

  // Screen 13: Rebooking Prompt
  if (step === 13) {
    const upcomingHeadline = isAfterFinale
      ? t.finaleCompleteHeading
      : t.screen13Heading;
    const upcomingCardLabel =
      language === 'hi'
        ? `मीटअप #${nextMeetingNumber} • ${nextSession.dateLabel}, ${nextSession.timeLabel}`
        : `Meetup #${nextMeetingNumber} • Next ${nextSession.dateLabel}, ${nextSession.timeLabel}`;

    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 space-y-5">
          {exitedCircle ? (
            <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-4 shadow-sm">
              <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
                {t.exitConfirmedTitle}
              </h1>
              <p className="text-base leading-relaxed text-[#6B5E62] dark:text-rose-200/80">
                {t.exitConfirmedBody}
              </p>
              <button
                type="button"
                onClick={() => {
                  setExitedCircle(false);
                  handleResetAndBrowse();
                }}
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold"
              >
                {t.findAnotherCircleBtn}
              </button>
            </div>
          ) : (
            <>
              <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm">
                <div className="flex flex-col items-center text-center space-y-3 pt-1">
                  <CalendarCelebrationMark />
                  <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white text-balance">
                    {upcomingHeadline}
                  </h1>
                </div>

                <div className="p-4 rounded-2xl bg-[#FDF2F5] dark:bg-rose-950/40 border border-[#E5CED6] dark:border-rose-900/60 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 text-[#B81D52] dark:text-rose-400 text-sm font-semibold">
                      <Calendar
                        className="w-4 h-4 shrink-0 text-[#D92B6B]"
                        aria-hidden="true"
                      />
                      <span>{circle.title}</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-slate-900 border border-[#E2C6D0] dark:border-rose-800 text-xs font-semibold text-[#8A2846] dark:text-rose-200 tabular-nums">
                      {meetupOfTotalLabel(nextMeetingNumber)}
                      {nextSession.isFinale ? ` · ${t.finaleBadge}` : ''}
                    </span>
                  </div>
                  <p className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white tabular-nums">
                    {upcomingCardLabel}
                  </p>
                  <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
                    {nextSession.venueExact} · {t.hostedBy} {circle.host_name}
                  </p>
                  <p className="text-sm font-medium text-[#1A1A1A] dark:text-rose-100">
                    {t.activityLabel}: {nextSession.activity}
                  </p>
                </div>

                {actionError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
                  >
                    <AlertCircle
                      className="w-5 h-5 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{actionError}</span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={mutating}
                    onClick={handleConfirmNextMeetup}
                    className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {mutating ? (
                      <>
                        <Loader2
                          className="w-5 h-5 animate-spin"
                          aria-hidden="true"
                        />
                        <span>{globalT.loading}</span>
                      </>
                    ) : (
                      <span>
                        {isAfterFinale
                          ? t.continueCycleBtn
                          : t.confirmNextMeetupBtn}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={mutating}
                    onClick={handleDeclineExit}
                    className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold disabled:opacity-60"
                  >
                    {t.declineExitBtn}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSafetyModalOpen(true)}
                className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2 text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>{t.reportIssueLink}</span>
              </button>

              <SafetyReportModal
                open={safetyModalOpen}
                onClose={() => setSafetyModalOpen(false)}
                userId={user.id}
                userPhone={user.phone}
                circleId={circle.id}
                circleTitle={circle.title}
                language={language}
                isOffline={isOffline}
                onReportSubmitted={onReportSubmitted}
                onViewInProfile={onGoToProfile}
              />
            </>
          )}
        </div>
      </section>
    );
  }

  // Screen 14: Rebooking Success & Referral
  if (step === 14) {
    const confirmedLabel =
      language === 'hi'
        ? `मीटअप #${meetingNumber} • ${currentSession.dateTimeLabel}`
        : `Meetup #${meetingNumber} • ${currentSession.dateTimeLabel}`;

    return (
      <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
        <SilkWaveBackdrop />
        <div className="relative z-10 bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm">
          <div className="flex flex-col items-center text-center space-y-3 pt-2">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full chip-frangout-selected text-xs font-bold tabular-nums">
              {meetupOfTotalLabel(meetingNumber)}
              {currentSession.isFinale ? ` · ${t.finaleBadge}` : ''}
            </span>
            <div className="w-16 h-16 rounded-full bg-[#D92B6B] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(184,29,82,0.35)]">
              <Check className="w-8 h-8 stroke-[3]" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#1A1A1A] dark:text-white">
              {t.rebookSuccessHeading}
            </h1>
            <p className="text-base font-semibold text-[#B81D52] dark:text-rose-400 tabular-nums">
              {confirmedLabel}
            </p>
            <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
              {currentSession.venueExact} · {currentSession.activity}
            </p>
          </div>

          {copiedToast && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-sm font-semibold"
            >
              <Copy className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <span>{t.copiedToast}</span>
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => onStepChange(10)}
              className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold"
            >
              {t.viewCircleBtn}
            </button>

            <button
              type="button"
              onClick={handleInviteFriend}
              className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2.5 text-base font-semibold flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>{t.inviteFriendBtn}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Screen 11: First Meeting / Active Meetup Check-In View
  const normalizedStatus = (rsvp?.status ?? 'CONFIRMED').toUpperCase();
  const hasAttendedFirstMeeting =
    Boolean(rsvp?.first_meeting_attended) || normalizedStatus === 'ATTENDED';

  return (
    <section className="bg-frangout-inner relative min-h-[calc(100vh-130px)] px-5 py-6 overflow-hidden">
      <SilkWaveBackdrop />
      <div className="relative z-10 space-y-5">
        {arrivedToast && (
          <div
            role="status"
            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-300 text-sm font-semibold"
          >
            <CheckCircle2
              className="w-5 h-5 shrink-0 text-[#16A34A]"
              aria-hidden="true"
            />
            <span>{t.arrivedToast}</span>
          </div>
        )}

        <article className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-5 shadow-sm">
          {/* Header: Meetup #X • Title + Status Pill + 6/8 badge alongside overlapping circular member avatars */}
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h1 className="font-display text-2xl font-bold leading-snug text-[#B81D52] dark:text-rose-400 text-balance">
                Meetup #{meetingNumber} • {circle.title}
              </h1>
              <span className="px-3 py-1 rounded-full chip-frangout-selected text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums">
                {meetupOfTotalLabel(meetingNumber)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
                {currentSession.venueType}, {currentSession.areaLabel}
                {currentSession.isFinale ? ` · ${t.finaleBadge}` : ''}
              </p>

              <div className="flex items-center gap-2">
                <OverlappingMemberAvatars
                  userPhotoUrl={user.profile_photo_url || user.avatar_url}
                  userName={user.name}
                />
                <span className="px-2.5 py-0.5 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E2C6D0] dark:border-rose-800 text-xs font-bold text-[#8A2846] dark:text-rose-200 tabular-nums">
                  {circle.joined_count}/{circle.group_size}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 py-4 border-y border-[#E5CED6]/70 dark:border-rose-900/50 text-base text-[#1A1A1A] dark:text-rose-50">
            <div className="flex items-start gap-3">
              <MapPin
                className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">{currentSession.venueExact}</p>
                <p className="text-sm text-[#6B5E62] dark:text-rose-200/80">
                  {circle.host_checkin_note}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar
                className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                aria-hidden="true"
              />
              <span className="font-medium tabular-nums">
                {currentSession.dateTimeLabel}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Sparkles
                className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                aria-hidden="true"
              />
              <span>
                <strong className="font-semibold">{t.activityLabel}:</strong>{' '}
                {currentSession.activity}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-3">
                <Users
                  className="w-5 h-5 shrink-0 text-[#D92B6B] dark:text-rose-400"
                  aria-hidden="true"
                />
                <span className="font-semibold">
                  {t.hostedBy} {circle.host_name}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF2F5] dark:bg-rose-950/60 border border-[#E2C6D0] dark:border-rose-800 text-xs font-semibold text-[#8A2846] dark:text-rose-200">
                <BadgeCheck
                  className="w-3.5 h-3.5 text-[#D92B6B] dark:text-rose-400"
                  aria-hidden="true"
                />
                <span>{t.verifiedHost}</span>
              </span>
            </div>
          </div>

          {/* Mint-Green Safety Checklist Box */}
          <div className="px-4 py-3 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/40 border border-[#86EFAC] dark:border-emerald-700 text-[#166534] dark:text-emerald-200 flex items-start gap-2.5">
            <ShieldCheck
              className="w-5 h-5 shrink-0 text-[#16A34A] mt-0.5"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold leading-snug">
              {t.trustPublicVenue} · {t.trustHostIntroShort} · {t.trustNoDating}
            </span>
          </div>

          {actionError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-[#DC2626]/40 text-[#DC2626] dark:text-red-300 text-sm"
            >
              <AlertCircle
                className="w-5 h-5 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{actionError}</span>
            </div>
          )}

          <div className="space-y-2.5">
            {!hasAttendedFirstMeeting ? (
              <button
                type="button"
                onClick={handleIveArrived}
                disabled={mutating}
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {mutating ? (
                  <>
                    <Loader2
                      className="w-5 h-5 animate-spin"
                      aria-hidden="true"
                    />
                    <span>{globalT.loading}</span>
                  </>
                ) : (
                  <span>{t.iveArrivedBtn}</span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActionError(null);
                  onStepChange(12);
                }}
                className="btn-frangout-primary w-full min-h-[48px] px-6 py-3 text-base font-semibold flex items-center justify-center gap-2"
              >
                <span>{t.completeMeetupBtn}</span>
              </button>
            )}
          </div>
        </article>

        {circle.icebreakers.length > 0 && (
          <div className="bg-white/95 dark:bg-slate-900/95 border border-[#E5CED6] dark:border-rose-900/60 rounded-3xl p-5 space-y-3 shadow-sm">
            <h2 className="font-display text-lg font-bold text-[#1A1A1A] dark:text-white">
              {t.icebreakersHeading}
            </h2>
            <ol className="space-y-2.5 text-base text-[#1A1A1A] dark:text-rose-100">
              {circle.icebreakers.map((prompt, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-sm font-bold text-[#D92B6B] dark:text-rose-400 tabular-nums mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span className="leading-relaxed">{prompt}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSafetyModalOpen(true)}
          className="btn-frangout-secondary w-full min-h-[44px] px-4 py-2 text-sm font-semibold flex items-center justify-center gap-1.5"
        >
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          <span>{t.reportIssueLink}</span>
        </button>

        <SafetyReportModal
          open={safetyModalOpen}
          onClose={() => setSafetyModalOpen(false)}
          userId={user.id}
          userPhone={user.phone}
          circleId={circle.id}
          circleTitle={circle.title}
          language={language}
          isOffline={isOffline}
          onReportSubmitted={onReportSubmitted}
          onViewInProfile={onGoToProfile}
        />
      </div>
    </section>
  );
}

function OverlappingMemberAvatars({
  userPhotoUrl,
  userName,
}: {
  userPhotoUrl?: string;
  userName?: string;
}) {
  const members = [
    { bgClass: 'bg-[#F48FB1]', initials: 'P' },
    { bgClass: 'bg-[#E05282]', initials: 'R' },
    { bgClass: 'bg-[#D92B6B]', initials: 'A' },
    { bgClass: 'bg-[#B81D52]', initials: 'K' },
    { bgClass: 'bg-[#9E1946]', initials: 'S' },
  ];

  const displayMembers = userPhotoUrl ? members.slice(0, 4) : members;

  return (
    <div className="flex items-center -space-x-2" aria-hidden="true">
      {userPhotoUrl && (
        <img
          src={userPhotoUrl}
          alt={userName || 'You'}
          className="w-7 h-7 rounded-full border-2 border-white dark:border-slate-900 object-cover shadow-xs"
        />
      )}
      {displayMembers.map((m, idx) => (
        <span
          key={idx}
          className={`${m.bgClass} w-7 h-7 rounded-full border-2 border-white dark:border-slate-900 text-[11px] font-bold text-white flex items-center justify-center shadow-xs`}
        >
          {m.initials}
        </span>
      ))}
    </div>
  );
}

function CalendarCelebrationMark() {
  return (
    <svg
      viewBox="0 0 88 76"
      className="w-20 h-[68px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Radiating celebration lines */}
      <path
        d="M44 4V12M20 12L25 18M68 12L63 18M10 34H18M70 34H78"
        stroke="#D92B6B"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Calendar frame */}
      <rect
        x="22"
        y="22"
        width="44"
        height="42"
        rx="10"
        fill="#FDF2F5"
        stroke="#D92B6B"
        strokeWidth="3"
      />
      <path d="M22 35H66" stroke="#D92B6B" strokeWidth="3" />
      <path
        d="M33 17V26M55 17V26"
        stroke="#D92B6B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Bold Checkmark inside */}
      <path
        d="M36 49L42 55L53 43"
        stroke="#B81D52"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
