import { TimeBlock } from '@/types/laundry';

export const TIME_BLOCKS: TimeBlock[] = [
  { id: '07-10', label: '07:00-10:00', startHour: 7, endHour: 10 },
  { id: '10-13', label: '10:00-13:00', startHour: 10, endHour: 13 },
  { id: '13-16', label: '13:00-16:00', startHour: 13, endHour: 16 },
  { id: '16-19', label: '16:00-19:00', startHour: 16, endHour: 19 },
  { id: '19-22', label: '19:00-22:00', startHour: 19, endHour: 22 }
];

export const BOOKING_RULES = {
  maxActiveBookingsPerWeek: 2,
  maxActiveBookingsPerDay: 1,
  maxBookableDaysAhead: 7,
  maxBookingsPerSlot: 1
};

export const BOOKING_RULE_LINES = [
  'Max 2 aktiva bokningar per kalendervecka och lägenhet.',
  'Max 1 aktiv bokning per dag.',
  'Du kan boka upp till 7 dagar framåt.',
  'Varje tidsintervall kan endast bokas av en lägenhet.',
  'Upprepade uteblivna pass kan leda till tillfällig spärr.'
];
