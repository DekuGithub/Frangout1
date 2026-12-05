import type {
  AttendanceStatsSummary,
  MeetupHistoryEntry,
  RsvpRecord,
} from '../types/frangout';
import {
  clampMeetingNumber,
  deriveMeetingNumberFromRsvp,
  getMeetingSession,
} from './meetingSchedule';

export function formatMaskedPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    return `+91 XXXXX-${last10.slice(5)}`;
  }
  if (digits.length > 5) {
    return `+91 ${'X'.repeat(digits.length - 5)}-${digits.slice(-5)}`;
  }
  return `+91 ${phone}`;
}

const COMMITTED_STATUSES = new Set([
  'CONFIRMED',
  'ATTENDED',
  'CHECKED_IN',
  'NO_SHOW',
]);

function expandSupabaseRsvpToEntries(rsvp: RsvpRecord): MeetupHistoryEntry[] {
  const upper = (rsvp.status || '').toUpperCase();
  if (!COMMITTED_STATUSES.has(upper)) {
    return [];
  }

  const derivedNum = deriveMeetingNumberFromRsvp(rsvp);
  const totalSessionsForRow =
    typeof rsvp.meeting_number === 'number' && rsvp.meeting_number >= 2
      ? clampMeetingNumber(rsvp.meeting_number)
      : rsvp.second_meeting_confirmed
        ? Math.max(2, derivedNum)
        : 1;

  const circleTitle = rsvp.circle_title || 'South Delhi Weeknight Circle';
  const entries: MeetupHistoryEntry[] = [];

  for (let m = 1; m <= totalSessionsForRow; m++) {
    const sessionTemplate = getMeetingSession(m, null);
    const isLatest = m === totalSessionsForRow;

    let entryStatus: MeetupHistoryEntry['status'];
    if (!isLatest) {
      entryStatus = 'ATTENDED';
    } else if (
      rsvp.first_meeting_attended === true ||
      upper === 'ATTENDED' ||
      upper === 'CHECKED_IN'
    ) {
      entryStatus = 'ATTENDED';
    } else if (upper === 'NO_SHOW') {
      entryStatus = 'NO_SHOW';
    } else {
      entryStatus = 'CONFIRMED';
    }

    entries.push({
      key: `${rsvp.id}-m${m}`,
      circleId: rsvp.circle_id,
      circleTitle,
      meetingNumber: m,
      venueName:
        isLatest && rsvp.venue_name
          ? rsvp.venue_name
          : sessionTemplate.venueExact,
      meetupTime:
        isLatest && rsvp.meetup_time
          ? rsvp.meetup_time
          : sessionTemplate.dateTimeLabel,
      status: entryStatus,
      updatedAt: rsvp.updated_at || rsvp.created_at || new Date().toISOString(),
    });
  }

  return entries;
}

export function computeAttendanceStats(
  rsvps: RsvpRecord[],
  sessionMeetups: MeetupHistoryEntry[]
): AttendanceStatsSummary {
  const sessionCircleIds = new Set(sessionMeetups.map((item) => item.circleId));

  // For circles that don't have live session overrides yet, derive entries directly from Supabase rsvps.
  const supabaseEntries: MeetupHistoryEntry[] = [];
  for (const row of rsvps) {
    if (sessionCircleIds.has(row.circle_id)) {
      continue;
    }
    supabaseEntries.push(...expandSupabaseRsvpToEntries(row));
  }

  // Combine Supabase historical entries + current session entries, deduplicating by circleId + meetingNumber.
  const mergedMap = new Map<string, MeetupHistoryEntry>();

  for (const entry of supabaseEntries) {
    mergedMap.set(`${entry.circleId}-m${entry.meetingNumber}`, entry);
  }

  // Also preserve any Supabase entries for the active circle if sessionMeetups didn't cover an earlier meetingNumber
  for (const row of rsvps) {
    if (!sessionCircleIds.has(row.circle_id)) continue;
    for (const entry of expandSupabaseRsvpToEntries(row)) {
      const k = `${entry.circleId}-m${entry.meetingNumber}`;
      if (!mergedMap.has(k)) {
        mergedMap.set(k, entry);
      }
    }
  }

  for (const sessionEntry of sessionMeetups) {
    mergedMap.set(
      `${sessionEntry.circleId}-m${sessionEntry.meetingNumber}`,
      sessionEntry
    );
  }

  const history = Array.from(mergedMap.values()).sort((a, b) => {
    if (a.circleId === b.circleId) {
      return a.meetingNumber - b.meetingNumber;
    }
    const timeA = Date.parse(a.updatedAt) || 0;
    const timeB = Date.parse(b.updatedAt) || 0;
    return timeA - timeB;
  });

  const totalMeetups = history.length;
  const successfulMeetups = history.filter(
    (entry) => entry.status === 'ATTENDED'
  ).length;
  const showUpPercentage =
    totalMeetups > 0
      ? Math.round((successfulMeetups / totalMeetups) * 100)
      : 0;

  return {
    totalMeetups,
    successfulMeetups,
    showUpPercentage,
    history,
  };
}
