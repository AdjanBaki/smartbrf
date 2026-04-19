import { Text } from 'react-native';

import { BookingCard } from '@/components/BookingCard';
import { EmptyState } from '@/components/EmptyState';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useCurrentProfile } from '@/hooks/useCurrentProfile';
import { useAppStore } from '@/store/useAppStore';
import { formatDate } from '@/utils/date';

export const MyBookingsScreen = () => {
  const profile = useCurrentProfile();
  const bookings = useAppStore((state) => state.bookings);
  const cancelLaundry = useAppStore((state) => state.cancelLaundry);

  if (!profile) {
    return null;
  }

  const myBookings = bookings
    .filter(
      (booking) =>
        booking.status == 'bokad' &&
        booking.tenantId == profile.tenantId &&
        booking.apartmentId == profile.apartment.id
    )
    .sort((left, right) => left.dateKey.localeCompare(right.dateKey));

  return (
    <ScreenContainer>
      <Text style={{ fontWeight: '700', fontSize: 16 }}>Lägenhet {profile.apartment.apartmentNumber}</Text>

      {myBookings.length == 0 ? (
        <EmptyState title='Inga aktiva bokningar' description='När du bokar tvättider dyker de upp här.' />
      ) : (
        myBookings.map((booking) => (
          <BookingCard
            key={booking.id}
            title={formatDate(booking.dateKey)}
            subtitle={`Tidsblock ${booking.timeBlockId}`}
            statusLabel='Bokad'
            statusTone='success'
            actionLabel='Avboka'
            onActionPress={() => cancelLaundry(booking.id)}
          />
        ))
      )}
    </ScreenContainer>
  );
};
