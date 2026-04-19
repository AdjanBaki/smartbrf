import { PriorityLevel } from './common';

export type CaseCategory = 'faq' | 'tekniskt_fel' | 'storning' | 'renovering';

export type CaseStatus = 'skapad' | 'under_behandling' | 'klar';

export type CaseRecipient = 'ai-assistent' | 'styrelse' | 'forvaltare';

export interface CaseTimelineEvent {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
}

export interface CaseItem {
  id: string;
  tenantId: string;
  apartmentId: string;
  createdByProfileId: string;
  title: string;
  description: string;
  category: CaseCategory;
  isAnonymous: boolean;
  recipient: CaseRecipient;
  status: CaseStatus;
  priority: PriorityLevel;
  attachmentUri?: string;
  aiResponse?: string;
  escalatedToHuman: boolean;
  createdAt: string;
  updatedAt: string;
  timeline: CaseTimelineEvent[];
}

export interface CreateCaseInput {
  title: string;
  description: string;
  category: CaseCategory;
  isAnonymous: boolean;
  attachmentUri?: string;
}
