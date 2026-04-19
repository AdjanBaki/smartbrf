import { useCallback } from 'react';
import { View } from 'react-native';
import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';

import { EmptyState } from '@/components/EmptyState';
import { NewsFeedCard } from '@/components/NewsFeedCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { RootStackParamList } from '@/types/navigation';

export const NewsListScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const newsPosts = useAppStore((s) => s.newsPosts);
  const profile = useAppStore((s) => s.getActiveProfile());
  const refreshNewsPosts = useAppStore((s) => s.refreshNewsPosts);

  const isBoard =
    profile?.role === 'styrelse' || profile?.role === 'forvaltare' || profile?.role === 'admin';

  useFocusEffect(
    useCallback(() => {
      refreshNewsPosts();
    }, [refreshNewsPosts])
  );

  return (
    <ScreenContainer>
      <SectionHeader
        title="Alla nyheter"
        actionLabel={isBoard ? 'Skapa nyhet' : undefined}
        onActionPress={isBoard ? () => navigation.navigate('NewNewsPost') : undefined}
      />

      {newsPosts.length > 0 ? (
        <View style={styles.list}>
          {newsPosts.map((post) => (
            <NewsFeedCard
              key={post.id}
              post={post}
              truncated
              onPress={() => navigation.navigate('NewsDetail', { postId: post.id })}
            />
          ))}
        </View>
      ) : (
        <EmptyState title="Inga nyheter" description="Nyheter från styrelsen visas här." />
      )}
    </ScreenContainer>
  );
};

const styles = {
  list: {
    gap: spacing.md,
  },
} as const;
