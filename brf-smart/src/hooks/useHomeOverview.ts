import { useMemo } from 'react';

import { TIME_BLOCKS } from '@/constants/bookingRules';
import { useAppStore } from '@/store/useAppStore';

const slotIndex = (timeBlockId: string): number => {
  return TIME_BLOCKS.findIndex((slot) => slot.id == timeBlockId);
};

export const useHomeOverview = () => {
  const profiles = useAppStore((state) => state.profiles);
  const activeProfileId = useAppStore((state) => state.activeProfileId);
  const bookings = useAppStore((state) => state.bookings);
  const messages = useAppStore((state) => state.messages);
  const cases = useAppStore((state) => state.cases);

  return useMemo(() => {
    const profile = profiles.find((item) => item.id == activeProfileId);

    const myBookings = profile
      ? bookings
          .filter(
            (booking) =>
              booking.status == 'bokad' &&
              booking.tenantId == profile.tenantId &&
              booking.apartmentId == profile.apartment.id
          )
          .sort((left, right) => {
            if (left.dateKey == right.dateKey) {
              return slotIndex(left.timeBlockId) - slotIndex(right.timeBlockId);
            }
            return left.dateKey.localeCompare(right.dateKey);
          })
      : [];

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const upcomingBooking = myBookings.find((booking) => {
      const day = new Date(`${booking.dateKey}T00:00:00`);
      return day.getTime() >= todayStart.getTime();
    });

    const visibleMessages = profile
      ? messages
          .filter(
            (message) =>
              message.tenantId == profile.tenantId &&
              message.targetStaircase == profile.apartment.staircase
          )
          .sort((left, right) => new Date(right.sentAt).getTime() - new Date(left.sentAt).getTime())
      : [];

    const myCases = profile
      ? cases.filter(
          (caseItem) =>
            caseItem.tenantId == profile.tenantId &&
            caseItem.createdByProfileId == profile.id
        )
      : [];

    const unreadMessageCount = profile
      ? visibleMessages.filter((m) => !m.readByProfileIds.includes(profile.id)).length
      : 0;

    return {
      profile,
      upcomingBooking,
      latestMessage: visibleMessages[0],
      activeCaseCount: myCases.filter((caseItem) => caseItem.status != 'klar').length,
      unreadMessageCount,
    };
  }, [activeProfileId, bookings, cases, messages, profiles]);
};
