import { useState } from 'react';
import { Text, TextInput, View, TouchableOpacity } from 'react-native';
import { NavigationProp, useNavigation } from '@react-navigation/native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { colors, spacing } from '@/constants/theme';
import { useAppStore } from '@/store/useAppStore';
import { MessageType } from '@/types/message';
import { RootStackParamList } from '@/types/navigation';

const MESSAGE_TYPES: { label: string; value: MessageType }[] = [
  { label: 'Information', value: 'information' },
  { label: 'Påminnelse', value: 'paminnelse' },
  { label: 'Driftstörning', value: 'driftstorning' },
  { label: 'Akut', value: 'akut' },
];

const STAIRCASE_OPTIONS = ['A', 'B', 'C', 'Alla'];

export const NewMessageScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const sendMessage = useAppStore((state) => state.sendMessage);

  const [type, setType] = useState<MessageType>('information');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetStaircase, setTargetStaircase] = useState('A');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async () => {
    if (!title.trim() || !content.trim()) {
      setError('Rubrik och innehåll är obligatoriska.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await sendMessage({ type, title: title.trim(), content: content.trim(), targetStaircase });
      navigation.goBack();
    } catch {
      setError('Kunde inte skicka meddelandet. Försök igen.');
      setSending(false);
    }
  };

  return (
    <ScreenContainer>
      <Text style={{ color: colors.textPrimary, fontSize: 18, fontWeight: '800', marginBottom: spacing.md }}>
        Nytt meddelande
      </Text>

      <Text style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>Typ</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.md }}>
        {MESSAGE_TYPES.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => setType(opt.value)}
            style={{
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xs,
              borderRadius: 20,
              backgroundColor: type === opt.value ? colors.primary : colors.surface,
              borderWidth: 1,
              borderColor: type === opt.value ? colors.primary : colors.border,
            }}
          >
            <Text style={{ color: type === opt.value ? '#fff' : colors.textPrimary, fontWeight: '600' }}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>Trapphus</Text>
      <View style={{ flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.md }}>
        {STAIRCASE_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt}
            onPress={() => setTargetStaircase(opt)}
            style={{
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xs,
              borderRadius: 20,
              backgroundColor: targetStaircase === opt ? colors.primary : colors.surface,
              borderWidth: 1,
              borderColor: targetStaircase === opt ? colors.primary : colors.border,
            }}
          >
            <Text style={{ color: targetStaircase === opt ? '#fff' : colors.textPrimary, fontWeight: '600' }}>
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>Rubrik</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder='Ex: Vattenavstängning i trapphus A'
        placeholderTextColor={colors.textSecondary}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 8,
          padding: spacing.sm,
          color: colors.textPrimary,
          marginBottom: spacing.md,
        }}
      />

      <Text style={{ color: colors.textSecondary, marginBottom: spacing.xs }}>Innehåll</Text>
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder='Skriv meddelandet här...'
        placeholderTextColor={colors.textSecondary}
        multiline
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 8,
          padding: spacing.sm,
          color: colors.textPrimary,
          minHeight: 120,
          marginBottom: spacing.md,
        }}
      />

      {error ? (
        <Text style={{ color: colors.error ?? '#E53E3E', marginBottom: spacing.sm }}>{error}</Text>
      ) : null}

      <PrimaryButton title={sending ? 'Skickar...' : 'Skicka meddelande'} onPress={handleSend} />
    </ScreenContainer>
  );
};
