import { Ionicons } from '@expo/vector-icons';

import { colors } from '@/constants/theme';

interface TabBarIconProps {
  name: keyof typeof Ionicons.glyphMap;
  focused: boolean;
}

export const TabBarIcon = ({ name, focused }: TabBarIconProps) => {
  return <Ionicons name={name} size={20} color={focused ? colors.primary : colors.textSecondary} />;
};
