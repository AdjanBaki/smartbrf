import { TIME_BLOCKS } from '@/constants/bookingRules';
import { LaundryBooking } from '@/types/laundry';

export interface SlotOverview {
  timeBlockId: string;
  timeLabel: string;
  booking?: LaundryBooking;
}

export const buildSlotOverview = (bookings: LaundryBooking[], dateKey: string): SlotOverview[] => {
  return TIME_BLOCKS.map((block) => {
    const booking = bookings.find(
      (item) =>
        item.dateKey === dateKey &&
        item.timeBlockId === block.id &&
        item.status === 'bokad'
    );

    return {
      timeBlockId: block.id,
      timeLabel: block.label,
      booking
    };
  });
};
