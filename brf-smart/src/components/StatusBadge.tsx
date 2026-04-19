import { Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const toneStyles: Record<BadgeTone, { backgroundColor: string; color: string }> = {
  neutral: {
    backgroundColor: colors.neutralBadge,
    color: colors.textSecondary
  },
  success: {
    backgroundColor: '#E7F8F0',
    color: colors.success
  },
  warning: {
    backgroundColor: '#FFF4DD',
    color: colors.warning
  },
  danger: {
    backgroundColor: '#FFE9E9',
    color: colors.danger
  },
  info: {
    backgroundColor: '#E8F2FF',
    color: colors.info
  }
};

export const StatusBadge = ({ label, tone = 'neutral' }: StatusBadgeProps) => {
  const visual = toneStyles[tone];

  return (
    <View style={[styles.badge, { backgroundColor: visual.backgroundColor }]}>
      <Text style={[styles.text, { color: visual.color }]}>{label}</Text>
    </View>
  );
};

const styles = {
  badge: {
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4
  },
  text: {
    fontSize: 12,
    fontWeight: '700'
  }
} as const;
