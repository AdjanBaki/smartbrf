import { CaseItem, CaseRecipient, CaseStatus, CreateCaseInput } from '@/types/case';
import { UserProfile } from '@/types/profile';
import { makeId } from '@/utils/id';
import { supabase } from './supabase';
import { aiAssistantService } from './aiAssistantService';

// ─── DB shape ────────────────────────────────────────────────────────────────

interface DbTicket {
  id: string;
  association_id: string;
  unit_id: string;
  created_by_user_id: string | null;
  title: string;
  description: string | null;
  category: string;
  status: string;
  priority: string;
  is_anonymous: boolean;
  recipient: string;
  escalated_to_human: boolean;
  ai_response: string | null;
  attachment_uri: string | null;
  timeline: CaseItem['timeline'];
  created_at: string;
  updated_at: string;
}

function toCase(row: DbTicket): CaseItem {
  return {
    id: row.id,
    tenantId: row.association_id,
    apartmentId: row.unit_id,
    createdByProfileId: row.created_by_user_id ?? '',
    title: row.title,
    description: row.description ?? '',
    category: row.category as CaseItem['category'],
    status: row.status as CaseStatus,
    priority: row.priority as CaseItem['priority'],
    isAnonymous: row.is_anonymous,
    recipient: row.recipient as CaseRecipient,
    escalatedToHuman: row.escalated_to_human,
    aiResponse: row.ai_response ?? undefined,
    attachmentUri: row.attachment_uri ?? undefined,
    timeline: row.timeline ?? [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ─── Routing helpers (same logic as before) ──────────────────────────────────

const detectTechnicalUrgency = (text: string): boolean => {
  const normalized = text.toLowerCase();
  return ['vattenläcka', 'vattenlacka', 'strömavbrott', 'stromavbrott', 'elfel', 'hiss fastnat', 'brandlukt'].some(
    (term) => normalized.includes(term)
  );
};

const getRecipient = (category: CreateCaseInput['category']): CaseRecipient => {
  if (category === 'tekniskt_fel') return 'forvaltare';
  if (category === 'storning' || category === 'renovering') return 'styrelse';
  return 'ai-assistent';
};

// ─── Service ─────────────────────────────────────────────────────────────────

export const caseService = {
  async listCases(tenantId: string): Promise<CaseItem[]> {
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('association_id', tenantId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as DbTicket[]).map(toCase);
  },

  async createCase(input: CreateCaseInput, profile: UserProfile): Promise<CaseItem> {
    const nowIso = new Date().toISOString();
    const recipient = getRecipient(input.category);
    const aiResponse = input.category === 'faq'
      ? aiAssistantService.getInstantAnswer(input.description)
      : undefined;
    const status: CaseStatus = aiResponse ? 'under_behandling' : 'skapad';
    const priority = detectTechnicalUrgency(input.description) ? 'akut' : 'normal';

    const timeline: CaseItem['timeline'] = [
      {
        id: makeId('timeline'),
        title: 'Ärende skapat',
        detail: recipient === 'ai-assistent'
          ? 'AI-assistent analyserar ditt ärende.'
          : `Ärendet skickades till ${recipient === 'styrelse' ? 'styrelsen' : 'förvaltare'}.`,
        timestamp: nowIso,
      },
    ];

    if (aiResponse) {
      timeline.push({
        id: makeId('timeline'),
        title: 'AI-svar levererat',
        detail: 'Förslag skickat med felsökningssteg.',
        timestamp: nowIso,
      });
    }

    const insert = {
      association_id: profile.tenantId,
      unit_id: profile.apartment.id,
      created_by_user_id: profile.id,
      title: input.title,
      description: input.description,
      category: input.category,
      status,
      priority,
      is_anonymous: input.isAnonymous,
      recipient,
      escalated_to_human: recipient !== 'ai-assistent',
      ai_response: aiResponse ?? null,
      attachment_uri: input.attachmentUri ?? null,
      timeline,
    };

    const { data, error } = await supabase
      .from('tickets')
      .insert([insert])
      .select()
      .single();

    if (error) throw new Error(error.message);
    return toCase(data as DbTicket);
  },

  async updateCaseStatus(caseId: string, status: CaseStatus, comment: string, updaterName: string): Promise<CaseItem> {
    const nowIso = new Date().toISOString();

    const { data: existing, error: fetchError } = await supabase
      .from('tickets')
      .select('timeline')
      .eq('id', caseId)
      .single();

    if (fetchError) throw new Error(fetchError.message);

    const updatedTimeline: CaseItem['timeline'] = [
      {
        id: makeId('timeline'),
        title: `Status ändrad till "${status}"`,
        detail: comment || `Uppdaterat av ${updaterName}`,
        timestamp: nowIso,
      },
      ...(existing.timeline ?? []),
    ];

    const { data, error } = await supabase
      .from('tickets')
      .update({ status, updated_at: nowIso, timeline: updatedTimeline })
      .eq('id', caseId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return toCase(data as DbTicket);
  },

  async escalateCase(caseId: string, caseItem: CaseItem): Promise<CaseItem> {
    const nowIso = new Date().toISOString();
    const routedRecipient: CaseRecipient =
      caseItem.category === 'tekniskt_fel' ? 'forvaltare' : 'styrelse';

    const updatedTimeline: CaseItem['timeline'] = [
      {
        id: makeId('timeline'),
        title: 'Eskalerat till mänsklig hantering',
        detail: `Ärendet skickades vidare till ${routedRecipient === 'styrelse' ? 'styrelsen' : 'förvaltare'}.`,
        timestamp: nowIso,
      },
      ...caseItem.timeline,
    ];

    const { data, error } = await supabase
      .from('tickets')
      .update({
        recipient: routedRecipient,
        escalated_to_human: true,
        status: 'under_behandling',
        updated_at: nowIso,
        timeline: updatedTimeline,
      })
      .eq('id', caseId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return toCase(data as DbTicket);
  },
};
