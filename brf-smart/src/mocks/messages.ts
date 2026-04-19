import { InfoPage, Message } from '@/types/message';

const now = new Date();

const isoHoursAgo = (hours: number): string => {
  const copy = new Date(now);
  copy.setHours(copy.getHours() - hours);
  return copy.toISOString();
};

export const mockMessages: Message[] = [
  {
    id: 'msg_1',
    tenantId: 'brf-solglimten',
    targetStaircase: 'A',
    type: 'akut',
    title: 'Akut: Tillfällig vattenavstängning i trapphus A',
    body: 'Vattnet stängs av idag mellan 13:30 och 15:30 på grund av akut ventilbyte. Tappa upp vatten i god tid. Vid frågor: journummer 08-500 900 10.',
    sender: 'Nordisk Förvaltning',
    sentAt: isoHoursAgo(5),
    readByProfileIds: []
  },
  {
    id: 'msg_2',
    tenantId: 'brf-solglimten',
    targetStaircase: 'A',
    type: 'paminnelse',
    title: 'Påminnelse: Årsstämma 18 april kl 19:00',
    body: 'Årsstämman hålls i föreningslokalen. Motioner skickas senast 10 april till styrelsen@brfsolglimten.se.',
    sender: 'Styrelsen BRF Solglimten',
    sentAt: isoHoursAgo(28),
    readByProfileIds: ['profile_styrelse']
  },
  {
    id: 'msg_3',
    tenantId: 'brf-solglimten',
    targetStaircase: 'A',
    type: 'driftstorning',
    title: 'Hissservice genomförd 1 april',
    body: 'Hissen i trapphus A är nu i drift igen efter service. Rapportera fortsatt fel via Ärenden i appen.',
    sender: 'Fastighetsdrift AB',
    sentAt: isoHoursAgo(42),
    readByProfileIds: ['profile_anna']
  },
  {
    id: 'msg_4',
    tenantId: 'brf-solglimten',
    targetStaircase: 'A',
    type: 'information',
    title: 'Nya rutiner i miljostugan',
    body: 'Från och med denna vecka sorteras elavfall separat i markerad behållare. Se ordningsregler i appen för detaljer.',
    sender: 'Miljögruppen',
    sentAt: isoHoursAgo(72),
    readByProfileIds: []
  }
];

export const mockInfoPages: InfoPage[] = [
  {
    id: 'info_kontakt',
    title: 'Kontaktuppgifter',
    content:
      'Styrelse: styrelsen@brfsolglimten.se\nFörvaltare: Nordisk Förvaltning, 08-500 900 00\nJour (akuta fel kväll/helg): 08-500 900 10'
  },
  {
    id: 'info_regler',
    title: 'Ordningsregler',
    content:
      'Tystnadstid kl 22:00-07:00.\nInga föremål i trapphus.\nGrillning endast på innergården enligt anvisad plats.\nRespektera tvättstugebokningar.'
  },
  {
    id: 'info_oppet',
    title: 'Viktiga öppettider',
    content:
      'Tvättstuga: 07:00-22:00\nMiljöstuga: 06:00-22:00\nStyrelseexpedition: Måndagar 18:00-19:00 (udda veckor)'
  }
];
