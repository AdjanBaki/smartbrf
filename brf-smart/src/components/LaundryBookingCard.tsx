import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { TIME_BLOCKS } from '@/constants/bookingRules';
import { colors, radius, spacing } from '@/constants/theme';
import { parseDateKey, toDateKey } from '@/utils/date';

import { PrimaryButton } from './PrimaryButton';

interface LaundryBookingCardProps {
  dateKey: string;
  timeBlockId: string;
  onRemindPress: () => void;
  onCancelPress: () => void;
}

const SOON_THRESHOLD_MS = 60 * 60 * 1000;

const getDayLabel = (dateKey: string): string => {
  const today = toDateKey(new Date());
  const tomorrow = toDateKey(new Date(Date.now() + 24 * 60 * 60 * 1000));
  if (dateKey == today) return 'Idag';
  if (dateKey == tomorrow) return 'Imorgon';
  return new Intl.DateTimeFormat('sv-SE', {
    weekday: 'long',
    day: 'numeric',
    month: 'short'
  }).format(parseDateKey(dateKey));
};

const getStartDate = (dateKey: string, timeBlockId: string): Date => {
  const block = TIME_BLOCKS.find((slot) => slot.id == timeBlockId);
  const date = parseDateKey(dateKey);
  date.setHours(block?.startHour ?? 0, 0, 0, 0);
  return date;
};

const formatTimeRemaining = (ms: number): string => {
  if (ms <= 0) return 'Pågår';
  const totalMinutes = Math.floor(ms / 60000);
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const hours = Math.floor(totalMinutes / 60);
  if (hours < 24) return `${hours} tim`;
  const days = Math.floor(hours / 24);
  return `${days} d`;
};

export const LaundryBookingCard = ({
  dateKey,
  timeBlockId,
  onRemindPress,
  onCancelPress
}: LaundryBookingCardProps) => {
  const block = TIME_BLOCKS.find((slot) => slot.id == timeBlockId);
  const timeLabel = block?.label ?? timeBlockId;
  const dayLabel = getDayLabel(dateKey);

  const startDate = getStartDate(dateKey, timeBlockId);
  const msUntilStart = startDate.getTime() - Date.now();
  const isSoon = msUntilStart > 0 && msUntilStart <= SOON_THRESHOLD_MS;
  const timeRemaining = formatTimeRemaining(msUntilStart);

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={['transparent', '#5B9BFF', '#5B9BFF', 'transparent']}
        locations={[0, 0.15, 0.85, 1]}
        style={styles.accentLine}
      />

      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <View style={styles.iconBubble}>
            <Ionicons name='time-outline' size={16} color={colors.primary} />
          </View>
          <Text style={styles.eyebrow}>TVÄTTID BOKAD</Text>
        </View>
        {isSoon ? (
          <View style={styles.soonBadge}>
            <Text style={styles.soonText}>SNART</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.whenText}>
        {dayLabel} • {timeLabel}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>TID KVAR</Text>
          <Text style={styles.metaValue}>{timeRemaining}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <View style={styles.actionFlex}>
          <PrimaryButton title='Påminn mig' onPress={onRemindPress} variant='primary' />
        </View>
        <View style={styles.actionFlex}>
          <PrimaryButton title='Avboka' onPress={onCancelPress} variant='secondary' />
        </View>
      </View>
    </View>
  );
};

const styles = {
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
    overflow: 'hidden',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1,
  },
  accentLine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs
  },
  iconBubble: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8
  },
  soonBadge: {
    backgroundColor: '#F4E6C8',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill
  },
  soonText: {
    color: '#8A6A1F',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6
  },
  whenText: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700'
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingTop: spacing.xs
  },
  metaItem: {
    gap: 2
  },
  metaLabel: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6
  },
  metaValue: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700'
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingTop: spacing.xs
  },
  actionFlex: {
    flex: 1
  }
} as const;
