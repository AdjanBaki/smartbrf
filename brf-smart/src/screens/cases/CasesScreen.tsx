import { Text } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';

import { CaseCard } from '@/components/CaseCard';
import { EmptyState } from '@/components/EmptyState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { useCurrentProfile } from '@/hooks/useCurrentProfile';
import { useAppStore } from '@/store/useAppStore';
import { RootStackParamList } from '@/types/navigation';

export const CasesScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const profile = useCurrentProfile();
  const cases = useAppStore((state) => state.cases);

  if (!profile) {
    return null;
  }

  const isStyrelse = profile.role === 'styrelse' || profile.role === 'forvaltare' || profile.role === 'admin';

  const visibleCases = isStyrelse
    ? cases
        .filter((item) => item.tenantId === profile.tenantId)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    : cases
        .filter((item) => item.tenantId === profile.tenantId && item.createdByProfileId === profile.id)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <ScreenContainer>
      {!isStyrelse && (
        <Text style={{ color: '#5A6B85' }}>AI svarar direkt på vanliga frågor. Du kan alltid eskalera till människa.</Text>
      )}
      <PrimaryButton title='Skapa nytt ärende' onPress={() => navigation.navigate('NewCase')} />

      <SectionHeader title={isStyrelse ? 'Alla ärenden i föreningen' : 'Mina ärenden'} />
      {visibleCases.length === 0 ? (
        <EmptyState
          title='Inga ärenden ännu'
          description={isStyrelse ? 'Inga ärenden har skapats i föreningen.' : 'Skapa ett ärende för felanmälan, fråga, störning eller renovering.'}
        />
      ) : (
        visibleCases.map((caseItem) => (
          <CaseCard
            key={caseItem.id}
            caseItem={caseItem}
            onPress={() => navigation.navigate('CaseDetail', { caseId: caseItem.id })}
          />
        ))
      )}
    </ScreenContainer>
  );
};
