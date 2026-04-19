import { NavigationProp, useNavigation } from '@react-navigation/native';

import { EmptyState } from '@/components/EmptyState';
import { MessageCard } from '@/components/MessageCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { useCurrentProfile } from '@/hooks/useCurrentProfile';
import { useAppStore } from '@/store/useAppStore';
import { RootStackParamList } from '@/types/navigation';

export const MessagesScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const profile = useCurrentProfile();
  const messages = useAppStore((state) => state.messages);

  if (!profile) {
    return null;
  }

  const isStyrelse = profile.role === 'styrelse' || profile.role === 'forvaltare' || profile.role === 'admin';

  const filtered = messages
    .filter((message) => message.tenantId === profile.tenantId)
    .filter((message) => isStyrelse || message.targetStaircase === profile.apartment.staircase)
    .sort((left, right) => new Date(right.sentAt).getTime() - new Date(left.sentAt).getTime());

  return (
    <ScreenContainer>
      <SectionHeader
        title={isStyrelse ? 'Alla meddelanden' : 'Meddelanden till trapphus'}
        actionLabel='Föreningsinfo'
        onActionPress={() => navigation.navigate('InfoPages')}
      />

      {isStyrelse && (
        <PrimaryButton
          title='Skicka nytt meddelande'
          onPress={() => navigation.navigate('NewMessage')}
        />
      )}

      {filtered.length === 0 ? (
        <EmptyState title='Inga meddelanden' description='Nya utskick från BRF visas här.' />
      ) : (
        filtered.map((message) => (
          <MessageCard
            key={message.id}
            message={message}
            isRead={message.readByProfileIds.includes(profile.id)}
            onPress={() => navigation.navigate('MessageDetail', { messageId: message.id })}
          />
        ))
      )}
    </ScreenContainer>
  );
};
