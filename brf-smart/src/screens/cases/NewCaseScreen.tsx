import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { InfoCard } from '@/components/InfoCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { caseCategoryLabel } from '@/constants/labels';
import { colors, radius, spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { CaseCategory } from '@/types/case';
import { RootStackParamList } from '@/types/navigation';

const categories: CaseCategory[] = ['faq', 'tekniskt_fel', 'storning', 'renovering'];

export const NewCaseScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const createCase = useAppStore((state) => state.createCase);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CaseCategory>('faq');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [attachmentUri, setAttachmentUri] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const onPickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Åtkomst nekad', 'Du behöver ge tillgång till bildbibliotek för att bifoga bilder.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.5,
      allowsMultipleSelection: false
    });

    if (!result.canceled) {
      setAttachmentUri(result.assets[0]?.uri);
    }
  };

  const onSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert('Komplettera ärendet', 'Ange rubrik och beskrivning innan du skickar.');
      return;
    }

    setSaving(true);
    const caseId = await createCase({
      title: title.trim(),
      description: description.trim(),
      category,
      isAnonymous,
      attachmentUri
    });
    setSaving(false);

    if (caseId) {
      navigation.replace('CaseDetail', { caseId });
    }
  };

  return (
    <ScreenContainer>
      <InfoCard>
        <Text style={styles.label}>Kategori</Text>
        <View style={styles.pillRow}>
          {categories.map((item) => {
            const selected = item == category;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={{
                  paddingHorizontal: spacing.sm,
                  paddingVertical: spacing.xs,
                  borderRadius: radius.pill,
                  borderWidth: 1,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primarySoft : colors.surface
                }}
              >
                <Text style={{ color: selected ? colors.primary : colors.textSecondary, fontWeight: '700' }}>
                  {caseCategoryLabel[item]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Rubrik</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          style={styles.input}
          placeholder='Ex. Hissen stannar mellan plan 2 och 3'
          placeholderTextColor={colors.textSecondary}
        />

        <Text style={styles.label}>Beskrivning</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          style={[styles.input, styles.textarea]}
          multiline
          placeholder='Beskriv problemet så tydligt som möjligt...'
          placeholderTextColor={colors.textSecondary}
        />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Skicka anonymt</Text>
          <Pressable
            onPress={() => setIsAnonymous((prev) => !prev)}
            style={{
              backgroundColor: isAnonymous ? colors.primary : '#D3DAE7',
              width: 46,
              borderRadius: 999,
              padding: 4,
              alignItems: isAnonymous ? 'flex-end' : 'flex-start'
            }}
          >
            <View style={{ width: 18, height: 18, borderRadius: 999, backgroundColor: '#FFFFFF' }} />
          </Pressable>
        </View>

        <PrimaryButton title={attachmentUri ? 'Byt bifogad bild' : 'Bifoga bild'} variant='secondary' onPress={onPickImage} />
        {attachmentUri ? <Text style={styles.attachment}>Bild vald: {attachmentUri.split('/').pop()}</Text> : null}
      </InfoCard>

      <PrimaryButton title={saving ? 'Skickar...' : 'Skicka ärende'} onPress={onSubmit} disabled={saving} />
    </ScreenContainer>
  );
};

const styles = {
  label: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 14
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FAFCFF',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.textPrimary
  },
  textarea: {
    minHeight: 120,
    textAlignVertical: 'top'
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  attachment: {
    color: colors.textSecondary,
    fontSize: 12
  }
} as const;
