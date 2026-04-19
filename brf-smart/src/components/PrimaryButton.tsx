import { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'danger';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  icon?: ReactNode;
}

const variantStyles: Record<ButtonVariant, { backgroundColor: string; textColor: string; borderColor: string }> = {
  primary: {
    backgroundColor: colors.primary,
    textColor: '#FFFFFF',
    borderColor: colors.primary
  },
  secondary: {
    backgroundColor: colors.surface,
    textColor: colors.textPrimary,
    borderColor: colors.border
  },
  danger: {
    backgroundColor: '#FFEDEE',
    textColor: colors.danger,
    borderColor: '#F6C8CB'
  }
};

export const PrimaryButton = ({ title, onPress, disabled = false, variant = 'primary', icon }: PrimaryButtonProps) => {
  const visual = variantStyles[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => ({
        backgroundColor: visual.backgroundColor,
        borderColor: visual.borderColor,
        borderWidth: 1,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        borderRadius: radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: spacing.xs,
        opacity: disabled ? 0.45 : pressed ? 0.85 : 1
      })}
    >
      {icon}
      <Text style={{ color: visual.textColor, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
};
