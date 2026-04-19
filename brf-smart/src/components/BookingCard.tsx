import { Text, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

import { InfoCard } from './InfoCard';
import { PrimaryButton } from './PrimaryButton';
import { StatusBadge } from './StatusBadge';

interface BookingCardProps {
  title: string;
  subtitle?: string;
  statusLabel: string;
  statusTone: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  actionLabel?: string;
  onActionPress?: () => void;
  actionDisabled?: boolean;
  secondaryActionLabel?: string;
  onSecondaryActionPress?: () => void;
}

export const BookingCard = ({
  title,
  subtitle,
  statusLabel,
  statusTone,
  actionLabel,
  onActionPress,
  actionDisabled,
  secondaryActionLabel,
  onSecondaryActionPress
}: BookingCardProps) => {
  return (
    <InfoCard>
      <View style={styles.headerRow}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <StatusBadge label={statusLabel} tone={statusTone} />
      </View>

      {actionLabel && onActionPress ? (
        <PrimaryButton
          title={actionLabel}
          onPress={onActionPress}
          disabled={actionDisabled}
          variant={statusTone == 'danger' ? 'danger' : 'primary'}
        />
      ) : null}

      {secondaryActionLabel && onSecondaryActionPress ? (
        <PrimaryButton
          title={secondaryActionLabel}
          onPress={onSecondaryActionPress}
          variant='secondary'
        />
      ) : null}
    </InfoCard>
  );
};

const styles = {
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm
  },
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700'
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18
  }
} as const;
