import { ReactNode } from 'react';
import { View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

interface InfoCardProps {
  children: ReactNode;
}

export const InfoCard = ({ children }: InfoCardProps) => {
  return <View style={styles.card}>{children}</View>;
};

const styles = {
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1
  }
} as const;
