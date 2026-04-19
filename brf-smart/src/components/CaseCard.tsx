import { Pressable, Text, View } from 'react-native';

import { caseCategoryLabel, caseRecipientLabel, caseStatusLabel } from '@/constants/labels';
import { colors } from '@/constants/theme';
import { CaseItem } from '@/types/case';
import { formatDateTime } from '@/utils/date';

import { InfoCard } from './InfoCard';
import { StatusBadge } from './StatusBadge';

interface CaseCardProps {
  caseItem: CaseItem;
  onPress: () => void;
}

const caseTone = (status: CaseItem['status']) => {
  if (status == 'klar') {
    return 'success';
  }
  if (status == 'under_behandling') {
    return 'info';
  }
  return 'neutral';
};

export const CaseCard = ({ caseItem, onPress }: CaseCardProps) => {
  return (
    <Pressable onPress={onPress}>
      <InfoCard>
        <View style={styles.row}>
          <StatusBadge label={caseStatusLabel[caseItem.status]} tone={caseTone(caseItem.status)} />
          <Text style={styles.date}>{formatDateTime(caseItem.updatedAt)}</Text>
        </View>

        <Text style={styles.title}>{caseItem.title}</Text>

        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{caseCategoryLabel[caseItem.category]}</Text>
          <Text style={styles.metaText}>{caseRecipientLabel[caseItem.recipient]}</Text>
          <Text style={styles.metaText}>{caseItem.isAnonymous ? 'Anonymt' : 'Offentligt'}</Text>
        </View>
      </InfoCard>
    </Pressable>
  );
};

const styles = {
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  date: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500'
  },
  title: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700'
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 12,
    backgroundColor: colors.neutralBadge,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  }
} as const;
