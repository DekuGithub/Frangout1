import { useCallback, useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { BottomNav } from './components/BottomNav';
import { CircleMatchScreen } from './components/CircleMatchScreen';
import { EvaluatorDrawer } from './components/EvaluatorDrawer';
import { FeedbackSafetyScreen } from './components/FeedbackSafetyScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { TopBar } from './components/TopBar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { fetchActiveCircleAndRsvp } from './lib/frangoutApi';
import { deriveMeetingNumberFromRsvp } from './lib/meetingSchedule';
import type {
  AppTab,
  AuthMode,
  AuthStep,
  CircleMatch,
  CircleScreenStep,
  Language,
  MeetupHistoryEntry,
  OnboardingStep,
  RsvpRecord,
  SafetyReportRecord,
  UserProfile,
} from './types/frangout';

const PREVIEW_USER: UserProfile = {
  id: 'preview-user-9876543210',
  phone: '9876543210',
  name: 'Aarav',
  age: 26,
  neighbourhood: 'South Delhi',
  travel_tolerance: '30 min',
  availability: ['Weekends', 'Sunday mornings'],
  languages: ['English/Hindi'],
  budget_max: 800,
  no_show_count: 0,
  is_paused: false,
  status: 'active',
};

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Evaluator simulation states
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [simulatedEmptyMatch, setSimulatedEmptyMatch] = useState(false);
  const [simulatedPaused, setSimulatedPaused] = useState(false);
  const [quickFillSignal, setQuickFillSignal] = useState(0);

  // Auth Screens 1-3 & Onboarding Screens 4-6 & Circle Screens 7-11 states
  const [authStep, setAuthStep] = useState<AuthStep>('welcome');
  const [authMode, setAuthMode] = useState<AuthMode>('signup');
  const [phoneInput, setPhoneInput] = useState('');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>(4);
  const [circleStep, setCircleStep] = useState<CircleScreenStep>(7);
  const [activeTab, setActiveTab] = useState<AppTab>('circle');

  // Circle & RSVP state from Supabase
  const [availableCircles, setAvailableCircles] = useState<CircleMatch[]>([]);
  const [rejectedCircleIds, setRejectedCircleIds] = useState<string[]>([]);
  const [currentCircleIndex, setCurrentCircleIndex] = useState<number>(0);
  const [circle, setCircle] = useState<CircleMatch | null>(null);
  const [rsvp, setRsvp] = useState<RsvpRecord | null>(null);
  const [currentMeetingNumber, setCurrentMeetingNumber] = useState<number>(1);
  const [sessionMeetups, setSessionMeetups] = useState<MeetupHistoryEntry[]>([]);
  const [sessionSafetyReports, setSessionSafetyReports] = useState<
    SafetyReportRecord[]
  >([]);
  const [safetyReportRefreshKey, setSafetyReportRefreshKey] = useState(0);
  const [circleLoading, setCircleLoading] = useState(false);
  const [circleError, setCircleError] = useState<string | null>(null);

  const isOffline = !browserOnline || simulatedOffline;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const handleOnline = () => setBrowserOnline(true);
    const handleOffline = () => setBrowserOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadCircle = useCallback(
    async (currentUser: UserProfile) => {
      setCircleLoading(true);
      setCircleError(null);
      try {
        const result = await fetchActiveCircleAndRsvp(
          currentUser.id,
          currentUser.neighbourhood,
          isOffline
        );
        setAvailableCircles(result.circles);
        setRejectedCircleIds([]);
        const initialIdx = result.circle
          ? Math.max(
              0,
              result.circles.findIndex((c) => c.id === result.circle?.id)
            )
          : 0;
        setCurrentCircleIndex(initialIdx);
        setCircle(result.circle);
        setRsvp(result.rsvp);
        setCurrentMeetingNumber(deriveMeetingNumberFromRsvp(result.rsvp));
        if (result.rsvp) {
          const upperStatus = result.rsvp.status.toUpperCase();
          if (
            upperStatus === 'CONFIRMED' ||
            upperStatus === 'ATTENDED' ||
            upperStatus === 'CHECKED_IN'
          ) {
            setCircleStep(11);
          } else {
            setCircleStep(7);
          }
        } else {
          setCircleStep(7);
        }
      } catch (err) {
        setCircleError(
          err instanceof Error
            ? err.message
            : 'Unable to load your weekly circle.'
        );
      } finally {
        setCircleLoading(false);
      }
    },
    [isOffline]
  );

  useEffect(() => {
    if (
      user &&
      !needsOnboarding &&
      !circle &&
      circleStep !== 'waitlist' &&
      rejectedCircleIds.length === 0
    ) {
      loadCircle(user);
    }
  }, [
    user,
    needsOnboarding,
    circle,
    circleStep,
    rejectedCircleIds.length,
    loadCircle,
  ]);

  const handleAuthenticated = ({
    user: verifiedUser,
    hasActiveRsvp,
  }: {
    user: UserProfile;
    hasActiveRsvp: boolean;
  }) => {
    setUser(verifiedUser);

    if (
      verifiedUser.is_paused ||
      verifiedUser.no_show_count >= 2 ||
      simulatedPaused
    ) {
      setNeedsOnboarding(false);
      setActiveTab('circle');
      return;
    }

    if (hasActiveRsvp) {
      setNeedsOnboarding(false);
      setCircleStep(11);
      setActiveTab('circle');
      return;
    }

    setOnboardingStep(4);
    setNeedsOnboarding(true);
  };

  const handleQuickFillLogin = () => {
    setUser(null);
    setNeedsOnboarding(false);
    setPhoneInput('9876543210');
    setAuthStep('otp');
    setQuickFillSignal((prev) => prev + 1);
  };

  const handleEnterLocalPreview = () => {
    setPhoneInput(PREVIEW_USER.phone);
    setUser(PREVIEW_USER);
    setOnboardingStep(4);
    setNeedsOnboarding(true);
    setActiveTab('circle');
  };

  const upsertSessionMeetup = useCallback((entry: MeetupHistoryEntry) => {
    setSessionMeetups((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.circleId === entry.circleId &&
          item.meetingNumber === entry.meetingNumber
      );
      if (idx === -1) {
        return [...prev, entry];
      }
      const next = [...prev];
      next[idx] = entry;
      return next;
    });
  }, []);

  const removeSessionMeetup = useCallback(
    (circleId: string, meetingNumber: number) => {
      setSessionMeetups((prev) =>
        prev.filter(
          (item) =>
            !(
              item.circleId === circleId &&
              item.meetingNumber === meetingNumber &&
              item.status !== 'ATTENDED'
            )
        )
      );
    },
    []
  );

  const handleSafetyReportSubmitted = useCallback(
    (report: SafetyReportRecord) => {
      setSessionSafetyReports((prev) => {
        const filtered = prev.filter((item) => item.id !== report.id);
        return [report, ...filtered];
      });
      setSafetyReportRefreshKey((prev) => prev + 1);
    },
    []
  );

  const handleSafetyReportDeleted = useCallback((reportId: string) => {
    setSessionSafetyReports((prev) =>
      prev.filter((item) => item.id !== reportId)
    );
  }, []);

  const handleSignOut = () => {
    setUser(null);
    setNeedsOnboarding(false);
    setOnboardingStep(4);
    setCircleStep(7);
    setPhoneInput('');
    setAuthStep('welcome');
    setAvailableCircles([]);
    setRejectedCircleIds([]);
    setCurrentCircleIndex(0);
    setCircle(null);
    setRsvp(null);
    setCurrentMeetingNumber(1);
    setSessionMeetups([]);
    setSessionSafetyReports([]);
    setSafetyReportRefreshKey(0);
    setCircleError(null);
    setActiveTab('circle');
  };

  const handleTopBack =
    !user && authStep === 'phone'
      ? () => setAuthStep('welcome')
      : !user && authStep === 'otp'
        ? () => setAuthStep('phone')
        : user && needsOnboarding && onboardingStep === 5
          ? () => setOnboardingStep(4)
          : user && needsOnboarding && onboardingStep === 6
            ? () => setOnboardingStep(5)
            : user && !needsOnboarding && activeTab === 'profile'
              ? () => setActiveTab('circle')
              : user && !needsOnboarding && activeTab === 'feedback'
                ? () => setActiveTab('circle')
                : user && !needsOnboarding && activeTab === 'circle' && circleStep === 8
                  ? () => setCircleStep(7)
                  : user && !needsOnboarding && activeTab === 'circle' && circleStep === 9
                    ? () => setCircleStep(8)
                    : user && !needsOnboarding && activeTab === 'circle' && circleStep === 10
                      ? () => setCircleStep(8)
                      : undefined;

  const isInMainDashboard = Boolean(user && !needsOnboarding);

  const isWelcomeScreen = !user && authStep === 'welcome';

  return (
    <div className="min-h-screen bg-[#FDF2F5] dark:bg-[#190B11]">
      <div className="max-w-[420px] mx-auto min-h-screen flex flex-col bg-[#FDF2F5] dark:bg-[#190B11] border-x border-[#E5CED6]/80 dark:border-rose-950/60">
        <TopBar
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((prev) => !prev)}
          language={language}
          onToggleLanguage={() =>
            setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'))
          }
          isOffline={isOffline}
          onBack={handleTopBack}
          hideBrandMark={isWelcomeScreen}
          showProfileShortcut={isInMainDashboard && activeTab !== 'profile'}
          onOpenProfile={() => setActiveTab('profile')}
        />

        <main className="flex-1 flex flex-col">
          {!user ? (
            authStep === 'welcome' ? (
              <WelcomeScreen
                language={language}
                onContinue={(mode) => {
                  setAuthMode(mode);
                  setAuthStep('phone');
                }}
              />
            ) : (
              <AuthScreen
                step={authStep}
                mode={authMode}
                language={language}
                isOffline={isOffline}
                phone={phoneInput}
                onPhoneChange={setPhoneInput}
                onAdvanceToOtp={() => setAuthStep('otp')}
                quickFillSignal={quickFillSignal}
                quickFillPhone="9876543210"
                quickFillOtp="123456"
                onAuthenticated={handleAuthenticated}
              />
            )
          ) : needsOnboarding ? (
            <OnboardingScreen
              step={onboardingStep}
              onStepChange={setOnboardingStep}
              user={user}
              language={language}
              isOffline={isOffline}
              simulatedEmptyMatch={simulatedEmptyMatch}
              onUserUpdated={(updated) => setUser(updated)}
              onMatchFound={({
                user: updatedUser,
                circles: orderedCircles,
                circle: matched,
                rsvp: matchedRsvp,
              }) => {
                setUser(updatedUser);
                setAvailableCircles(orderedCircles);
                setRejectedCircleIds([]);
                setCurrentCircleIndex(0);
                setCircle(matched);
                setRsvp(matchedRsvp);
                setCurrentMeetingNumber(
                  deriveMeetingNumberFromRsvp(matchedRsvp)
                );
                setCircleError(null);
                setNeedsOnboarding(false);
                setCircleStep(7);
                setActiveTab('circle');
              }}
            />
          ) : activeTab === 'circle' ? (
            <CircleMatchScreen
              step={circleStep}
              onStepChange={setCircleStep}
              meetingNumber={currentMeetingNumber}
              onMeetingNumberChange={setCurrentMeetingNumber}
              user={user}
              availableCircles={availableCircles}
              rejectedCircleIds={rejectedCircleIds}
              currentCircleIndex={currentCircleIndex}
              onAvailableCirclesChange={setAvailableCircles}
              onRejectedCircleIdsChange={setRejectedCircleIds}
              onCurrentCircleIndexChange={setCurrentCircleIndex}
              circle={circle}
              rsvp={rsvp}
              loading={circleLoading}
              error={circleError}
              language={language}
              isOffline={isOffline}
              simulatedEmptyMatch={simulatedEmptyMatch}
              simulatedPaused={simulatedPaused}
              onRefresh={() => loadCircle(user)}
              onCircleChanged={(nextCircle) => {
                setCircle(nextCircle);
                setCurrentMeetingNumber(1);
              }}
              onRsvpUpdated={(updated) => setRsvp(updated)}
              onUserUpdated={(updated) => setUser(updated)}
              onClearSimulatedPaused={() => setSimulatedPaused(false)}
              onGoToProfile={() => setActiveTab('profile')}
              onUpsertSessionMeetup={upsertSessionMeetup}
              onRemoveSessionMeetup={removeSessionMeetup}
              onReportSubmitted={handleSafetyReportSubmitted}
            />
          ) : activeTab === 'feedback' ? (
            <FeedbackSafetyScreen
              user={user}
              circle={circle}
              language={language}
              isOffline={isOffline}
              initialMode="feedback"
              onReportSubmitted={handleSafetyReportSubmitted}
              onViewInProfile={() => setActiveTab('profile')}
            />
          ) : (
            <ProfileScreen
              user={user}
              language={language}
              isOffline={isOffline}
              simulatedPaused={simulatedPaused}
              sessionMeetups={sessionMeetups}
              activeRsvp={rsvp}
              availableCircles={availableCircles}
              sessionSafetyReports={sessionSafetyReports}
              safetyReportRefreshKey={safetyReportRefreshKey}
              onSafetyReportDeleted={handleSafetyReportDeleted}
              onUserUpdated={(updated) => setUser(updated)}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        <div className="sticky bottom-0 z-20">
          {isInMainDashboard && (
            <BottomNav
              activeTab={activeTab}
              language={language}
              onSelectTab={(tab) => setActiveTab(tab)}
            />
          )}

          <EvaluatorDrawer
            language={language}
            isOffline={isOffline}
            simulatedOffline={simulatedOffline}
            simulatedEmptyMatch={simulatedEmptyMatch}
            simulatedPaused={simulatedPaused}
            onToggleSimulatedOffline={() =>
              setSimulatedOffline((prev) => !prev)
            }
            onToggleSimulatedEmptyMatch={() =>
              setSimulatedEmptyMatch((prev) => !prev)
            }
            onToggleSimulatedPaused={() => setSimulatedPaused((prev) => !prev)}
            onQuickFillLogin={handleQuickFillLogin}
            onEnterLocalPreview={handleEnterLocalPreview}
          />
        </div>
      </div>
    </div>
  );
}
