import type {
  CircleMatch,
  MeetingSessionDetails,
  RsvpRecord,
} from '../types/frangout';

export const TOTAL_CIRCLE_MEETINGS = 4;

const WEEKLY_SCHEDULE: readonly MeetingSessionDetails[] = [
  {
    meetingNumber: 1,
    totalMeetings: TOTAL_CIRCLE_MEETINGS,
    dateLabel: 'Thursday, 26 Nov',
    timeLabel: '7:00 PM',
    dateTimeLabel: 'Thursday, 26 Nov • 7:00 PM',
    venueType: 'Cafe',
    areaLabel: 'South Delhi',
    venueExact: 'Blue Tokai Coffee Roasters, Saket',
    activity: 'Welcome & 10-min Host Intro',
    isFinale: false,
  },
  {
    meetingNumber: 2,
    totalMeetings: TOTAL_CIRCLE_MEETINGS,
    dateLabel: 'Thursday, 3 Dec',
    timeLabel: '7:00 PM',
    dateTimeLabel: 'Thursday, 3 Dec • 7:00 PM',
    venueType: 'Cafe',
    areaLabel: 'South Delhi',
    venueExact: 'Third Wave Coffee, GK-2',
    activity: 'Casual Coffee & Board Games',
    isFinale: false,
  },
  {
    meetingNumber: 3,
    totalMeetings: TOTAL_CIRCLE_MEETINGS,
    dateLabel: 'Thursday, 10 Dec',
    timeLabel: '7:00 PM',
    dateTimeLabel: 'Thursday, 10 Dec • 7:00 PM',
    venueType: 'Rooftop Bistro',
    areaLabel: 'South Delhi',
    venueExact: 'Jugmug Thela, Champa Gali',
    activity: 'Evening Walk & Chai',
    isFinale: false,
  },
  {
    meetingNumber: 4,
    totalMeetings: TOTAL_CIRCLE_MEETINGS,
    dateLabel: 'Thursday, 17 Dec',
    timeLabel: '7:00 PM',
    dateTimeLabel: 'Thursday, 17 Dec • 7:00 PM',
    venueType: 'Cafe',
    areaLabel: 'South Delhi',
    venueExact: 'Diggin, Anand Lok',
    activity: 'Week-4 Wrap-Up & Circle Continuation',
    isFinale: true,
  },
];

export function clampMeetingNumber(num?: number | null): number {
  if (typeof num !== 'number' || Number.isNaN(num)) return 1;
  return Math.min(TOTAL_CIRCLE_MEETINGS, Math.max(1, Math.floor(num)));
}

export function deriveMeetingNumberFromRsvp(rsvp: RsvpRecord | null): number {
  if (!rsvp) return 1;
  if (typeof rsvp.meeting_number === 'number' && rsvp.meeting_number >= 1) {
    return clampMeetingNumber(rsvp.meeting_number);
  }
  if (rsvp.second_meeting_confirmed) {
    return 2;
  }
  return 1;
}

export function getMeetingSession(
  meetingNumber: number,
  circle?: CircleMatch | null
): MeetingSessionDetails {
  const safeNum = clampMeetingNumber(meetingNumber);
  const template = WEEKLY_SCHEDULE[safeNum - 1];

  if (safeNum === 1 && circle) {
    return {
      ...template,
      dateLabel: circle.meetup_date || template.dateLabel,
      timeLabel: circle.meetup_time || template.timeLabel,
      dateTimeLabel: circle.date_time_label || template.dateTimeLabel,
      venueType: circle.venue_type || template.venueType,
      areaLabel: circle.neighbourhood || template.areaLabel,
      venueExact: circle.venue_exact || template.venueExact,
    };
  }

  if (circle && circle.neighbourhood) {
    return {
      ...template,
      areaLabel: circle.neighbourhood,
    };
  }

  return template;
}
