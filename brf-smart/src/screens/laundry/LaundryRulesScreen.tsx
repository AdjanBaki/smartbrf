import { Text, View } from 'react-native';

import { InfoCard } from '@/components/InfoCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { BOOKING_RULE_LINES } from '@/constants/bookingRules';
import { colors, spacing } from '@/constants/theme';
import { useCurrentProfile } from '@/hooks/useCurrentProfile';

export const LaundryRulesScreen = () => {
  const profile = useCurrentProfile();

  return (
    <ScreenContainer>
      {profile?.laundryBlocked ? (
        <InfoCard>
          <Text style={{ color: colors.danger, fontWeight: '700' }}>Spärrindikator aktiv</Text>
          <Text style={{ color: colors.textSecondary }}>
            Denna demoanvändare är markerad med upprepade no-shows.
          </Text>
        </InfoCard>
      ) : null}

      <InfoCard>
        <Text style={{ fontWeight: '700', color: colors.textPrimary, fontSize: 17 }}>Regler för tvättstugan</Text>
        <View style={{ gap: spacing.sm }}>
          {BOOKING_RULE_LINES.map((line) => (
            <Text key={line} style={{ color: colors.textSecondary, lineHeight: 20 }}>
              • {line}
            </Text>
          ))}
        </View>
      </InfoCard>
    </ScreenContainer>
  );
};
