import { CaseCategory, CaseRecipient, CaseStatus } from '@/types/case';
import { MessageType } from '@/types/message';

export const caseCategoryLabel: Record<CaseCategory, string> = {
  faq: 'Vanlig fråga',
  tekniskt_fel: 'Tekniskt fel',
  storning: 'Störning',
  renovering: 'Renovering'
};

export const caseStatusLabel: Record<CaseStatus, string> = {
  skapad: 'Skapad',
  under_behandling: 'Under behandling',
  klar: 'Klar'
};

export const caseRecipientLabel: Record<CaseRecipient, string> = {
  'ai-assistent': 'AI-assistent',
  styrelse: 'Styrelsen',
  forvaltare: 'Förvaltare'
};

export const messageTypeLabel: Record<MessageType, string> = {
  information: 'Information',
  driftstorning: 'Driftstörning',
  paminnelse: 'Påminnelse',
  akut: 'Akut'
};
