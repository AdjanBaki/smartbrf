import { useEffect } from 'react';
import { Text } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';

import { EmptyState } from '@/components/EmptyState';
import { InfoCard } from '@/components/InfoCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StatusBadge } from '@/components/StatusBadge';
import { messageTypeLabel } from '@/constants/labels';
import { colors } from '@/constants/theme';
import { useCurrentProfile } from '@/hooks/useCurrentProfile';
import { useAppStore } from '@/store/useAppStore';
import { RootStackParamList } from '@/types/navigation';
import { formatDateTime } from '@/utils/date';

export const MessageDetailScreen = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'MessageDetail'>>();
  const profile = useCurrentProfile();
  const markMessageAsRead = useAppStore((state) => state.markMessageAsRead);
  const message = useAppStore((state) => state.messages.find((item) => item.id == route.params.messageId));

  useEffect(() => {
    if (profile && message) {
      markMessageAsRead(message.id);
    }
  }, [profile, message, markMessageAsRead]);

  if (!message) {
    return (
      <ScreenContainer>
        <EmptyState title='Meddelandet hittades inte' description='Gå tillbaka och öppna meddelandet igen.' />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <InfoCard>
        <StatusBadge label={messageTypeLabel[message.type]} tone={message.type == 'akut' ? 'danger' : 'info'} />
        <Text style={{ fontSize: 20, color: colors.textPrimary, fontWeight: '800' }}>{message.title}</Text>
        <Text style={{ color: colors.textSecondary }}>
          {message.sender} • {formatDateTime(message.sentAt)}
        </Text>
        <Text style={{ color: colors.textPrimary, lineHeight: 23 }}>{message.body}</Text>
      </InfoCard>
    </ScreenContainer>
  );
};
