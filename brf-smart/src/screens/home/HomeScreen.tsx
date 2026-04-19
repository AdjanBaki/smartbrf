import { useCallback, useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';

import { EmptyState } from '@/components/EmptyState';
import { InfoCard } from '@/components/InfoCard';
import { LaundryBookingCard } from '@/components/LaundryBookingCard';
import { NewsFeedCard } from '@/components/NewsFeedCard';
import { NoticeBanner } from '@/components/NoticeBanner';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { colors, radius, spacing } from '@/constants/theme';
import { useHomeOverview } from '@/hooks/useHomeOverview';
import { useAppStore } from '@/store/useAppStore';
import { RootStackParamList } from '@/types/navigation';
import { formatDate } from '@/utils/date';

export const HomeScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const tabNavigation = useNavigation<any>();
  const { profile, upcomingBooking, activeCaseCount, unreadMessageCount } = useHomeOverview();
  const modules = useAppStore((s) => s.modules);
  const newsPosts = useAppStore((s) => s.newsPosts);
  const refreshNewsPosts = useAppStore((s) => s.refreshNewsPosts);
  const cancelLaundry = useAppStore((s) => s.cancelLaundry);
  const toggleLaundryReminder = useAppStore((s) => s.toggleLaundryReminder);

  const isBoard = profile?.role === 'styrelse' || profile?.role === 'forvaltare' || profile?.role === 'admin';

  useFocusEffect(
    useCallback(() => {
      refreshNewsPosts();
    }, [refreshNewsPosts])
  );

  const reminderText = useMemo(() => {
    if (!modules.laundry) return undefined;
    if (!profile || !upcomingBooking || !profile.notificationSettings.laundryReminderEnabled) {
      return undefined;
    }

    return `Påminnelse: Du har tvättid ${formatDate(upcomingBooking.dateKey)} (${upcomingBooking.timeBlockId}).`;
  }, [profile, upcomingBooking, modules.laundry]);

  if (!profile) {
    return null;
  }

  const quickActions = [
    modules.laundry && { label: 'Boka tvätt', icon: 'water-outline' as const, onPress: () => tabNavigation.navigate('Tvattstuga') },
    modules.cases && { label: 'Nytt ärende', icon: 'add-circle-outline' as const, onPress: () => navigation.navigate('NewCase') },
    modules.messages && { label: 'Meddelanden', icon: 'mail-outline' as const, badge: unreadMessageCount, onPress: () => tabNavigation.navigate('Meddelanden') },
    { label: 'Föreningsinfo', icon: 'information-circle-outline' as const, onPress: () => navigation.navigate('InfoPages') },
  ].filter(Boolean) as QuickActionProps[];

  return (
    <ScreenContainer>
      <InfoCard>
        <Text style={styles.welcome}>Hej {profile.fullName.split(' ')[0]}</Text>
        <Text style={styles.subTitle}>{profile.brfName} • Trapphus {profile.apartment.staircase}</Text>
      </InfoCard>

      {reminderText ? <NoticeBanner text={reminderText} tone='info' /> : null}

      <SectionHeader title='Din översikt' />

      {modules.laundry && (
        upcomingBooking ? (
          <LaundryBookingCard
            dateKey={upcomingBooking.dateKey}
            timeBlockId={upcomingBooking.timeBlockId}
            onRemindPress={() => {
              if (!profile.notificationSettings.laundryReminderEnabled) {
                toggleLaundryReminder();
              }
            }}
            onCancelPress={() => cancelLaundry(upcomingBooking.id)}
          />
        ) : (
          <EmptyState
            title='Ingen tvättid bokad'
            description='Boka en tid i tvättstugan för att få påminnelser och bättre planering.'
          />
        )
      )}

      {modules.cases && isBoard && (
        <InfoCard>
          <Text style={styles.cardTitle}>Aktiva ärenden</Text>
          <Text style={styles.bigNumber}>{activeCaseCount}</Text>
          <Text style={styles.cardDescription}>Ärenden som inte är markerade som klara.</Text>
        </InfoCard>
      )}

      <SectionHeader
        title="Senaste nyheten"
        actionLabel={isBoard ? 'Skapa nyhet' : newsPosts.length > 0 ? 'Se alla' : undefined}
        onActionPress={
          isBoard
            ? () => navigation.navigate('NewNewsPost')
            : newsPosts.length > 0
              ? () => navigation.navigate('NewsList')
              : undefined
        }
      />
      {newsPosts.length > 0 ? (
        <View style={styles.feedGap}>
          <NewsFeedCard
            post={newsPosts[0]}
            truncated
            onPress={() => navigation.navigate('NewsDetail', { postId: newsPosts[0].id })}
          />
          <Pressable onPress={() => navigation.navigate('NewsList')}>
            <Text style={styles.seeAll}>Se alla nyheter →</Text>
          </Pressable>
        </View>
      ) : (
        <EmptyState
          title="Inga nyheter"
          description={
            isBoard
              ? 'Publicera nyheter som visas för alla boende.'
              : 'Nyheter från styrelsen visas här.'
          }
        />
      )}

      <SectionHeader title='Snabbval' />
      <View style={styles.quickGrid}>
        {quickActions.map((action) => (
          <QuickAction key={action.label} label={action.label} icon={action.icon} onPress={action.onPress} />
        ))}
      </View>
    </ScreenContainer>
  );
};

interface QuickActionProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  badge?: number;
  onPress: () => void;
}

const QuickAction = ({ label, icon, badge, onPress }: QuickActionProps) => (
  <Pressable onPress={onPress} style={({ pressed }) => [styles.quickAction, { opacity: pressed ? 0.8 : 1 }]}>
    <View style={styles.quickIconRow}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      {!!badge && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge > 99 ? '99+' : badge}</Text>
        </View>
      )}
    </View>
    <Text style={styles.quickLabel}>{label}</Text>
  </Pressable>
);

const styles = {
  welcome: {
    color: colors.textPrimary,
    fontWeight: '800',
    fontSize: 24
  },
  subTitle: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '500'
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700'
  },
  cardDescription: {
    color: colors.textSecondary,
    lineHeight: 19,
    fontSize: 13
  },
  bigNumber: {
    color: colors.primary,
    fontSize: 34,
    fontWeight: '800'
  },
  meta: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600'
  },
  feedGap: {
    gap: spacing.sm
  },
  seeAll: {
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: spacing.xs
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  quickAction: {
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.xs
  },
  quickLabel: {
    color: colors.textPrimary,
    fontWeight: '600'
  },
  quickIconRow: {
    position: 'relative' as const,
    alignSelf: 'flex-start'
  },
  badge: {
    position: 'absolute' as const,
    top: -6,
    right: -10,
    backgroundColor: '#E53935',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700' as const,
    lineHeight: 14,
  }
} as const;
