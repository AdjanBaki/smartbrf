import { InfoPage, Message, MessageType } from '@/types/message';
import { supabase } from './supabase';

interface DbMessage {
  id: string;
  association_id: string;
  type: string;
  title: string;
  content: string;
  sender: string | null;
  target_staircase: string | null;
  published_at: string;
  message_reads: { user_id: string }[];
}

interface DbInfoPage {
  id: string;
  title: string;
  content: string;
  sort_order: number;
}

function toMessage(row: DbMessage): Message {
  return {
    id: row.id,
    tenantId: row.association_id,
    targetStaircase: row.target_staircase ?? 'A',
    type: row.type as MessageType,
    title: row.title,
    body: row.content,
    sender: row.sender ?? 'BRF',
    sentAt: row.published_at,
    readByProfileIds: row.message_reads.map((r) => r.user_id),
  };
}

export const messageService = {
  async listMessages(tenantId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*, message_reads(user_id)')
      .eq('association_id', tenantId)
      .order('published_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as DbMessage[]).map(toMessage);
  },

  async listInfoPages(tenantId: string): Promise<InfoPage[]> {
    const { data, error } = await supabase
      .from('info_pages')
      .select('id, title, content, sort_order')
      .eq('association_id', tenantId)
      .order('sort_order', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as DbInfoPage[]).map((row) => ({
      id: row.id,
      title: row.title,
      content: row.content,
    }));
  },

  async sendMessage(tenantId: string, input: {
    type: MessageType;
    title: string;
    content: string;
    sender: string;
    targetStaircase: string;
  }): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      .insert({
        association_id: tenantId,
        type: input.type,
        title: input.title,
        content: input.content,
        sender: input.sender,
        target_staircase: input.targetStaircase,
        published_at: new Date().toISOString(),
      })
      .select('*, message_reads(user_id)')
      .single();

    if (error) throw new Error(error.message);
    return toMessage(data as DbMessage);
  },

  // Optimistic local update – also writes to DB
  markAsRead(messages: Message[], profileId: string, messageId: string): Message[] {
    // Fire-and-forget upsert to DB (no await – keep UI instant)
    supabase
      .from('message_reads')
      .upsert({ message_id: messageId, user_id: profileId })
      .then(({ error }: { error: { message: string } | null }) => {
        if (error) console.warn('markAsRead DB error:', error.message);
      });

    return messages.map((msg) => {
      if (msg.id !== messageId || msg.readByProfileIds.includes(profileId)) return msg;
      return { ...msg, readByProfileIds: [...msg.readByProfileIds, profileId] };
    });
  },
};
