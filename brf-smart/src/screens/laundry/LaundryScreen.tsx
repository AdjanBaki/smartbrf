import { useEffect, useMemo } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';

import { BookingCard } from '@/components/BookingCard';
import { NoticeBanner } from '@/components/NoticeBanner';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { BOOKING_RULES } from '@/constants/bookingRules';
import { colors, radius, spacing } from '@/constants/theme';
import { useCurrentProfile } from '@/hooks/useCurrentProfile';
import { useAppStore } from '@/store/useAppStore';
import { supabase } from '@/services/supabase';
import { RootStackParamList } from '@/types/navigation';
import { buildSlotOverview } from '@/utils/booking';
import { formatDate, getDateKeysAhead } from '@/utils/date';

export const LaundryScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const profile = useCurrentProfile();
  const bookings = useAppStore((state) => state.bookings);
  const selectedDate = useAppStore((state) => state.selectedLaundryDate);
  const setSelectedDate = useAppStore((state) => state.setSelectedLaundryDate);
  const getBookingValidation = useAppStore((state) => state.getBookingValidation);
  const bookLaundry = useAppStore((state) => state.bookLaundry);
  const cancelLaundry = useAppStore((state) => state.cancelLaundry);
  const refreshBookings = useAppStore((state) => state.refreshBookings);
  const lastToast = useAppStore((state) => state.lastToast);

  // Hämta färska bokningar vid mount + prenumerera på realtidsändringar
  useEffect(() => {
    refreshBookings();

    const channel = supabase
      .channel('bookings-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => {
        refreshBookings();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshBookings]);

  if (!profile) {
    return null;
  }

  const dateOptions = useMemo(() => getDateKeysAhead(BOOKING_RULES.maxBookableDaysAhead), []);
  const tenantBookings = useMemo(
    () => bookings.filter((booking) => booking.tenantId == profile.tenantId && booking.status == 'bokad'),
    [bookings, profile.tenantId]
  );
  const slots = useMemo(() => buildSlotOverview(tenantBookings, selectedDate), [tenantBookings, selectedDate]);
  const activeCount = tenantBookings.filter((booking) => booking.apartmentId == profile.apartment.id).length;

  return (
    <ScreenContainer>
      {profile.laundryBlocked ? (
        <NoticeBanner text='Denna lägenhet är tillfälligt spärrad för tvättbokning på grund av no-shows.' tone='danger' />
      ) : null}
      {lastToast ? <NoticeBanner text={lastToast} tone='success' /> : null}

      <View style={styles.topActions}>
        <PrimaryButton title='Mina bokningar' variant='secondary' onPress={() => navigation.navigate('MyBookings')} />
        <PrimaryButton title='Bokningsregler' variant='secondary' onPress={() => navigation.navigate('LaundryRules')} />
      </View>

      <SectionHeader title='Välj dag' />
      <View style={styles.dateRow}>
        {dateOptions.map((dateKey) => {
          const isSelected = dateKey == selectedDate;
          return (
            <Pressable
              key={dateKey}
              onPress={() => setSelectedDate(dateKey)}
              style={{
                backgroundColor: isSelected ? colors.primary : colors.surface,
                borderColor: isSelected ? colors.primary : colors.border,
                borderWidth: 1,
                borderRadius: radius.md,
                paddingHorizontal: spacing.sm,
                paddingVertical: spacing.sm,
                minWidth: 88
              }}
            >
              <Text style={{ color: isSelected ? '#FFFFFF' : colors.textPrimary, fontWeight: '700' }}>
                {formatDate(dateKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <NoticeBanner text={`Aktiva bokningar denna vecka: ${activeCount}/${BOOKING_RULES.maxActiveBookingsPerWeek}`} tone='info' />

      <SectionHeader title='Lediga och bokade tider' />
      {slots.map((slot) => {
        const booking = slot.booking;

        if (!booking) {
          const validation = getBookingValidation(selectedDate, slot.timeBlockId);
          return (
            <BookingCard
              key={slot.timeBlockId}
              title={slot.timeLabel}
              subtitle={validation.ok ? 'Ledig tid' : validation.reason}
              statusLabel={validation.ok ? 'Ledig' : 'Otillgänglig'}
              statusTone={validation.ok ? 'success' : 'warning'}
              actionLabel='Boka tid'
              actionDisabled={!validation.ok}
              onActionPress={async () => {
                const result = await bookLaundry(selectedDate, slot.timeBlockId);
                if (!result.ok && result.reason) {
                  Alert.alert('Kan inte boka', result.reason);
                }
              }}
            />
          );
        }

        const isMine = booking.apartmentId == profile.apartment.id;

        return (
          <BookingCard
            key={slot.timeBlockId}
            title={slot.timeLabel}
            subtitle={isMine ? 'Bokad av dig' : 'Upptagen av annan granne'}
            statusLabel={isMine ? 'Min bokning' : 'Upptagen'}
            statusTone={isMine ? 'info' : 'neutral'}
            actionLabel={isMine ? 'Avboka' : undefined}
            onActionPress={isMine ? () => cancelLaundry(booking.id) : undefined}
          />
        );
      })}
    </ScreenContainer>
  );
};

const styles = {
  topActions: {
    flexDirection: 'row',
    gap: spacing.sm
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  }
} as const;
