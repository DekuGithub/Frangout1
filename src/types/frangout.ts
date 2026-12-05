export type Language = 'en' | 'hi';

export type AuthStep = 'welcome' | 'phone' | 'otp';

export type AuthMode = 'signup' | 'login';

export type OnboardingStep = 4 | 5 | 6;

export type CircleScreenStep =
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 'waitlist';

export type AppTab = 'circle' | 'feedback' | 'profile';

export type RsvpStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ATTENDED'
  | 'DECLINED'
  | 'CHECKED_IN'
  | 'CANCELLED'
  | 'NO_SHOW'
  | 'pending'
  | 'confirmed'
  | 'attended'
  | 'declined'
  | 'checked_in'
  | 'cancelled'
  | 'no_show';

export interface UserProfile {
  id: string;
  phone: string;
  name?: string;
  age?: number;
  neighbourhood: string;
  travel_tolerance: string;
  availability: string[];
  languages: string[];
  budget_max: number;
  no_show_count: number;
  is_paused: boolean;
  status: 'active' | 'paused';
  profile_photo_url?: string;
  avatar_url?: string;
  created_at?: string;
}

export interface CircleMemberPreview {
  first_name: string;
  age: number;
  neighbourhood: string;
  role: string;
}

export interface CircleMatch {
  id: string;
  title: string;
  neighbourhood: string;
  venue_type: string;
  venue_name: string;
  venue_exact: string;
  venue_address: string;
  meetup_date: string;
  meetup_time: string;
  date_time_label: string;
  cost_range: string;
  language: string;
  host_name: string;
  host_verified: boolean;
  host_checkin_note: string;
  joined_count: number;
  group_size: number;
  age_range: string;
  peer_tags: string[];
  shared_interests: string[];
  icebreakers: string[];
  members: CircleMemberPreview[];
  status: 'open' | 'confirmed' | 'completed';
}

export interface MeetingSessionDetails {
  meetingNumber: number;
  totalMeetings: number;
  dateLabel: string;
  timeLabel: string;
  dateTimeLabel: string;
  venueType: string;
  areaLabel: string;
  venueExact: string;
  activity: string;
  isFinale: boolean;
}

export interface RsvpRecord {
  id: string;
  user_id: string;
  circle_id: string;
  circle_title?: string;
  venue_name?: string;
  meetup_time?: string;
  status: RsvpStatus;
  meeting_number?: number;
  first_meeting_attended?: boolean;
  second_meeting_confirmed?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MeetupHistoryEntry {
  key: string;
  circleId: string;
  circleTitle: string;
  meetingNumber: number;
  venueName: string;
  meetupTime: string;
  status: 'ATTENDED' | 'CONFIRMED' | 'NO_SHOW';
  updatedAt: string;
}

export interface AttendanceStatsSummary {
  totalMeetups: number;
  successfulMeetups: number;
  showUpPercentage: number;
  history: MeetupHistoryEntry[];
}

export interface FeedbackRecord {
  id: string;
  user_id: string;
  circle_id: string;
  rating: number;
  all_showed_up?: boolean;
  would_meet_again: 'yes' | 'maybe' | 'no';
  notes: string;
  created_at?: string;
}

export type NormalizedSafetyStatus = 'SUBMITTED' | 'REVIEWING' | 'RESOLVED';

export interface SafetyReportRecord {
  id: string;
  reporter_id: string;
  user_id?: string | null;
  user_phone?: string | null;
  circle_id?: string | null;
  circle_title?: string | null;
  category: string;
  details: string;
  status: string;
  created_at?: string;
}

export interface WaitlistRecord {
  id?: string;
  user_id?: string;
  phone: string;
  neighbourhood: string;
  travel_tolerance: string;
  availability: string[];
  languages: string[];
  budget_max: number;
  created_at?: string;
}

export interface OperatorTableResult<T> {
  rows: T[];
  count: number;
  error: string | null;
}

export interface OperatorSnapshot {
  users: OperatorTableResult<Record<string, unknown>>;
  rsvps: OperatorTableResult<Record<string, unknown>>;
  feedback: OperatorTableResult<Record<string, unknown>>;
  safety_reports: OperatorTableResult<Record<string, unknown>>;
  repeatConfirmedCount: number;
  fetchedAt: string;
}
