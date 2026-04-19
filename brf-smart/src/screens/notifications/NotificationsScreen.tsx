import { Text, View } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, spacing } from '@/constants/theme';

export const NotificationsScreen = () => {
  return (
    <ScreenContainer scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.textPrimary }}>
          Notifikationer
        </Text>
        <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>
          Inga olästa notifikationer just nu.
        </Text>
      </View>
    </ScreenContainer>
  );
};
