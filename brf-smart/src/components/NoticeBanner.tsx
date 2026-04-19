import { Text, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

interface NoticeBannerProps {
  text: string;
  tone?: 'info' | 'warning' | 'danger' | 'success';
}

const toneMap = {
  info: { backgroundColor: '#EAF3FF', color: colors.info, borderColor: '#CFE4FF' },
  warning: { backgroundColor: '#FFF4DD', color: colors.warning, borderColor: '#F9DBA4' },
  danger: { backgroundColor: '#FFE9E9', color: colors.danger, borderColor: '#F6C8CB' },
  success: { backgroundColor: '#E7F8F0', color: colors.success, borderColor: '#B6E4D0' }
};

export const NoticeBanner = ({ text, tone = 'info' }: NoticeBannerProps) => {
  const visual = toneMap[tone];

  return (
    <View style={{
      backgroundColor: visual.backgroundColor,
      borderColor: visual.borderColor,
      borderWidth: 1,
      borderRadius: radius.md,
      padding: spacing.sm
    }}>
      <Text style={{ color: visual.color, fontWeight: '600', lineHeight: 20 }}>{text}</Text>
    </View>
  );
};
