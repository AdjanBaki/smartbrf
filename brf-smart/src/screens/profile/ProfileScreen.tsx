import { Text, View } from 'react-native';

import { InfoCard } from '@/components/InfoCard';
import { NoticeBanner } from '@/components/NoticeBanner';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { BOOKING_RULE_LINES } from '@/constants/bookingRules';
import { colors, spacing } from '@/constants/theme';
import { useCurrentProfile } from '@/hooks/useCurrentProfile';
import { supportContacts } from '@/mocks/policies';
import { useAppStore } from '@/store/useAppStore';

export const ProfileScreen = () => {
  const profile = useCurrentProfile();
  const signOut = useAppStore((state) => state.signOut);
  const toggleLaundryReminder = useAppStore((state) => state.toggleLaundryReminder);
  const modules = useAppStore((state) => state.modules);

  if (!profile) {
    return null;
  }

  return (
    <ScreenContainer>
      {modules.laundry && profile.laundryBlocked ? (
        <NoticeBanner text='Demoindikator: Lägenheten är markerad som spärrad för tvättbokning.' tone='danger' />
      ) : null}

      <InfoCard>
        <Text style={styles.name}>{profile.fullName}</Text>
        <Text style={styles.meta}>{profile.brfName}</Text>
        <Text style={styles.meta}>Trapphus {profile.apartment.staircase} • Lgh {profile.apartment.apartmentNumber}</Text>
        <Text style={styles.meta}>{profile.apartment.streetAddress}</Text>
      </InfoCard>

      {modules.laundry && (
        <InfoCard>
          <Text style={styles.sectionTitle}>Inställningar</Text>
          <View style={styles.row}>
            <Text style={styles.meta}>Påminnelse för tvättid</Text>
            <PrimaryButton
              title={profile.notificationSettings.laundryReminderEnabled ? 'På' : 'Av'}
              variant='secondary'
              onPress={toggleLaundryReminder}
            />
          </View>
        </InfoCard>
      )}

      {modules.laundry && (
        <InfoCard>
          <Text style={styles.sectionTitle}>Bokningsregler (sammanfattning)</Text>
          <View style={{ gap: spacing.sm }}>
            {BOOKING_RULE_LINES.map((line) => (
              <Text key={line} style={styles.meta}>• {line}</Text>
            ))}
          </View>
        </InfoCard>
      )}

      <InfoCard>
        <Text style={styles.sectionTitle}>Kontakt</Text>
        {supportContacts.map((contact) => (
          <View key={contact.label} style={styles.row}>
            <Text style={styles.meta}>{contact.label}</Text>
            <Text style={[styles.meta, { color: colors.textPrimary, fontWeight: '700' }]}>{contact.value}</Text>
          </View>
        ))}
      </InfoCard>

      <PrimaryButton title='Logga ut demo' variant='danger' onPress={signOut} />
    </ScreenContainer>
  );
};

const styles = {
  name: {
    color: colors.textPrimary,
    fontSize: 21,
    fontWeight: '800'
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 16
  },
  meta: {
    color: colors.textSecondary,
    lineHeight: 20
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm
  }
} as const;
