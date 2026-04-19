import { useEffect, useState } from 'react';
import { Image, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, radius, spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { RootStackParamList } from '@/types/navigation';

export const NewNewsPostScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'NewNewsPost'>>();
  const postId = route.params?.postId;
  const isEditing = !!postId;

  const createNewsPost = useAppStore((s) => s.createNewsPost);
  const updateNewsPost = useAppStore((s) => s.updateNewsPost);
  const existingPost = useAppStore((s) =>
    postId ? s.newsPosts.find((p) => p.id === postId) : undefined
  );

  const [content, setContent] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageChanged, setImageChanged] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingPost) {
      setContent(existingPost.content);
      setImageUri(existingPost.imageUrl);
    }
  }, [existingPost]);

  useEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Redigera nyhet' : 'Ny nyhet' });
  }, [navigation, isEditing]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
      setImageChanged(true);
    }
  };

  const removeImage = () => {
    setImageUri(null);
    setImageChanged(true);
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      setError('Skriv lite text innan du publicerar.');
      return;
    }
    setPublishing(true);
    setError('');
    try {
      if (isEditing && postId) {
        await updateNewsPost(postId, {
          content: content.trim(),
          imageUri,
          imageChanged,
        });
      } else {
        await createNewsPost({ content: content.trim(), imageUri });
      }
      navigation.goBack();
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Kunde inte publicera. Försök igen.';
      console.error('[NewNewsPost] submit failed:', errorMessage, e);
      setError(errorMessage);
      setPublishing(false);
    }
  };

  return (
    <ScreenContainer>
      <Text style={styles.heading}>{isEditing ? 'Redigera nyhet' : 'Ny nyhet'}</Text>

      <Text style={styles.label}>Text</Text>
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Skriv nyhetstext här..."
        placeholderTextColor={colors.textSecondary}
        multiline
        style={styles.textInput}
      />

      <Text style={styles.label}>Bild (valfritt)</Text>
      {imageUri ? (
        <View style={styles.imagePreviewWrapper}>
          <Image source={{ uri: imageUri }} style={styles.imagePreview} resizeMode="cover" />
          <PrimaryButton title="Byt bild" onPress={pickImage} variant="secondary" />
          <PrimaryButton title="Ta bort bild" onPress={removeImage} variant="danger" />
        </View>
      ) : (
        <PrimaryButton
          title="Välj bild"
          onPress={pickImage}
          variant="secondary"
          icon={<Ionicons name="image-outline" size={18} color={colors.textPrimary} />}
        />
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.spacer} />

      <PrimaryButton
        title={
          publishing
            ? isEditing
              ? 'Sparar...'
              : 'Publicerar...'
            : isEditing
              ? 'Spara ändringar'
              : 'Publicera nyhet'
        }
        onPress={handleSubmit}
        disabled={publishing}
      />
    </ScreenContainer>
  );
};

const styles = {
  heading: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800' as const,
    marginBottom: spacing.md,
  },
  label: {
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '600' as const,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    color: colors.textPrimary,
    minHeight: 120,
    marginBottom: spacing.md,
    textAlignVertical: 'top' as const,
    fontSize: 15,
    lineHeight: 22,
  },
  imagePreviewWrapper: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  imagePreview: {
    width: '100%' as const,
    height: 200,
    borderRadius: radius.md,
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.sm,
  },
  spacer: {
    flex: 1,
    minHeight: spacing.md,
  },
} as const;
