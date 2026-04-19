import { BookingValidationResult, LaundryBooking } from '@/types/laundry';
import { UserProfile } from '@/types/profile';
import { getDateKeysAhead, getIsoWeekKey } from '@/utils/date';
import { makeId } from '@/utils/id';
import { supabase } from './supabase';

// ─── DB shape ────────────────────────────────────────────────────────────────

interface DbBooking {
  id: string;
  association_id: string;
  unit_id: string;
  created_by_user_id: string;
  booked_date: string;   // "2025-04-10"
  time_block_id: string; // "16-19"
  status: string;        // "bokad" | "avbokad" | "utebliven"
  created_at: string;
  updated_at: string;
}

function toBooking(row: DbBooking): LaundryBooking {
  return {
    id: row.id,
    tenantId: row.association_id,
    apartmentId: row.unit_id,
    createdByProfileId: row.created_by_user_id,
    dateKey: row.booked_date,
    timeBlockId: row.time_block_id,
    status: row.status as LaundryBooking['status'],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ─── Validation (pure, unchanged from original) ───────────────────────────────

const isBooked = (b: LaundryBooking) => b.status === 'bokad';

const BOOKING_RULES = {
  maxActiveBookingsPerWeek: 2,
  maxActiveBookingsPerDay: 1,
  maxBookableDaysAhead: 7,
};

// ─── Service ─────────────────────────────────────────────────────────────────

export const laundryService = {
  async listBookings(tenantId: string): Promise<LaundryBooking[]> {
    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .eq('association_id', tenantId)
      .order('booked_date', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as DbBooking[]).map(toBooking);
  },

  // Pure validation – runs locally before hitting the DB
  validateBooking(params: {
    bookings: LaundryBooking[];
    dateKey: string;
    timeBlockId: string;
    profile: UserProfile;
  }): BookingValidationResult {
    const { bookings, dateKey, timeBlockId, profile } = params;

    if (profile.laundryBlocked) {
      return { ok: false, reason: 'Din lägenhet är tillfälligt spärrad för bokning på grund av upprepade uteblivna pass.' };
    }

    const allowedDateKeys = getDateKeysAhead(BOOKING_RULES.maxBookableDaysAhead);
    if (!allowedDateKeys.includes(dateKey)) {
      return { ok: false, reason: 'Vald tid ligger utanför bokningsfönstret (7 dagar).' };
    }

    const myActive = bookings.filter(
      (b) => b.tenantId === profile.tenantId && b.apartmentId === profile.apartment.id && isBooked(b)
    );

    if (myActive.filter((b) => b.dateKey === dateKey).length >= BOOKING_RULES.maxActiveBookingsPerDay) {
      return { ok: false, reason: 'Du har redan en aktiv bokning samma dag.' };
    }

    const selectedWeek = getIsoWeekKey(dateKey);
    if (myActive.filter((b) => getIsoWeekKey(b.dateKey) === selectedWeek).length >= BOOKING_RULES.maxActiveBookingsPerWeek) {
      return { ok: false, reason: 'Du har nått maxgränsen för veckan (2 aktiva bokningar).' };
    }

    const slotTaken = bookings.some(
      (b) => b.tenantId === profile.tenantId && b.dateKey === dateKey && b.timeBlockId === timeBlockId && isBooked(b)
    );
    if (slotTaken) {
      return { ok: false, reason: 'Tiden är redan bokad av en annan lägenhet.' };
    }

    return { ok: true };
  },

  async createBooking(params: {
    dateKey: string;
    timeBlockId: string;
    profile: UserProfile;
  }): Promise<LaundryBooking> {
    const insert = {
      association_id: params.profile.tenantId,
      unit_id: params.profile.apartment.id,
      created_by_user_id: params.profile.id,
      booked_date: params.dateKey,
      time_block_id: params.timeBlockId,
      status: 'bokad',
    };

    const { data, error } = await supabase
      .from('bookings')
      .insert([insert])
      .select()
      .single();

    if (error) {
      // Unique constraint = slot already taken between validation and insert
      if (error.code === '23505') {
        throw new Error('Tiden är redan bokad av en annan lägenhet.');
      }
      throw new Error(error.message);
    }

    return toBooking(data as DbBooking);
  },

  async cancelBooking(
    bookings: LaundryBooking[],
    bookingId: string,
    profileId: string
  ): Promise<LaundryBooking[]> {
    const target = bookings.find(
      (b) => b.id === bookingId && b.createdByProfileId === profileId && b.status === 'bokad'
    );
    if (!target) return bookings;

    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', bookingId);

    if (error) throw new Error(error.message);

    return bookings.filter((b) => b.id !== bookingId);
  },

  // Kept for pure local validation in store (no DB call needed)
  createBookingLocal(params: {
    dateKey: string;
    timeBlockId: string;
    profile: UserProfile;
  }): LaundryBooking {
    const nowIso = new Date().toISOString();
    return {
      id: makeId('booking'),
      tenantId: params.profile.tenantId,
      apartmentId: params.profile.apartment.id,
      createdByProfileId: params.profile.id,
      dateKey: params.dateKey,
      timeBlockId: params.timeBlockId,
      status: 'bokad',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  },
};
