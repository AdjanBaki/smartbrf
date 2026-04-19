import { LaundryBooking } from '@/types/laundry';
import { addDays, startOfDay, toDateKey } from '@/utils/date';

const now = startOfDay(new Date());

const nowIso = (): string => new Date().toISOString();

export const mockBookings: LaundryBooking[] = [
  {
    id: 'booking_1',
    tenantId: 'brf-solglimten',
    apartmentId: 'apt_a1201',
    createdByProfileId: 'profile_anna',
    dateKey: toDateKey(addDays(now, 1)),
    timeBlockId: '16-19',
    status: 'bokad',
    createdAt: nowIso(),
    updatedAt: nowIso()
  },
  {
    id: 'booking_2',
    tenantId: 'brf-solglimten',
    apartmentId: 'apt_a1302',
    createdByProfileId: 'profile_erik',
    dateKey: toDateKey(addDays(now, 2)),
    timeBlockId: '10-13',
    status: 'bokad',
    createdAt: nowIso(),
    updatedAt: nowIso()
  },
  {
    id: 'booking_3',
    tenantId: 'brf-solglimten',
    apartmentId: 'apt_a1101',
    createdByProfileId: 'profile_styrelse',
    dateKey: toDateKey(addDays(now, 3)),
    timeBlockId: '19-22',
    status: 'bokad',
    createdAt: nowIso(),
    updatedAt: nowIso()
  }
];
