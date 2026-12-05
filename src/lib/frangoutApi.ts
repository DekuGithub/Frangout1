import {
  assertOnlineAndConfigured,
  formatSupabaseError,
  FrangoutServiceError,
} from './supabase';
import type {
  CircleMatch,
  CircleMemberPreview,
  FeedbackRecord,
  NormalizedSafetyStatus,
  OperatorSnapshot,
  OperatorTableResult,
  RsvpRecord,
  RsvpStatus,
  SafetyReportRecord,
  UserProfile,
  WaitlistRecord,
} from '../types/frangout';

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '').slice(-10);
}

function mapUserRow(row: Record<string, unknown>): UserProfile {
  const noShowCount =
    typeof row.no_show_count === 'number'
      ? row.no_show_count
      : Number(row.no_show_count ?? 0);
  const isPaused =
    Boolean(row.is_paused) ||
    row.status === 'paused' ||
    noShowCount >= 2;

  const photoUrl = row.profile_photo_url
    ? String(row.profile_photo_url)
    : row.avatar_url
      ? String(row.avatar_url)
      : undefined;

  return {
    id: String(row.id ?? ''),
    phone: String(row.phone ?? ''),
    name: row.name ? String(row.name) : undefined,
    age: row.age !== undefined && row.age !== null ? Number(row.age) : undefined,
    neighbourhood: String(
      row.neighbourhood ?? row.neighborhood ?? 'South Delhi'
    ),
    travel_tolerance: String(row.travel_tolerance ?? '30 min'),
    availability: Array.isArray(row.availability)
      ? row.availability.map(String)
      : [],
    languages: Array.isArray(row.languages)
      ? row.languages.map(String)
      : ['English/Hindi'],
    budget_max:
      typeof row.budget_max === 'number'
        ? row.budget_max
        : Number(row.budget_max ?? 800),
    no_show_count: Number.isNaN(noShowCount) ? 0 : noShowCount,
    is_paused: isPaused,
    status: isPaused ? 'paused' : 'active',
    profile_photo_url: photoUrl,
    avatar_url: photoUrl,
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapCircleRow(row: Record<string, unknown>): CircleMatch {
  const rawMembers = Array.isArray(row.members) ? row.members : [];
  const members: CircleMemberPreview[] = rawMembers.map((m) => {
    const item = (typeof m === 'object' && m !== null ? m : {}) as Record<
      string,
      unknown
    >;
    return {
      first_name: String(item.first_name ?? item.name ?? 'Member'),
      age: typeof item.age === 'number' ? item.age : Number(item.age ?? 25),
      neighbourhood: String(
        item.neighbourhood ?? item.neighborhood ?? 'Delhi NCR'
      ),
      role: String(item.role ?? 'Circle Member'),
    };
  });

  const neighbourhood = String(
    row.neighbourhood ?? row.neighborhood ?? 'South Delhi'
  );
  const meetupDate = String(
    row.meeting_date ?? row.meetup_date ?? 'Thursday, 26 Nov'
  );
  const meetupTime = String(
    row.meeting_time ?? row.meetup_time ?? '7:00 PM'
  );
  const dateTimeLabel = row.date_time
    ? String(row.date_time)
    : `${meetupDate} • ${meetupTime}`;

  const groupSize =
    typeof row.group_size === 'number'
      ? row.group_size
      : typeof row.capacity === 'number'
        ? row.capacity
        : 8;
  const joinedCount =
    typeof row.joined_count === 'number'
      ? row.joined_count
      : members.length > 0
        ? members.length
        : 6;

  const peerTags: string[] = Array.isArray(row.peer_tags)
    ? row.peer_tags.map(String)
    : members.length > 0
      ? members.map((m) => `${m.age}, ${m.neighbourhood} • ${m.role}`)
      : [
          `27, ${neighbourhood} • Newcomer`,
          `25, ${neighbourhood} • Designer`,
          `28, ${neighbourhood} • Analyst`,
          `24, ${neighbourhood} • Postgrad`,
          `26, ${neighbourhood} • Writer`,
          `29, ${neighbourhood} • Engineer`,
        ];

  const hostName = String(row.host_name ?? 'Priya');
  const venueExact = String(
    row.venue_exact ??
      row.venue_name ??
      'Blue Tokai Coffee Roasters, Saket'
  );
  const languageLabel = Array.isArray(row.languages)
    ? row.languages.map(String).join(' / ')
    : String(row.language ?? row.languages ?? 'English / Hindi');

  return {
    id: String(row.id ?? ''),
    title: String(row.title ?? `${neighbourhood} Weeknight Circle`),
    neighbourhood,
    venue_type: String(row.venue_type ?? 'Cafe'),
    venue_name: String(row.venue_name ?? venueExact),
    venue_exact: venueExact,
    venue_address: String(row.venue_address ?? neighbourhood),
    meetup_date: meetupDate,
    meetup_time: meetupTime,
    date_time_label: dateTimeLabel,
    cost_range: String(row.cost_range ?? '₹200–₹400'),
    language: languageLabel,
    host_name: hostName,
    host_verified:
      row.host_verified !== undefined ? Boolean(row.host_verified) : true,
    host_checkin_note: String(
      row.host_checkin_note ??
        `Look for ${hostName} near the main table and share your Frangout check-in.`
    ),
    joined_count: joinedCount,
    group_size: groupSize,
    age_range: String(row.age_range ?? '22–30'),
    peer_tags: peerTags,
    shared_interests: Array.isArray(row.shared_interests)
      ? row.shared_interests.map(String)
      : [],
    icebreakers: Array.isArray(row.icebreakers)
      ? row.icebreakers.map(String)
      : [
          'What brought you to Delhi NCR, or which neighbourhood feels most like home?',
          'What is one underrated spot in Delhi you would take a friend to?',
          'What small hobby or side project are you enjoying outside work?',
        ],
    members,
    status:
      row.status === 'confirmed' || row.status === 'completed'
        ? row.status
        : 'open',
  };
}

export function sortCirclesByNeighbourhood(
  circles: CircleMatch[],
  preferredNeighbourhood: string
): CircleMatch[] {
  const target = preferredNeighbourhood.trim().toLowerCase();
  return [...circles].sort((a, b) => {
    const aMatches = a.neighbourhood.trim().toLowerCase() === target ? 0 : 1;
    const bMatches = b.neighbourhood.trim().toLowerCase() === target ? 0 : 1;
    return aMatches - bMatches;
  });
}

export async function fetchAllActiveCircles(
  preferredNeighbourhood: string,
  isOffline: boolean
): Promise<CircleMatch[]> {
  const client = assertOnlineAndConfigured(isOffline);

  const { data: activeRows, error: activeError } = await client
    .from('circles')
    .select('*')
    .eq('status', 'ACTIVE')
    .order('created_at', { ascending: false });

  if (activeError) {
    throw new FrangoutServiceError(formatSupabaseError(activeError));
  }

  let rows = activeRows ?? [];

  if (rows.length === 0) {
    const { data: fallbackRows, error: fallbackError } = await client
      .from('circles')
      .select('*')
      .in('status', ['active', 'open', 'OPEN'])
      .order('created_at', { ascending: false });

    if (fallbackError) {
      throw new FrangoutServiceError(formatSupabaseError(fallbackError));
    }
    rows = fallbackRows ?? [];
  }

  const mapped = rows.map((row) => mapCircleRow(row as Record<string, unknown>));
  return sortCirclesByNeighbourhood(mapped, preferredNeighbourhood);
}

export function isValidIndianMobile(phone: string): boolean {
  return /^[6-9]\d{9}$/.test(phone);
}

export async function requestPhoneOtp(
  phone: string,
  isOffline: boolean
): Promise<{ exists: boolean }> {
  const client = assertOnlineAndConfigured(isOffline);
  const cleanPhone = normalizePhone(phone);

  if (!isValidIndianMobile(cleanPhone)) {
    throw new FrangoutServiceError(
      'Enter a valid 10-digit Indian mobile number.'
    );
  }

  const { data, error } = await client
    .from('users')
    .select('id')
    .eq('phone', cleanPhone)
    .maybeSingle();

  if (error) {
    throw new FrangoutServiceError(formatSupabaseError(error));
  }

  return { exists: Boolean(data) };
}

export async function verifyOtpAndUpsertUser(
  phone: string,
  otp: string,
  isOffline: boolean
): Promise<{ user: UserProfile; hasActiveRsvp: boolean }> {
  const cleanPhone = normalizePhone(phone);
  const cleanOtp = otp.trim();

  if (!isValidIndianMobile(cleanPhone)) {
    throw new FrangoutServiceError(
      'Enter a valid 10-digit Indian mobile number.'
    );
  }
  if (cleanOtp !== '123456') {
    throw new FrangoutServiceError(
      'Invalid OTP. Please check and try again.'
    );
  }

  const client = assertOnlineAndConfigured(isOffline);

  const { data: existing, error: lookupError } = await client
    .from('users')
    .select('*')
    .eq('phone', cleanPhone)
    .maybeSingle();

  if (lookupError) {
    throw new FrangoutServiceError(formatSupabaseError(lookupError));
  }

  let userRow: Record<string, unknown>;

  if (existing && existing.id) {
    const { data: updated, error: updateError } = await client
      .from('users')
      .update({ phone: cleanPhone })
      .eq('id', existing.id)
      .select('*')
      .single();

    if (updateError) {
      throw new FrangoutServiceError(formatSupabaseError(updateError));
    }
    userRow = updated as Record<string, unknown>;
  } else {
    const { data: inserted, error: insertError } = await client
      .from('users')
      .insert({
        phone: cleanPhone,
        no_show_count: 0,
        is_paused: false,
        status: 'active',
      })
      .select('*')
      .single();

    if (insertError) {
      throw new FrangoutServiceError(formatSupabaseError(insertError));
    }
    userRow = inserted as Record<string, unknown>;
  }

  const user = mapUserRow(userRow);

  const { data: activeRsvp, error: rsvpError } = await client
    .from('rsvps')
    .select('id, status')
    .eq('user_id', user.id)
    .in('status', [
      'CONFIRMED',
      'confirmed',
      'ATTENDED',
      'attended',
      'CHECKED_IN',
      'checked_in',
      'PENDING',
      'pending',
    ])
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (rsvpError) {
    throw new FrangoutServiceError(formatSupabaseError(rsvpError));
  }

  return {
    user,
    hasActiveRsvp: Boolean(activeRsvp),
  };
}

export async function saveOnboardingPreferencesAndFindCircle(
  params: {
    userId: string;
    phone: string;
    neighbourhood: string;
    travel_tolerance: string;
    availability: string[];
    languages: string[];
    budget_max: number;
  },
  isOffline: boolean
): Promise<{
  user: UserProfile;
  circles: CircleMatch[];
  circle: CircleMatch | null;
  rsvp: RsvpRecord | null;
}> {
  const client = assertOnlineAndConfigured(isOffline);
  const cleanPhone = normalizePhone(params.phone);

  const payload = {
    phone: cleanPhone,
    neighbourhood: params.neighbourhood,
    travel_tolerance: params.travel_tolerance,
    availability: params.availability,
    languages: params.languages,
    budget_max: params.budget_max,
  };

  let savedUserRow: Record<string, unknown>;

  if (params.userId && !params.userId.startsWith('preview-')) {
    const { data, error } = await client
      .from('users')
      .update(payload)
      .eq('id', params.userId)
      .select('*')
      .single();

    if (error) {
      throw new FrangoutServiceError(formatSupabaseError(error));
    }
    savedUserRow = data as Record<string, unknown>;
  } else {
    const { data: existing, error: lookupError } = await client
      .from('users')
      .select('id')
      .eq('phone', cleanPhone)
      .maybeSingle();

    if (lookupError) {
      throw new FrangoutServiceError(formatSupabaseError(lookupError));
    }

    if (existing && existing.id) {
      const { data, error } = await client
        .from('users')
        .update(payload)
        .eq('id', existing.id)
        .select('*')
        .single();
      if (error) {
        throw new FrangoutServiceError(formatSupabaseError(error));
      }
      savedUserRow = data as Record<string, unknown>;
    } else {
      const { data, error } = await client
        .from('users')
        .insert({
          ...payload,
          no_show_count: 0,
          is_paused: false,
          status: 'active',
        })
        .select('*')
        .single();
      if (error) {
        throw new FrangoutServiceError(formatSupabaseError(error));
      }
      savedUserRow = data as Record<string, unknown>;
    }
  }

  const savedUser = mapUserRow(savedUserRow);
  const orderedCircles = await fetchAllActiveCircles(
    params.neighbourhood,
    isOffline
  );

  if (orderedCircles.length === 0) {
    return { user: savedUser, circles: [], circle: null, rsvp: null };
  }

  const matchedCircle = orderedCircles[0];

  const { data: rsvpData, error: rsvpError } = await client
    .from('rsvps')
    .select('*')
    .eq('user_id', savedUser.id)
    .eq('circle_id', matchedCircle.id)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (rsvpError) {
    throw new FrangoutServiceError(formatSupabaseError(rsvpError));
  }

  return {
    user: savedUser,
    circles: orderedCircles,
    circle: matchedCircle,
    rsvp: rsvpData ? (rsvpData as RsvpRecord) : null,
  };
}

export async function fetchNextMatchingCircle(
  neighbourhood: string,
  excludedCircleIds: string[],
  isOffline: boolean
): Promise<CircleMatch | null> {
  const orderedCircles = await fetchAllActiveCircles(neighbourhood, isOffline);
  const nextCircle = orderedCircles.find(
    (c) => !excludedCircleIds.includes(c.id)
  );
  return nextCircle ?? null;
}

export async function joinCircleWaitlist(
  record: Omit<WaitlistRecord, 'id' | 'created_at'>,
  isOffline: boolean
): Promise<WaitlistRecord> {
  const client = assertOnlineAndConfigured(isOffline);

  const { data, error } = await client
    .from('waitlist')
    .insert({
      user_id: record.user_id ?? null,
      phone: normalizePhone(record.phone),
      neighbourhood: record.neighbourhood,
      travel_tolerance: record.travel_tolerance,
      availability: record.availability,
      languages: record.languages,
      budget_max: record.budget_max,
    })
    .select('*')
    .single();

  if (error) {
    throw new FrangoutServiceError(formatSupabaseError(error));
  }

  return data as WaitlistRecord;
}

export async function upsertUserProfile(
  profile: Omit<UserProfile, 'id' | 'created_at'> & { id?: string },
  isOffline: boolean
): Promise<UserProfile> {
  const client = assertOnlineAndConfigured(isOffline);
  const cleanPhone = normalizePhone(profile.phone);

  const payload = {
    ...(profile.id ? { id: profile.id } : {}),
    phone: cleanPhone,
    neighbourhood: profile.neighbourhood,
    travel_tolerance: profile.travel_tolerance,
    availability: profile.availability,
    languages: profile.languages,
    budget_max: profile.budget_max,
    no_show_count: profile.no_show_count,
    is_paused: profile.no_show_count >= 2 || profile.is_paused,
    status: profile.no_show_count >= 2 || profile.is_paused ? 'paused' : 'active',
  };

  const { data: existing, error: lookupError } = await client
    .from('users')
    .select('id')
    .eq('phone', cleanPhone)
    .maybeSingle();

  if (lookupError) {
    throw new FrangoutServiceError(formatSupabaseError(lookupError));
  }

  if (existing && existing.id) {
    const { data: updated, error: updateError } = await client
      .from('users')
      .update(payload)
      .eq('id', existing.id)
      .select('*')
      .single();

    if (updateError) {
      throw new FrangoutServiceError(formatSupabaseError(updateError));
    }
    return mapUserRow(updated as Record<string, unknown>);
  }

  const { data: inserted, error: insertError } = await client
    .from('users')
    .insert(payload)
    .select('*')
    .single();

  if (insertError) {
    throw new FrangoutServiceError(formatSupabaseError(insertError));
  }
  return mapUserRow(inserted as Record<string, unknown>);
}

export async function fetchActiveCircleAndRsvp(
  userId: string,
  neighbourhood: string,
  isOffline: boolean
): Promise<{
  circles: CircleMatch[];
  circle: CircleMatch | null;
  rsvp: RsvpRecord | null;
}> {
  const client = assertOnlineAndConfigured(isOffline);
  const orderedCircles = await fetchAllActiveCircles(neighbourhood, isOffline);

  if (orderedCircles.length === 0) {
    return { circles: [], circle: null, rsvp: null };
  }

  const { data: rsvpRows, error: rsvpError } = await client
    .from('rsvps')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(10);

  if (rsvpError) {
    throw new FrangoutServiceError(formatSupabaseError(rsvpError));
  }

  const latestActiveRsvp = (rsvpRows ?? []).find((r) => {
    const st = String((r as { status?: unknown }).status ?? '').toUpperCase();
    return st === 'CONFIRMED' || st === 'ATTENDED' || st === 'CHECKED_IN';
  }) as RsvpRecord | undefined;

  if (latestActiveRsvp) {
    const matchedIdx = orderedCircles.findIndex(
      (c) => c.id === latestActiveRsvp.circle_id
    );
    if (matchedIdx >= 0) {
      return {
        circles: orderedCircles,
        circle: orderedCircles[matchedIdx],
        rsvp: latestActiveRsvp,
      };
    }
  }

  const firstCircle = orderedCircles[0];
  const fallbackRsvp = (rsvpRows ?? []).find(
    (r) => String((r as { circle_id?: unknown }).circle_id) === firstCircle.id
  ) as RsvpRecord | undefined;

  return {
    circles: orderedCircles,
    circle: firstCircle,
    rsvp: fallbackRsvp ?? null,
  };
}

export async function submitRsvpAction(
  params: {
    userId: string;
    circle: CircleMatch;
    status: RsvpStatus;
    existingRsvpId?: string;
    meeting_number?: number;
    venue_name?: string;
    meetup_time?: string;
    first_meeting_attended?: boolean;
    second_meeting_confirmed?: boolean;
  },
  isOffline: boolean
): Promise<RsvpRecord> {
  const client = assertOnlineAndConfigured(isOffline);

  const basePayload: Record<string, unknown> = {
    user_id: params.userId,
    circle_id: params.circle.id,
    circle_title: params.circle.title,
    venue_name: params.venue_name ?? params.circle.venue_exact,
    meetup_time: params.meetup_time ?? params.circle.date_time_label,
    status: params.status,
    updated_at: new Date().toISOString(),
  };

  if (params.first_meeting_attended !== undefined) {
    basePayload.first_meeting_attended = params.first_meeting_attended;
  }
  if (params.second_meeting_confirmed !== undefined) {
    basePayload.second_meeting_confirmed = params.second_meeting_confirmed;
  }

  const payloadWithMeetingNumber: Record<string, unknown> =
    params.meeting_number !== undefined
      ? { ...basePayload, meeting_number: params.meeting_number }
      : basePayload;

  const persist = async (payload: Record<string, unknown>) => {
    if (params.existingRsvpId) {
      return client
        .from('rsvps')
        .update(payload)
        .eq('id', params.existingRsvpId)
        .select('*')
        .single();
    }
    return client.from('rsvps').insert(payload).select('*').single();
  };

  const firstAttempt = await persist(payloadWithMeetingNumber);

  if (firstAttempt.error) {
    const errMsg = `${firstAttempt.error.message ?? ''} ${firstAttempt.error.details ?? ''} ${firstAttempt.error.hint ?? ''}`.toLowerCase();
    const isMissingMeetingColumn =
      params.meeting_number !== undefined &&
      errMsg.includes('meeting_number');

    if (isMissingMeetingColumn) {
      const fallbackAttempt = await persist(basePayload);
      if (fallbackAttempt.error) {
        throw new FrangoutServiceError(
          formatSupabaseError(fallbackAttempt.error)
        );
      }
      return {
        ...(fallbackAttempt.data as RsvpRecord),
        meeting_number: params.meeting_number,
      };
    }

    throw new FrangoutServiceError(formatSupabaseError(firstAttempt.error));
  }

  const saved = firstAttempt.data as RsvpRecord;
  return params.meeting_number !== undefined &&
    saved.meeting_number === undefined
    ? { ...saved, meeting_number: params.meeting_number }
    : saved;
}

export async function fetchUserRsvps(
  userId: string,
  isOffline: boolean
): Promise<RsvpRecord[]> {
  const client = assertOnlineAndConfigured(isOffline);

  const { data, error } = await client
    .from('rsvps')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(100);

  if (error) {
    throw new FrangoutServiceError(formatSupabaseError(error));
  }
  return (data ?? []) as RsvpRecord[];
}

export async function requestAccountReactivation(
  userId: string,
  isOffline: boolean
): Promise<UserProfile> {
  const client = assertOnlineAndConfigured(isOffline);

  const { data, error } = await client
    .from('users')
    .update({
      no_show_count: 0,
      is_paused: false,
      status: 'active',
    })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    throw new FrangoutServiceError(formatSupabaseError(error));
  }

  return mapUserRow(data as Record<string, unknown>);
}

export async function submitHangoutFeedback(
  payload: Omit<FeedbackRecord, 'id' | 'created_at'>,
  isOffline: boolean
): Promise<FeedbackRecord> {
  const client = assertOnlineAndConfigured(isOffline);

  const insertPayload: Record<string, unknown> = {
    user_id: payload.user_id,
    circle_id: payload.circle_id,
    rating: payload.rating,
    would_meet_again: payload.would_meet_again,
    notes: payload.notes.trim(),
  };

  if (payload.all_showed_up !== undefined) {
    insertPayload.all_showed_up = payload.all_showed_up;
  }

  const { data, error } = await client
    .from('feedback')
    .insert(insertPayload)
    .select('*')
    .single();

  if (error) {
    throw new FrangoutServiceError(formatSupabaseError(error));
  }
  return data as FeedbackRecord;
}

export function normalizeSafetyReportStatus(
  rawStatus?: string | null
): NormalizedSafetyStatus {
  const upper = String(rawStatus ?? '').trim().toUpperCase();
  if (upper === 'RESOLVED' || upper === 'CLOSED') {
    return 'RESOLVED';
  }
  if (upper === 'REVIEWING' || upper === 'IN_REVIEW') {
    return 'REVIEWING';
  }
  return 'SUBMITTED';
}

export async function submitSafetyReport(
  payload: Omit<SafetyReportRecord, 'id' | 'created_at' | 'status'>,
  isOffline: boolean
): Promise<SafetyReportRecord> {
  const client = assertOnlineAndConfigured(isOffline);

  const basePayload = {
    reporter_id: payload.reporter_id,
    circle_id: payload.circle_id ?? null,
    category: payload.category,
    details: payload.details.trim(),
  };

  const extendedPayload: Record<string, unknown> = {
    ...basePayload,
    ...(payload.user_id ? { user_id: payload.user_id } : {}),
    ...(payload.user_phone ? { user_phone: normalizePhone(payload.user_phone) } : {}),
    ...(payload.circle_title ? { circle_title: payload.circle_title } : {}),
    status: 'SUBMITTED',
  };

  const firstAttempt = await client
    .from('safety_reports')
    .insert(extendedPayload)
    .select('*')
    .single();

  if (!firstAttempt.error && firstAttempt.data) {
    const saved = firstAttempt.data as SafetyReportRecord;
    return {
      ...saved,
      circle_title: saved.circle_title ?? payload.circle_title ?? null,
    };
  }

  const errMsg = `${firstAttempt.error?.message ?? ''} ${firstAttempt.error?.details ?? ''} ${firstAttempt.error?.hint ?? ''}`.toLowerCase();
  const shouldFallback =
    errMsg.includes('column') ||
    errMsg.includes('schema cache') ||
    errMsg.includes('check constraint') ||
    errMsg.includes('violates check');

  if (shouldFallback) {
    const fallbackStatus = errMsg.includes('check') ? 'open' : 'SUBMITTED';
    const fallbackAttempt = await client
      .from('safety_reports')
      .insert({
        ...basePayload,
        status: fallbackStatus,
      })
      .select('*')
      .single();

    if (fallbackAttempt.error) {
      throw new FrangoutServiceError(
        formatSupabaseError(fallbackAttempt.error)
      );
    }

    const saved = fallbackAttempt.data as SafetyReportRecord;
    return {
      ...saved,
      circle_title: saved.circle_title ?? payload.circle_title ?? null,
    };
  }

  throw new FrangoutServiceError(
    formatSupabaseError(firstAttempt.error ?? { message: 'Unable to submit report.' })
  );
}

export async function fetchUserSafetyReports(
  userId: string,
  userPhone: string,
  isOffline: boolean
): Promise<SafetyReportRecord[]> {
  const client = assertOnlineAndConfigured(isOffline);
  const cleanPhone = normalizePhone(userPhone);

  const orFilters = [`reporter_id.eq.${userId}`, `user_id.eq.${userId}`];
  if (cleanPhone) {
    orFilters.push(`user_phone.eq.${cleanPhone}`);
  }

  let rows: Record<string, unknown>[] = [];
  const primaryAttempt = await client
    .from('safety_reports')
    .select('*')
    .or(orFilters.join(','))
    .order('created_at', { ascending: false })
    .limit(50);

  if (primaryAttempt.error) {
    const errMsg = `${primaryAttempt.error.message ?? ''} ${primaryAttempt.error.details ?? ''} ${primaryAttempt.error.hint ?? ''}`.toLowerCase();
    if (errMsg.includes('column') || errMsg.includes('schema cache')) {
      const fallbackAttempt = await client
        .from('safety_reports')
        .select('*')
        .eq('reporter_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (fallbackAttempt.error) {
        throw new FrangoutServiceError(
          formatSupabaseError(fallbackAttempt.error)
        );
      }
      rows = (fallbackAttempt.data ?? []) as Record<string, unknown>[];
    } else {
      throw new FrangoutServiceError(formatSupabaseError(primaryAttempt.error));
    }
  } else {
    rows = (primaryAttempt.data ?? []) as Record<string, unknown>[];
  }

  const circleIdsToLookup = Array.from(
    new Set(
      rows
        .filter((r) => r.circle_id && !r.circle_title)
        .map((r) => String(r.circle_id))
    )
  );

  const circleTitleMap = new Map<string, string>();
  if (circleIdsToLookup.length > 0) {
    const { data: circleRows } = await client
      .from('circles')
      .select('id, title')
      .in('id', circleIdsToLookup);

    for (const c of circleRows ?? []) {
      const item = c as { id?: unknown; title?: unknown };
      if (item.id && item.title) {
        circleTitleMap.set(String(item.id), String(item.title));
      }
    }
  }

  return rows.map((row) => {
    const circleId = row.circle_id ? String(row.circle_id) : null;
    const circleTitle = row.circle_title
      ? String(row.circle_title)
      : circleId
        ? circleTitleMap.get(circleId) ?? null
        : null;

    return {
      id: String(row.id ?? ''),
      reporter_id: String(row.reporter_id ?? row.user_id ?? userId),
      user_id: row.user_id ? String(row.user_id) : null,
      user_phone: row.user_phone ? String(row.user_phone) : null,
      circle_id: circleId,
      circle_title: circleTitle,
      category: String(row.category ?? 'Other'),
      details: String(row.details ?? ''),
      status: String(row.status ?? 'SUBMITTED'),
      created_at: row.created_at ? String(row.created_at) : undefined,
    };
  });
}

export async function deleteSafetyReport(
  reportId: string,
  userId: string,
  isOffline: boolean
): Promise<void> {
  const client = assertOnlineAndConfigured(isOffline);

  const primaryDelete = await client
    .from('safety_reports')
    .delete()
    .eq('id', reportId)
    .eq('reporter_id', userId);

  if (!primaryDelete.error) {
    return;
  }

  const fallbackDelete = await client
    .from('safety_reports')
    .delete()
    .eq('id', reportId);

  if (fallbackDelete.error) {
    throw new FrangoutServiceError(formatSupabaseError(fallbackDelete.error));
  }
}

async function fetchOperatorTable(
  table: 'users' | 'rsvps' | 'feedback' | 'safety_reports',
  isOffline: boolean
): Promise<OperatorTableResult<Record<string, unknown>>> {
  const client = assertOnlineAndConfigured(isOffline);

  const { data, count, error } = await client
    .from(table)
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    return {
      rows: [],
      count: 0,
      error: formatSupabaseError(error),
    };
  }

  return {
    rows: (data ?? []) as Record<string, unknown>[],
    count: count ?? (data?.length ?? 0),
    error: null,
  };
}

export async function fetchOperatorSnapshot(
  isOffline: boolean
): Promise<OperatorSnapshot> {
  if (isOffline) {
    throw new FrangoutServiceError(
      "You're offline. Check your connection and try again."
    );
  }
  const client = assertOnlineAndConfigured(isOffline);

  const [users, rsvps, feedback, safety_reports, repeatHead] = await Promise.all([
    fetchOperatorTable('users', isOffline),
    fetchOperatorTable('rsvps', isOffline),
    fetchOperatorTable('feedback', isOffline),
    fetchOperatorTable('safety_reports', isOffline),
    client
      .from('rsvps')
      .select('id', { count: 'exact', head: true })
      .eq('second_meeting_confirmed', true),
  ]);

  const fallbackRepeatCount = rsvps.rows.filter((row) =>
    Boolean(row.second_meeting_confirmed)
  ).length;

  const repeatConfirmedCount =
    !repeatHead.error && typeof repeatHead.count === 'number'
      ? repeatHead.count
      : fallbackRepeatCount;

  return {
    users,
    rsvps,
    feedback,
    safety_reports,
    repeatConfirmedCount,
    fetchedAt: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  };
}

const ALLOWED_PHOTO_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function compressImageToDataUrl(file: File, maxSize = 300): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unable to decode selected image.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = String(reader.result ?? '');
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadProfilePhoto(
  file: File,
  userId: string,
  isOffline = false
): Promise<{ photoUrl: string; user?: UserProfile }> {
  if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
    throw new FrangoutServiceError(
      'Please select a JPEG, PNG, or WebP image.'
    );
  }

  if (file.size > MAX_PHOTO_BYTES) {
    throw new FrangoutServiceError('Please select an image under 5MB');
  }

  if (userId.startsWith('preview-')) {
    const dataUrl = await compressImageToDataUrl(file, 300);
    return { photoUrl: dataUrl };
  }

  const client = assertOnlineAndConfigured(isOffline);

  const sanitizedName =
    file.name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'avatar.jpg';
  const storagePath = `${userId}/${Date.now()}-${sanitizedName}`;

  let photoUrl = '';
  try {
    const { error: uploadError } = await client.storage
      .from('avatars')
      .upload(storagePath, file, {
        upsert: true,
        contentType: file.type,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: publicData } = client.storage
      .from('avatars')
      .getPublicUrl(storagePath);

    if (!publicData?.publicUrl) {
      throw new Error('Public URL missing after upload.');
    }

    photoUrl = publicData.publicUrl;
  } catch {
    // Automatic fallback when Storage bucket/policies are unavailable
    photoUrl = await compressImageToDataUrl(file, 300);
  }

  const updateColumns = async (payload: Record<string, string>) =>
    client.from('users').update(payload).eq('id', userId).select('*').single();

  let updateRes = await updateColumns({
    profile_photo_url: photoUrl,
    avatar_url: photoUrl,
  });

  if (updateRes.error) {
    const errText =
      `${updateRes.error.message ?? ''} ${updateRes.error.details ?? ''} ${updateRes.error.hint ?? ''}`.toLowerCase();

    if (errText.includes('avatar_url') && !errText.includes('profile_photo_url')) {
      updateRes = await updateColumns({ profile_photo_url: photoUrl });
    } else if (errText.includes('profile_photo_url')) {
      updateRes = await updateColumns({ avatar_url: photoUrl });
    }
  }

  if (updateRes.error) {
    throw new FrangoutServiceError(formatSupabaseError(updateRes.error));
  }

  const mappedUser = mapUserRow(updateRes.data as Record<string, unknown>);
  return {
    photoUrl: mappedUser.profile_photo_url || photoUrl,
    user: {
      ...mappedUser,
      profile_photo_url: mappedUser.profile_photo_url || photoUrl,
      avatar_url: mappedUser.avatar_url || photoUrl,
    },
  };
}

