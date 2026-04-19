import { useEffect, useState } from 'react';
import { Alert, Image, Text, View } from 'react-native';
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

import { EmptyState } from '@/components/EmptyState';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, radius, spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { RootStackParamList } from '@/types/navigation';

const formatPublishedDate = (isoString: string): string => {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('sv-SE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const NewsDetailScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'NewsDetail'>>();
  const { postId } = route.params;

  const post = useAppStore((s) => s.newsPosts.find((p) => p.id === postId));
  const profile = useAppStore((s) => s.getActiveProfile());
  const deleteNewsPost = useAppStore((s) => s.deleteNewsPost);

  const [deleting, setDeleting] = useState(false);

  const isBoard =
    profile?.role === 'styrelse' || profile?.role === 'forvaltare' || profile?.role === 'admin';

  useEffect(() => {
    navigation.setOptions({ title: 'Nyhet' });
  }, [navigation]);

  if (!post) {
    return (
      <ScreenContainer>
        <EmptyState title="Nyheten hittades inte" description="Den kan ha tagits bort." />
      </ScreenContainer>
    );
  }

  const handleDelete = () => {
    Alert.alert('Ta bort nyhet', 'Är du säker på att du vill ta bort denna nyhet?', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Ta bort',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteNewsPost(post.id);
            navigation.goBack();
          } catch (e) {
            console.error('[NewsDetail] delete failed:', e);
            setDeleting(false);
            Alert.alert('Fel', 'Kunde inte ta bort nyheten.');
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.card}>
        <Text style={styles.date}>{formatPublishedDate(post.publishedAt)}</Text>
        <Text style={styles.author}>{post.authorName}</Text>
        <Text style={styles.content}>{post.content}</Text>
        {post.imageUrl ? (
          <Image source={{ uri: post.imageUrl }} style={styles.image} resizeMode="cover" />
        ) : null}
      </View>

      {isBoard ? (
        <View style={styles.actions}>
          <PrimaryButton
            title="Redigera"
            variant="secondary"
            onPress={() => navigation.navigate('NewNewsPost', { postId: post.id })}
          />
          <PrimaryButton
            title={deleting ? 'Tar bort...' : 'Ta bort nyhet'}
            variant="danger"
            onPress={handleDelete}
            disabled={deleting}
          />
        </View>
      ) : null}
    </ScreenContainer>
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
  },
  date: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.textSecondary,
  },
  author: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: colors.textPrimary,
  },
  content: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  image: {
    width: '100%' as const,
    height: 240,
    borderRadius: radius.md,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
} as const;
