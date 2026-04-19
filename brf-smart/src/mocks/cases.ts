import { CaseItem } from '@/types/case';

const now = new Date();

const isoHoursAgo = (hours: number): string => {
  const copy = new Date(now);
  copy.setHours(copy.getHours() - hours);
  return copy.toISOString();
};

export const mockCases: CaseItem[] = [
  {
    id: 'case_1',
    tenantId: 'brf-solglimten',
    apartmentId: 'apt_a1201',
    createdByProfileId: 'profile_anna',
    title: 'Kallt i elementen i vardagsrummet',
    description: 'Mina element är kalla trots att ventilen är öppen. Gäller framför allt på kvällen.',
    category: 'faq',
    isAnonymous: false,
    recipient: 'ai-assistent',
    status: 'under_behandling',
    priority: 'normal',
    aiResponse:
      'Vanligast är luft i systemet eller för låg framledningstemperatur. Börja med att kontrollera termostaten fullt öppen i 30 minuter. Om elementen fortfarande är kalla kan vi boka felsökning med förvaltaren.',
    escalatedToHuman: false,
    createdAt: isoHoursAgo(14),
    updatedAt: isoHoursAgo(12),
    timeline: [
      {
        id: 'timeline_1',
        title: 'Ärende skapat',
        detail: 'Ditt ärende registrerades i systemet.',
        timestamp: isoHoursAgo(14)
      },
      {
        id: 'timeline_2',
        title: 'AI-svar levererat',
        detail: 'Förslag skickat med felsökningssteg.',
        timestamp: isoHoursAgo(13)
      }
    ]
  },
  {
    id: 'case_2',
    tenantId: 'brf-solglimten',
    apartmentId: 'apt_a1201',
    createdByProfileId: 'profile_anna',
    title: 'Hiss stannar mellan plan 2 och 3',
    description: 'Hissen har fastnat tva ganger idag och knapparna reagerar segt.',
    category: 'tekniskt_fel',
    isAnonymous: false,
    recipient: 'forvaltare',
    status: 'under_behandling',
    priority: 'akut',
    escalatedToHuman: true,
    createdAt: isoHoursAgo(20),
    updatedAt: isoHoursAgo(3),
    timeline: [
      {
        id: 'timeline_3',
        title: 'Ärende skapat',
        detail: 'Anmälan skickades till förvaltare.',
        timestamp: isoHoursAgo(20)
      },
      {
        id: 'timeline_4',
        title: 'Under behandling',
        detail: 'Tekniker är bokad till idag kl 16:00.',
        timestamp: isoHoursAgo(3)
      }
    ]
  },
  {
    id: 'case_3',
    tenantId: 'brf-solglimten',
    apartmentId: 'apt_a1201',
    createdByProfileId: 'profile_anna',
    title: 'Fråga om tillstånd för köksombyggnad',
    description: 'Jag vill flytta köksväggen och behöver veta vilket underlag styrelsen kräver.',
    category: 'renovering',
    isAnonymous: false,
    recipient: 'styrelse',
    status: 'skapad',
    priority: 'normal',
    escalatedToHuman: true,
    createdAt: isoHoursAgo(4),
    updatedAt: isoHoursAgo(4),
    timeline: [
      {
        id: 'timeline_5',
        title: 'Ärende skapat',
        detail: 'Skickat till styrelsen för bedömning.',
        timestamp: isoHoursAgo(4)
      }
    ]
  }
];
