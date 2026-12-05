import type { Language } from '../types/frangout';

export const DELHI_NEIGHBOURHOOD_CARDS = [
  {
    id: 'South Delhi',
    title: 'South Delhi',
    areas: 'Hauz Khas, Saket, GK, Malviya Nagar',
  },
  {
    id: 'North & West Delhi',
    title: 'North & West Delhi',
    areas: 'Rohini, Pitampura, Rajouri Garden',
  },
  {
    id: 'East & Central Delhi',
    title: 'East & Central Delhi',
    areas: 'Laxmi Nagar, Connaught Place, Mayur Vihar',
  },
] as const;

export const TRAVEL_TOLERANCE_OPTIONS = [
  '15 min',
  '30 min',
  '45 min',
] as const;

export const AVAILABILITY_OPTIONS = [
  'Weekday evenings',
  'Weekend mornings',
  'Saturday mornings',
  'Sunday mornings',
  'Weekends',
  'Flexible',
] as const;

export const LANGUAGE_OPTIONS = [
  'English',
  'Hindi',
  'English/Hindi',
] as const;

export const BUDGET_QUICK_PILLS = [
  { label: '₹200–₹400', value: 400 },
  { label: '₹500–₹800', value: 800 },
  { label: '₹1,000', value: 1000 },
  { label: '₹4,000', value: 4000 },
] as const;

export const SAFETY_CATEGORIES = [
  'Harassment',
  'Safety',
  'No-show',
  'Payment',
  'Other',
] as const;

interface TranslationCopy {
  offlineBanner: string;
  loading: string;
  retry: string;
  welcome: {
    headline: string;
    subtext: string;
    getStarted: string;
    alreadyHaveAccount: string;
  };
  auth: {
    loginBadge: string;
    signupBadge: string;
    phoneHeading: string;
    phonePlaceholder: string;
    phoneError: string;
    sendOtp: string;
    dpdpFooter: string;
    otpHeading: string;
    otpSentTo: string;
    pilotHint: string;
    verifyOtp: string;
    invalidOtp: string;
    resendIn: string;
    resendOtp: string;
    simulate60s: string;
    otpResent: string;
  };
  onboarding: {
    stepLabel: string;
    screen4Heading: string;
    travelSubLabel: string;
    continueBtn: string;
    screen5Heading: string;
    screen6Heading: string;
    languageSectionLabel: string;
    budgetSectionLabel: string;
    upToLabel: string;
    findCircleBtn: string;
    matchingLoading: string;
    emptyTitle: string;
    emptySubtitle: string;
    joinWaitlistBtn: string;
    waitlistConfirmed: string;
    errorTitle: string;
    neighbourhoodLabel: string;
    availabilityLabel: string;
    uploadPhotoLabel: string;
    updatePhotoLabel: string;
    optionalBadge: string;
    uploadingPhoto: string;
    photoPrivacyHint: string;
  };
  circle: {
    screen7Heading: string;
    peopleUnit: string;
    viewDetailsBtn: string;
    notAFitBtn: string;
    hostedBy: string;
    verifiedHost: string;
    peersHeading: string;
    trustPublicVenue: string;
    trustHostIntro: string;
    trustHostIntroShort: string;
    trustNoDating: string;
    confirmAttendanceBtn: string;
    reportIssueLink: string;
    screen9Heading: string;
    commitmentCheckbox: string;
    confirmBtn: string;
    cancelBtn: string;
    reminderHeading: string;
    reminderSubtext: string;
    exactVenueLabel: string;
    hostNoteLabel: string;
    viewCircleBtn: string;
    cancelReminderBtn: string;
    reminderCancelledMsg: string;
    kicker: string;
    emptyTitle: string;
    emptyBody: string;
    adjustPrefs: string;
    refreshMatch: string;
    pausedBadge: string;
    pausedTitle: string;
    pausedBody: string;
    noShowLabel: string;
    pledgeTitle: string;
    pledgeBody: string;
    pledgeButton: string;
    rsvpConfirmed: string;
    rsvpCheckedIn: string;
    rsvpDeclined: string;
    checkInVenue: string;
    cancelSeat: string;
    icebreakersHeading: string;
    feedbackShortcut: string;
    noShowPolicy: string;
    happeningTodayPill: string;
    meeting2ConfirmedPill: string;
    iveArrivedBtn: string;
    arrivedToast: string;
    completeMeetupBtn: string;
    screen12Heading: string;
    q1FeelWelcome: string;
    q2MeetAgain: string;
    q3Additional: string;
    q3Placeholder: string;
    submitFeedbackBtn: string;
    screen13Heading: string;
    nextMeetupCardTitle: string;
    confirmNextMeetupBtn: string;
    declineExitBtn: string;
    exitConfirmedTitle: string;
    exitConfirmedBody: string;
    findAnotherCircleBtn: string;
    rebookSuccessHeading: string;
    inviteFriendBtn: string;
    copiedToast: string;
    referralMessage: string;
    activityLabel: string;
    proceedToMeetupBtn: string;
    finaleBadge: string;
    sameGroupLabel: string;
    finaleCompleteHeading: string;
    continueCycleBtn: string;
    findingAnotherCircle: string;
    noMoreCirclesTitle: string;
    noMoreCirclesBody: string;
    resetBrowseBtn: string;
  };
  feedback: {
    tabFeedback: string;
    tabSafety: string;
    feedbackTitle: string;
    feedbackSubtitle: string;
    ratingLabel: string;
    allShowedLabel: string;
    yes: string;
    no: string;
    meetAgainLabel: string;
    maybe: string;
    notesLabel: string;
    notesPlaceholder: string;
    submitFeedback: string;
    feedbackSuccess: string;
    safetyTitle: string;
    safetySubtitle: string;
    safetyCategoryLabel: string;
    safetyDetailsLabel: string;
    safetyDetailsPlaceholder: string;
    safetyConfidential: string;
    submitSafety: string;
    submittingSafety: string;
    safetySuccess: string;
    reportAcknowledgedTitle: string;
    reportAcknowledgedSubtext: string;
    doneBtn: string;
    viewInProfileBtn: string;
  };
  profile: {
    title: string;
    reliabilityLabel: string;
    noShowsUnit: string;
    statusActive: string;
    statusPaused: string;
    preferredLanguageLabel: string;
    activityBudgetLabel: string;
    upToBudgetPrefix: string;
    successfulMeetupsLabel: string;
    showUpRateLabel: string;
    meetupHistoryTitle: string;
    statusAttended: string;
    statusUpcoming: string;
    statusNoShow: string;
    syncingStats: string;
    editPreferences: string;
    savePreferences: string;
    savedSuccess: string;
    languageUpdatedToast: string;
    updatePictureBtn: string;
    uploadPictureBtn: string;
    photoUpdatedToast: string;
    uploadingPhoto: string;
    rsvpHistory: string;
    noRsvpHistory: string;
    safetyReportsTitle: string;
    reportsCountSingular: string;
    reportsCountPlural: string;
    noSafetyReports: string;
    statusSubmitted: string;
    statusReviewing: string;
    statusResolved: string;
    noteSubmitted: string;
    noteReviewing: string;
    noteResolved: string;
    syncingReports: string;
    refreshReports: string;
    deleteReportBtn: string;
    deleteConfirmPrompt: string;
    cancelDeleteBtn: string;
    confirmDeleteBtn: string;
    deletingReport: string;
    reportDeletedToast: string;
    signOut: string;
  };
  nav: {
    circle: string;
    feedback: string;
    profile: string;
  };
  evaluator: {
    drawerTitle: string;
    tabControls: string;
    tabOperator: string;
    quickFillTitle: string;
    quickFillDesc: string;
    quickFillBtn: string;
    simTitle: string;
    simOffline: string;
    simEmptyMatch: string;
    simPaused: string;
    previewTitle: string;
    previewDesc: string;
    previewBtn: string;
    operatorRefresh: string;
    lastFetched: string;
    usersCount: string;
    rsvpsCount: string;
    feedbackCount: string;
    safetyCount: string;
    repeatAttendanceLabel: string;
    noRows: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationCopy> = {
  en: {
    offlineBanner: "You're offline. Check your connection and try again.",
    loading: 'Syncing with Frangout...',
    retry: 'Try again',
    welcome: {
      headline: 'New in Delhi? Meet compatible people near you.',
      subtext:
        'Small circles of 6–8 people matched by neighbourhood, schedule, language, and budget. No dating intent.',
      getStarted: 'Get started',
      alreadyHaveAccount: 'I already have an account',
    },
    auth: {
      loginBadge: 'Welcome back',
      signupBadge: 'Create your circle account',
      phoneHeading: 'Enter your mobile number',
      phonePlaceholder: '9876543210',
      phoneError: 'Enter a valid 10-digit Indian mobile number.',
      sendOtp: 'Send OTP',
      dpdpFooter:
        'By continuing you agree to our Terms and Privacy Policy (DPDP compliant).',
      otpHeading: 'Enter the 6-Digit OTP',
      otpSentTo: 'Code sent to +91',
      pilotHint: 'Pilot Test OTP: 123456',
      verifyOtp: 'Verify OTP',
      invalidOtp: 'Invalid OTP. Please check and try again.',
      resendIn: 'Resend OTP in',
      resendOtp: 'Resend OTP',
      simulate60s: 'Simulate 60s',
      otpResent: 'A fresh OTP has been sent.',
    },
    onboarding: {
      stepLabel: 'Step',
      screen4Heading: 'Where in Delhi are you based?',
      travelSubLabel: 'Travel time tolerance',
      continueBtn: 'Continue',
      screen5Heading: 'When are you usually free?',
      screen6Heading: 'Preferred language and budget',
      languageSectionLabel: 'Conversation language',
      budgetSectionLabel: 'Maximum activity budget',
      upToLabel: 'Up to',
      findCircleBtn: 'Find my circle',
      matchingLoading: 'Matching you with 6–8 compatible peers...',
      emptyTitle: 'No circle matches yet',
      emptySubtitle:
        'We do not have an open circle in your selected neighbourhood yet. Join the waitlist and we will notify you as soon as 6–8 peers align.',
      joinWaitlistBtn: 'Join the waitlist',
      waitlistConfirmed:
        'You are on the waitlist! We have saved your preferences for this neighbourhood.',
      errorTitle: "We couldn't find a match. Try again or join the waitlist.",
      neighbourhoodLabel: 'Delhi Neighbourhood',
      availabilityLabel: 'Availability',
      uploadPhotoLabel: 'Upload profile photo',
      updatePhotoLabel: 'Update photo',
      optionalBadge: 'Optional',
      uploadingPhoto: 'Uploading photo...',
      photoPrivacyHint: 'Visible only to your matched circle',
    },
    circle: {
      screen7Heading: 'Your circle is ready',
      peopleUnit: 'people',
      viewDetailsBtn: 'View Details',
      notAFitBtn: 'Not a fit',
      hostedBy: 'Hosted by',
      verifiedHost: 'Verified Host',
      peersHeading: 'Who is joining',
      trustPublicVenue: 'Public venue',
      trustHostIntro: 'Host-led 10-minute structured introduction',
      trustHostIntroShort: 'Host-led introduction',
      trustNoDating: 'No dating intent',
      confirmAttendanceBtn: 'Confirm Attendance',
      reportIssueLink: 'Report an issue',
      screen9Heading: 'Confirm your spot',
      commitmentCheckbox:
        'I understand this is a friendship circle (no dating intent) and I commit to attending.',
      confirmBtn: 'Confirm',
      cancelBtn: 'Cancel',
      reminderHeading: 'Reminder set.',
      reminderSubtext: "We'll remind you 24 hours before the meeting.",
      exactVenueLabel: 'Confirmed Venue',
      hostNoteLabel: 'Host check-in note',
      viewCircleBtn: 'View Circle',
      cancelReminderBtn: 'Cancel Reminder',
      reminderCancelledMsg: 'Your RSVP reminder has been cancelled.',
      kicker: 'This Weekend in Delhi NCR',
      emptyTitle: 'No circle matches yet',
      emptyBody:
        'We do not have another open circle in your selected neighbourhood yet. Join the waitlist and we will notify you as soon as 6–8 peers align.',
      adjustPrefs: 'Update Preferences',
      refreshMatch: 'Refresh Match',
      pausedBadge: 'Account Paused · Trust Policy',
      pausedTitle: 'Paused after 2 missed RSVPs',
      pausedBody:
        'Small Delhi tables depend on everyone showing up. Because 2 confirmed seats were missed, new circle matches are temporarily paused.',
      noShowLabel: 'Recorded No-Shows',
      pledgeTitle: 'Ready to rejoin reliably?',
      pledgeBody:
        'Confirm our 24-hour cancellation promise to reactivate your weekend matches immediately.',
      pledgeButton: 'Pledge Attendance & Reactivate',
      rsvpConfirmed: 'Attendance Confirmed',
      rsvpCheckedIn: 'Checked In at Venue',
      rsvpDeclined: 'Passed This Match',
      checkInVenue: 'Check In at Venue',
      cancelSeat: 'Cancel RSVP',
      icebreakersHeading: 'Table conversation starters',
      feedbackShortcut: 'Share hangout feedback',
      noShowPolicy:
        'Cancel at least 12 hours ahead if plans change. Two unannounced no-shows pause matching.',
      happeningTodayPill: 'Happening Today',
      meeting2ConfirmedPill: 'Meeting #2 Confirmed',
      iveArrivedBtn: "I've arrived",
      arrivedToast: 'Checked in! Enjoy the meetup.',
      completeMeetupBtn: 'Complete Meetup & Give Feedback',
      screen12Heading: 'How was your first meetup?',
      q1FeelWelcome: 'Did you feel welcome?',
      q2MeetAgain: 'Would you meet this group again?',
      q3Additional: 'Any additional feedback?',
      q3Placeholder: 'Share thoughts on the venue, host, or conversation (optional)...',
      submitFeedbackBtn: 'Submit',
      screen13Heading: 'Ready for the next meetup?',
      nextMeetupCardTitle: 'Same Group. Next Thursday, 7:00 PM',
      confirmNextMeetupBtn: 'Confirm Next Meetup',
      declineExitBtn: 'Decline / Exit Circle',
      exitConfirmedTitle: 'You have left this circle',
      exitConfirmedBody:
        'Thanks for letting us know. You can discover a new Delhi circle whenever you are ready.',
      findAnotherCircleBtn: 'Explore New Circles',
      rebookSuccessHeading: "You're in.",
      inviteFriendBtn: 'Invite a friend',
      copiedToast: 'Copied!',
      referralMessage: 'Know someone new in Delhi? Send them Frangout',
      activityLabel: 'Activity',
      proceedToMeetupBtn: 'Proceed to Meetup',
      finaleBadge: 'Circle Finale',
      sameGroupLabel: 'Same Group',
      finaleCompleteHeading: 'Week-4 Finale Complete',
      continueCycleBtn: 'Continue with Same Group',
      findingAnotherCircle: 'Finding another compatible circle near you...',
      noMoreCirclesTitle: 'No more circles match right now',
      noMoreCirclesBody:
        'You have browsed all active Delhi circles right now. Join the waitlist for upcoming tables or reset to browse again.',
      resetBrowseBtn: 'Reset & browse circles again',
    },
    feedback: {
      tabFeedback: 'Hangout Feedback',
      tabSafety: 'Safety Report',
      feedbackTitle: 'How was your circle?',
      feedbackSubtitle:
        'Your notes help us tune future Delhi matches and venues.',
      ratingLabel: 'Overall circle energy (1–5)',
      allShowedLabel: 'Did everyone who RSVPed show up?',
      yes: 'Yes',
      no: 'No',
      meetAgainLabel: 'Would you hang out with this circle again?',
      maybe: 'Maybe',
      notesLabel: 'Venue & conversation notes (optional)',
      notesPlaceholder: 'Quiet corner at Blue Tokai, great conversation...',
      submitFeedback: 'Submit Feedback',
      feedbackSuccess: 'Thank you. Your feedback has been saved to Supabase.',
      safetyTitle: 'Report an issue',
      safetySubtitle:
        'Report harassment, safety concerns, no-shows, or payment issues privately.',
      safetyCategoryLabel: 'Category',
      safetyDetailsLabel: 'Details (optional)',
      safetyDetailsPlaceholder:
        'Share any helpful context, venue details, or timing (optional).',
      safetyConfidential:
        'Handled confidentially by Frangout Delhi Trust & Safety.',
      submitSafety: 'Submit Report',
      submittingSafety: 'Submitting report...',
      safetySuccess:
        'Report received. Acknowledged within 5 minutes — our safety operator will review this within 24 hours.',
      reportAcknowledgedTitle: 'Report Submitted & Acknowledged',
      reportAcknowledgedSubtext:
        'We’ve received your report and queued it for safety review within 24 hours. You can track or manage it anytime in Profile → My Safety Reports.',
      doneBtn: 'Done',
      viewInProfileBtn: 'View in Profile',
    },
    profile: {
      title: 'Your Frangout Profile',
      reliabilityLabel: 'Attendance Reliability',
      noShowsUnit: 'no-shows',
      statusActive: 'Active Member',
      statusPaused: 'Paused',
      preferredLanguageLabel: 'Preferred language',
      activityBudgetLabel: 'Activity budget',
      upToBudgetPrefix: 'Up to',
      successfulMeetupsLabel: 'Successful meetups',
      showUpRateLabel: 'Show-up rate across all meetups',
      meetupHistoryTitle: 'Meetup History',
      statusAttended: 'Attended ✓',
      statusUpcoming: 'Upcoming',
      statusNoShow: 'Missed',
      syncingStats: 'Syncing live attendance...',
      editPreferences: 'Update Preferences',
      savePreferences: 'Save Changes',
      savedSuccess: 'Preferences updated in Supabase.',
      languageUpdatedToast: 'Language preference updated',
      updatePictureBtn: 'Update picture',
      uploadPictureBtn: 'Upload picture',
      photoUpdatedToast: 'Profile picture updated!',
      uploadingPhoto: 'Uploading...',
      rsvpHistory: 'Meetup History',
      noRsvpHistory: 'No meetups joined yet. Confirm a circle to see your attendance stats.',
      safetyReportsTitle: 'My Safety Reports',
      reportsCountSingular: 'Report',
      reportsCountPlural: 'Reports',
      noSafetyReports:
        'No issues reported. Your safety reports and their review status will appear here.',
      statusSubmitted: 'Submitted',
      statusReviewing: 'Reviewing',
      statusResolved: 'Resolved',
      noteSubmitted: 'Acknowledged within 5 mins',
      noteReviewing: 'Under safety operator review within 24 hrs',
      noteResolved: 'Action taken & case closed',
      syncingReports: 'Checking status...',
      refreshReports: 'Refresh',
      deleteReportBtn: 'Delete',
      deleteConfirmPrompt: 'Delete this report?',
      cancelDeleteBtn: 'Cancel',
      confirmDeleteBtn: 'Delete',
      deletingReport: 'Deleting...',
      reportDeletedToast: 'Safety report deleted.',
      signOut: 'Log Out',
    },
    nav: {
      circle: 'My Circle',
      feedback: 'Feedback',
      profile: 'Profile',
    },
    evaluator: {
      drawerTitle: 'Evaluator & Operator Tools',
      tabControls: 'Test Controls',
      tabOperator: 'Operator View',
      quickFillTitle: 'Quick-Fill Test Login',
      quickFillDesc: 'Populates phone 9876543210 and OTP 123456.',
      quickFillBtn: 'Fill 9876543210 / 123456',
      simTitle: 'State Simulators',
      simOffline: 'Simulate Offline State',
      simEmptyMatch: 'Simulate Empty Match State',
      simPaused: 'Simulate 2 No-Shows (Account Paused)',
      previewTitle: 'UI Preview (When Supabase Key Unset)',
      previewDesc:
        'Allows inspecting authenticated screens locally if SUPABASE_URL is still placeholder.',
      previewBtn: 'Enter Local Preview Session',
      operatorRefresh: 'Refresh Live Tables',
      lastFetched: 'Last synced',
      usersCount: 'Users',
      rsvpsCount: 'RSVPs',
      feedbackCount: 'Feedback',
      safetyCount: 'Safety Reports',
      repeatAttendanceLabel: '30-Day Repeat Attendance',
      noRows: 'No rows found in this table.',
    },
  },
  hi: {
    offlineBanner: 'आप ऑफ़लाइन हैं। कृपया अपना कनेक्शन जांचें और फिर प्रयास करें।',
    loading: 'Frangout से सिंक हो रहा है...',
    retry: 'फिर प्रयास करें',
    welcome: {
      headline: 'दिल्ली में नए हैं? अपने आसपास के सही लोगों से मिलें।',
      subtext:
        'पड़ोस, समय, भाषा और बजट के आधार पर 6–8 लोगों के छोटे सर्कल। कोई डेटिंग इरादा नहीं।',
      getStarted: 'शुरू करें',
      alreadyHaveAccount: 'मेरा पहले से खाता है',
    },
    auth: {
      loginBadge: 'वापसी पर स्वागत है',
      signupBadge: 'नया सर्कल खाता बनाएं',
      phoneHeading: 'अपना मोबाइल नंबर दर्ज करें',
      phonePlaceholder: '9876543210',
      phoneError: '10 अंकों का मान्य भारतीय मोबाइल नंबर दर्ज करें।',
      sendOtp: 'ओटीपी भेजें',
      dpdpFooter:
        'आगे बढ़कर आप हमारी शर्तों और गोपनीयता नीति (DPDP अनुपालक) से सहमत होते हैं।',
      otpHeading: '6 अंकों का ओटीपी दर्ज करें',
      otpSentTo: '+91 पर भेजा गया कोड:',
      pilotHint: 'पायलट टेस्ट ओटीपी: 123456',
      verifyOtp: 'ओटीपी सत्यापित करें',
      invalidOtp: 'अमान्य ओटीपी। कृपया जांचें और पुनः प्रयास करें।',
      resendIn: 'ओटीपी पुनः भेजें',
      resendOtp: 'ओटीपी पुनः भेजें',
      simulate60s: '60s सिमुलेट करें',
      otpResent: 'नया ओटीपी भेज दिया गया है।',
    },
    onboarding: {
      stepLabel: 'चरण',
      screen4Heading: 'आप दिल्ली में कहाँ रहते हैं?',
      travelSubLabel: 'यात्रा समय की सीमा',
      continueBtn: 'आगे बढ़ें',
      screen5Heading: 'आप आमतौर पर कब उपलब्ध होते हैं?',
      screen6Heading: 'पसंदीदा भाषा और बजट',
      languageSectionLabel: 'बातचीत की भाषा',
      budgetSectionLabel: 'अधिकतम गतिविधि बजट',
      upToLabel: 'अधिकतम',
      findCircleBtn: 'मेरा सर्कल खोजें',
      matchingLoading: '6–8 उपयुक्त साथियों से मिलान हो रहा है...',
      emptyTitle: 'अभी कोई सर्कल मैच नहीं मिला',
      emptySubtitle:
        'आपके चुने हुए क्षेत्र में अभी कोई खुला सर्कल नहीं है। वेटलिस्ट से जुड़ें और सर्कल बनते ही हम आपको सूचित करेंगे।',
      joinWaitlistBtn: 'वेटलिस्ट से जुड़ें',
      waitlistConfirmed:
        'आप वेटलिस्ट में जुड़ गए हैं! हमने इस क्षेत्र के लिए आपकी प्राथमिकताएं सहेज ली हैं।',
      errorTitle: 'मैच खोजने में समस्या आई। फिर प्रयास करें या वेटलिस्ट से जुड़ें।',
      neighbourhoodLabel: 'दिल्ली क्षेत्र',
      availabilityLabel: 'उपलब्धता',
      uploadPhotoLabel: 'प्रोफ़ाइल फ़ोटो अपलोड करें',
      updatePhotoLabel: 'फ़ोटो बदलें',
      optionalBadge: 'वैकल्पिक',
      uploadingPhoto: 'फ़ोटो अपलोड हो रही है...',
      photoPrivacyHint: 'केवल आपके मैच किए गए सर्कल को दिखाई देता है',
    },
    circle: {
      screen7Heading: 'आपका सर्कल तैयार है',
      peopleUnit: 'लोग',
      viewDetailsBtn: 'विवरण देखें',
      notAFitBtn: 'यह मेरे लिए नहीं है',
      hostedBy: 'होस्ट:',
      verifiedHost: 'सत्यापित होस्ट',
      peersHeading: 'कौन शामिल हो रहे हैं',
      trustPublicVenue: 'सार्वजनिक स्थान',
      trustHostIntro: 'होस्ट के नेतृत्व में 10 मिनट का संरचित परिचय',
      trustHostIntroShort: 'होस्ट के नेतृत्व में परिचय',
      trustNoDating: 'कोई डेटिंग इरादा नहीं',
      confirmAttendanceBtn: 'उपस्थिति की पुष्टि करें',
      reportIssueLink: 'समस्या की रिपोर्ट करें',
      screen9Heading: 'अपनी सीट पक्की करें',
      commitmentCheckbox:
        'मैं समझता/समझती हूँ कि यह एक फ्रेंडशिप सर्कल है (कोई डेटिंग इरादा नहीं) और मैं आने के लिए प्रतिबद्ध हूँ।',
      confirmBtn: 'पुष्टि करें',
      cancelBtn: 'रद्द करें',
      reminderHeading: 'रिमाइंडर सेट हो गया।',
      reminderSubtext: 'हम मीटिंग से 24 घंटे पहले आपको याद दिलाएंगे।',
      exactVenueLabel: 'पुष्ट स्थान',
      hostNoteLabel: 'होस्ट चेक-इन नोट',
      viewCircleBtn: 'सर्कल देखें',
      cancelReminderBtn: 'रिमाइंडर रद्द करें',
      reminderCancelledMsg: 'आपका RSVP रिमाइंडर रद्द कर दिया गया है।',
      kicker: 'इस वीकेंड दिल्ली NCR में',
      emptyTitle: 'अभी कोई सर्कल मैच नहीं मिला',
      emptyBody:
        'आपके चुने हुए क्षेत्र में अभी कोई और खुला सर्कल नहीं है। वेटलिस्ट से जुड़ें और सर्कल बनते ही हम आपको सूचित करेंगे।',
      adjustPrefs: 'प्राथमिकताएं अपडेट करें',
      refreshMatch: 'रिफ़्रेश करें',
      pausedBadge: 'खाता रोका गया · विश्वसनीयता नीति',
      pausedTitle: '2 बार अनुपस्थित रहने के कारण खाता रोका गया',
      pausedBody:
        'छोटी टेबल सभी की उपस्थिति पर निर्भर करती है। 2 कन्फ़र्म RSVP मिस होने के कारण नए मैच अस्थायी रूप से रोके गए हैं।',
      noShowLabel: 'दर्ज अनुपस्थिति (No-Shows)',
      pledgeTitle: 'नियमित रूप से जुड़ने के लिए तैयार हैं?',
      pledgeBody:
        'अपनी वीकेंड मैचिंग तुरंत फिर से शुरू करने के लिए उपस्थिति का वादा कन्फ़र्म करें।',
      pledgeButton: 'उपस्थिति का वादा करें और सक्रिय करें',
      rsvpConfirmed: 'उपस्थिति पक्की हो गई',
      rsvpCheckedIn: 'वेन्यू पर चेक-इन पूरा',
      rsvpDeclined: 'इस मैच को छोड़ा गया',
      checkInVenue: 'वेन्यू पर चेक-इन करें',
      cancelSeat: 'RSVP रद्द करें',
      icebreakersHeading: 'बातचीत शुरू करने के लिए विषय',
      feedbackShortcut: 'हैंगआउट फ़ीडबैक दें',
      noShowPolicy:
        'प्लान बदलने पर कम से कम 12 घंटे पहले रद्द करें। 2 बार बिना बताए न आने पर मैचिंग रुक जाती है।',
      happeningTodayPill: 'आज होने वाला है',
      meeting2ConfirmedPill: 'मीटिंग #2 पक्की हो गई',
      iveArrivedBtn: 'मैं पहुँच गया/गई हूँ',
      arrivedToast: 'चेक-इन पूरा! मीटअप का आनंद लें।',
      completeMeetupBtn: 'मीटअप पूरा करें और फ़ीडबैक दें',
      screen12Heading: 'आपका पहला मीटअप कैसा रहा?',
      q1FeelWelcome: 'क्या आपने स्वागत महसूस किया?',
      q2MeetAgain: 'क्या आप इस समूह से दोबारा मिलना चाहेंगे?',
      q3Additional: 'कोई अतिरिक्त फ़ीडबैक?',
      q3Placeholder: 'वेन्यू, होस्ट या बातचीत पर अपने विचार लिखें (वैकल्पिक)...',
      submitFeedbackBtn: 'सबमिट करें',
      screen13Heading: 'अगले मीटअप के लिए तैयार हैं?',
      nextMeetupCardTitle: 'वही समूह। अगला गुरुवार, शाम 7:00 बजे',
      confirmNextMeetupBtn: 'अगले मीटअप की पुष्टि करें',
      declineExitBtn: 'अस्वीकार करें / सर्कल छोड़ें',
      exitConfirmedTitle: 'आप इस सर्कल से बाहर हो गए हैं',
      exitConfirmedBody:
        'सूचित करने के लिए धन्यवाद। जब चाहें, आप नया दिल्ली सर्कल खोज सकते हैं।',
      findAnotherCircleBtn: 'नए सर्कल देखें',
      rebookSuccessHeading: 'आप शामिल हैं।',
      inviteFriendBtn: 'किसी मित्र को आमंत्रित करें',
      copiedToast: 'कॉपी हो गया!',
      referralMessage: 'Know someone new in Delhi? Send them Frangout',
      activityLabel: 'गतिविधि',
      proceedToMeetupBtn: 'मीटअप पर जाएँ',
      finaleBadge: 'सर्कल समापन',
      sameGroupLabel: 'वही समूह',
      finaleCompleteHeading: 'सप्ताह-4 समापन पूरा हुआ',
      continueCycleBtn: 'इसी समूह के साथ जारी रखें',
      findingAnotherCircle: 'आपके आसपास एक और उपयुक्त सर्कल खोज रहे हैं...',
      noMoreCirclesTitle: 'अभी कोई और उपयुक्त सर्कल उपलब्ध नहीं है',
      noMoreCirclesBody:
        'आपने अभी सभी सक्रिय दिल्ली सर्कल देख लिए हैं। आने वाले सर्कल के लिए वेटलिस्ट से जुड़ें या फिर से देखने के लिए रीसेट करें।',
      resetBrowseBtn: 'रीसेट करें और सर्कल फिर से देखें',
    },
    feedback: {
      tabFeedback: 'हैंगआउट फ़ीडबैक',
      tabSafety: 'सुरक्षा रिपोर्ट',
      feedbackTitle: 'आपका सर्कल कैसा रहा?',
      feedbackSubtitle:
        'आपके विचार हमें भविष्य के दिल्ली मैच और कैफ़े बेहतर बनाने में मदद करते हैं।',
      ratingLabel: 'सर्कल का समग्र अनुभव (1–5)',
      allShowedLabel: 'क्या RSVP करने वाले सभी सदस्य आए?',
      yes: 'हाँ',
      no: 'नहीं',
      meetAgainLabel: 'क्या आप इस सर्कल से दोबारा मिलना चाहेंगे?',
      maybe: 'शायद',
      notesLabel: 'वेन्यू और बातचीत पर टिप्पणी (वैकल्पिक)',
      notesPlaceholder: 'ब्लू टोकाई में बढ़िया माहौल और अच्छी बातचीत...',
      submitFeedback: 'फ़ीडबैक भेजें',
      feedbackSuccess: 'धन्यवाद। आपका फ़ीडबैक Supabase में सहेजा गया।',
      safetyTitle: 'समस्या की रिपोर्ट करें',
      safetySubtitle:
        'उत्पीड़न, सुरक्षा चिंता, अनुपस्थिति या भुगतान संबंधी समस्या की गोपनीय रिपोर्ट करें।',
      safetyCategoryLabel: 'श्रेणी',
      safetyDetailsLabel: 'विवरण (वैकल्पिक)',
      safetyDetailsPlaceholder:
        'कोई भी सहायक संदर्भ, स्थान या समय साझा करें (वैकल्पिक)।',
      safetyConfidential:
        'Frangout दिल्ली ट्रस्ट और सेफ़्टी टीम द्वारा गोपनीय रूप से देखा जाता है।',
      submitSafety: 'रिपोर्ट सबमिट करें',
      submittingSafety: 'रिपोर्ट सबमिट हो रही है...',
      safetySuccess:
        'रिपोर्ट प्राप्त हुई। 5 मिनट के भीतर स्वीकार की गई — हमारा सेफ़्टी ऑपरेटर 24 घंटे के भीतर इसकी समीक्षा करेगा।',
      reportAcknowledgedTitle: 'रिपोर्ट सबमिट और स्वीकार की गई',
      reportAcknowledgedSubtext:
        'हमें आपकी रिपोर्ट मिल गई है और 24 घंटे के भीतर सुरक्षा समीक्षा के लिए भेज दी गई है। आप इसे प्रोफ़ाइल → मेरी सुरक्षा रिपोर्ट्स में कभी भी ट्रैक या हटा सकते हैं।',
      doneBtn: 'हो गया',
      viewInProfileBtn: 'प्रोफ़ाइल में देखें',
    },
    profile: {
      title: 'आपकी Frangout प्रोफ़ाइल',
      reliabilityLabel: 'उपस्थिति विश्वसनीयता',
      noShowsUnit: 'अनुपस्थिति',
      statusActive: 'सक्रिय सदस्य',
      statusPaused: 'रोका गया',
      preferredLanguageLabel: 'पसंदीदा भाषा',
      activityBudgetLabel: 'गतिविधि बजट',
      upToBudgetPrefix: 'अधिकतम',
      successfulMeetupsLabel: 'सफल मीटअप',
      showUpRateLabel: 'सभी मीटअप में उपस्थिति दर',
      meetupHistoryTitle: 'मीटअप इतिहास',
      statusAttended: 'शामिल हुए ✓',
      statusUpcoming: 'आगामी',
      statusNoShow: 'छूटा हुआ',
      syncingStats: 'लाइव उपस्थिति सिंक हो रही है...',
      editPreferences: 'प्राथमिकताएं अपडेट करें',
      savePreferences: 'परिवर्तन सहेजें',
      savedSuccess: 'प्राथमिकताएं Supabase में अपडेट हो गईं।',
      languageUpdatedToast: 'भाषा प्राथमिकता अपडेट हो गई',
      updatePictureBtn: 'तस्वीर बदलें',
      uploadPictureBtn: 'तस्वीर अपलोड करें',
      photoUpdatedToast: 'प्रोफ़ाइल तस्वीर अपडेट हो गई!',
      uploadingPhoto: 'अपलोड हो रहा है...',
      rsvpHistory: 'मीटअप इतिहास',
      noRsvpHistory: 'अभी तक कोई मीटअप नहीं जुड़ा है। अपने आंकड़े देखने के लिए सर्कल कन्फ़र्म करें।',
      safetyReportsTitle: 'मेरी सुरक्षा रिपोर्ट्स',
      reportsCountSingular: 'रिपोर्ट',
      reportsCountPlural: 'रिपोर्ट्स',
      noSafetyReports:
        'अभी कोई समस्या रिपोर्ट नहीं की गई है। आपकी सुरक्षा रिपोर्ट और उनकी समीक्षा स्थिति यहाँ दिखाई देगी।',
      statusSubmitted: 'सबमिट किया गया',
      statusReviewing: 'समीक्षाधीन',
      statusResolved: 'हल हो गया',
      noteSubmitted: '5 मिनट के भीतर स्वीकार किया गया',
      noteReviewing: '24 घंटे के भीतर सेफ़्टी ऑपरेटर की समीक्षा में',
      noteResolved: 'कार्रवाई की गई और मामला बंद हुआ',
      syncingReports: 'स्थिति जांच रहे हैं...',
      refreshReports: 'रिफ़्रेश करें',
      deleteReportBtn: 'हटाएँ',
      deleteConfirmPrompt: 'क्या यह रिपोर्ट हटाएँ?',
      cancelDeleteBtn: 'रद्द करें',
      confirmDeleteBtn: 'हटाएँ',
      deletingReport: 'हटा रहे हैं...',
      reportDeletedToast: 'सुरक्षा रिपोर्ट हटा दी गई।',
      signOut: 'लॉग आउट करें',
    },
    nav: {
      circle: 'मेरा सर्कल',
      feedback: 'फ़ीडबैक',
      profile: 'प्रोफ़ाइल',
    },
    evaluator: {
      drawerTitle: 'Evaluator & Operator Tools',
      tabControls: 'टेस्ट नियंत्रण',
      tabOperator: 'Operator View',
      quickFillTitle: 'क्विक-फ़िल टेस्ट लॉगिन',
      quickFillDesc: 'फ़ोन 9876543210 और ओटीपी 123456 भरता है।',
      quickFillBtn: '9876543210 / 123456 भरें',
      simTitle: 'स्थिति सिमुलेटर',
      simOffline: 'ऑफ़लाइन स्थिति सिमुलेट करें',
      simEmptyMatch: 'खाली मैच स्थिति सिमुलेट करें',
      simPaused: '2 अनुपस्थिति (खाता रोका गया) सिमुलेट करें',
      previewTitle: 'UI पूर्वावलोकन (जब Supabase कुंजी सेट न हो)',
      previewDesc:
        'यदि SUPABASE_URL अभी प्लेसहोल्डर है तो सभी स्क्रीन देखने की अनुमति देता है।',
      previewBtn: 'लोकल प्रीव्यू सत्र खोलें',
      operatorRefresh: 'लाइव डेटा रिफ़्रेश करें',
      lastFetched: 'अंतिम सिंक',
      usersCount: 'यूज़र्स',
      rsvpsCount: 'RSVPs',
      feedbackCount: 'फ़ीडबैक',
      safetyCount: 'सेफ़्टी रिपोर्ट्स',
      repeatAttendanceLabel: '30-दिन दोहराई गई उपस्थिति',
      noRows: 'इस तालिका में कोई डेटा नहीं मिला।',
    },
  },
};
