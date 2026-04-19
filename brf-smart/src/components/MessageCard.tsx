import { Pressable, Text, View } from 'react-native';

import { messageTypeLabel } from '@/constants/labels';
import { colors } from '@/constants/theme';
import { Message } from '@/types/message';
import { formatDateTime } from '@/utils/date';

import { InfoCard } from './InfoCard';
import { StatusBadge } from './StatusBadge';

interface MessageCardProps {
  message: Message;
  isRead: boolean;
  onPress: () => void;
}

export const MessageCard = ({ message, isRead, onPress }: MessageCardProps) => {
  const tone = message.type == 'akut' ? 'danger' : message.type == 'driftstorning' ? 'warning' : 'info';

  return (
    <Pressable onPress={onPress}>
      <InfoCard>
        <View style={styles.topRow}>
          <StatusBadge label={messageTypeLabel[message.type]} tone={tone} />
          <Text style={styles.date}>{formatDateTime(message.sentAt)}</Text>
        </View>

        <Text style={styles.title}>{message.title}</Text>

        <Text numberOfLines={2} style={styles.body}>
          {message.body}
        </Text>

        <View style={styles.bottomRow}>
          <Text style={styles.sender}>{message.sender}</Text>
          {!isRead ? <View style={styles.unreadDot} /> : null}
        </View>
      </InfoCard>
    </Pressable>
  );
};

const styles = {
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  date: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500'
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700'
  },
  body: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6
  },
  sender: {
    color: colors.textSecondary,
    fontSize: 12
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.primary
  }
} as const;
