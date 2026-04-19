export type MessageType = 'information' | 'driftstorning' | 'paminnelse' | 'akut';

export interface Message {
  id: string;
  tenantId: string;
  targetStaircase: string;
  type: MessageType;
  title: string;
  body: string;
  sender: string;
  sentAt: string;
  readByProfileIds: string[];
}

export interface InfoPage {
  id: string;
  title: string;
  content: string;
}
