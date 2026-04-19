import { Text } from 'react-native';

import { InfoCard } from '@/components/InfoCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';

export const InfoPagesScreen = () => {
  const infoPages = useAppStore((state) => state.infoPages);

  return (
    <ScreenContainer>
      {infoPages.map((page) => (
        <InfoCard key={page.id}>
          <Text style={{ color: colors.textPrimary, fontSize: 17, fontWeight: '700' }}>{page.title}</Text>
          <Text style={{ color: colors.textSecondary, lineHeight: 21 }}>{page.content}</Text>
        </InfoCard>
      ))}
    </ScreenContainer>
  );
};
