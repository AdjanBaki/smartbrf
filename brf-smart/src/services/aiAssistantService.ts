interface AiMatch {
  keywords: string[];
  response: string;
}

const aiMatches: AiMatch[] = [
  // Värme & element
  {
    keywords: ['element', 'kallt', 'värme', 'varme', 'radiator', 'kall'],
    response:
      'Om elementen är kalla: prova att öppna termostaten fullt i 30 minuter och kontrollera att inga möbler blockerar. Om problemet kvarstår skapar vi en felanmälan till förvaltaren direkt.'
  },
  // Tvättstuga
  {
    keywords: ['tvätt', 'tvatt', 'tvättstuga', 'tvattstuga', 'boka tvätt'],
    response:
      'Du bokar tvättstugan under fliken Tvättstuga. Välj dag, välj ledigt tidsblock och tryck Boka. Du kan ha max 2 aktiva bokningar per vecka och max 1 per dag.'
  },
  // Sopor & återvinning
  {
    keywords: ['sopor', 'miljöstuga', 'miljostuga', 'återvinning', 'atervinning', 'töms', 'toms', 'avfall'],
    response:
      'Hushållssopor hämtas måndag, onsdag och fredag. Miljöstugan kontrolleras dagligen av förvaltaren. Elavfall sorteras separat i markerad behållare. Vid överfulla kärl: skapa ett tekniskt ärende.'
  },
  // Hiss
  {
    keywords: ['hiss', 'fel på hissen', 'fel pa hissen', 'fastnat'],
    response:
      'Fel på hiss skickas till förvaltare och prioriteras högt. Om någon är fast i hissen: ring alltid journumret direkt på 08-500 900 10.'
  },
  // Parkering
  {
    keywords: ['parkering', 'parkera', 'garage', 'p-plats', 'bilplats', 'motorvärmare', 'motorvarmare'],
    response:
      'Parkeringsplatser hanteras av förvaltaren. Kontakta styrelsen för kölista. Motorvärmaruttag finns på utvalda platser – kontrollera ditt avtal. Besöksparkering finns vid entrén (max 24h).'
  },
  // Balkong
  {
    keywords: ['balkong', 'grilla', 'grill', 'inglasning', 'markis', 'blomlådor', 'blomlador'],
    response:
      'Grillning är endast tillåten på innergården, inte på balkongen. Inglasning kräver styrelsens godkännande. Blomlådor ska monteras på insidan av räcket av säkerhetsskäl.'
  },
  // Renovering
  {
    keywords: ['renovera', 'renovering', 'borra', 'bygga om', 'badrum', 'kök'],
    response:
      'Renovering som påverkar stomme, VVS eller el kräver styrelsens tillstånd. Skicka en renoveringsansökan via ett ärende i kategorin "Renovering". Borrning tillåten vardagar 08:00–20:00, lördagar 10:00–16:00.'
  },
  // Störning & ljud
  {
    keywords: ['störning', 'storning', 'ljud', 'hög musik', 'hog musik', 'buller', 'fest', 'oljud'],
    response:
      'Tystnadstid gäller kl 22:00–07:00. Vid akut störning, kontakta jourvakten på 08-500 900 10. Vid upprepade störningar: skapa ett ärende i kategorin "Störning" så hanterar styrelsen det.'
  },
  // Vatten & VVS
  {
    keywords: ['vatten', 'läcka', 'lacka', 'kran', 'toalett', 'avlopp', 'vvs', 'vattenskada'],
    response:
      'Vid vattenläcka: stäng av vattnet via avstängningsventilen under diskhon. Ring jourvakten omedelbart på 08-500 900 10. Vid mindre problem (droppande kran, långsamt avlopp): skapa ett tekniskt ärende.'
  },
  // Nycklar & lås
  {
    keywords: ['nyckel', 'lås', 'las', 'tagg', 'portkodd', 'portkod', 'bricka', 'utelåst', 'utelast'],
    response:
      'Nya nycklar och taggar beställs via förvaltaren. Kontakta styrelsen för aktuell portkod. Vid utelåsning: kontakta jourvakten på 08-500 900 10 (kostnad kan tillkomma).'
  },
  // Försäkring
  {
    keywords: ['försäkring', 'forsakring', 'hemförsäkring', 'hemforsakring', 'bostadsrätts', 'skada'],
    response:
      'Föreningen har en fastighetsförsäkring som täcker gemensamma utrymmen och stomme. Du behöver en egen hemförsäkring med bostadsrättstillägg för ditt inre underhåll. Kontakta ditt försäkringsbolag.'
  },
  // Styrelsemöte & stämma
  {
    keywords: ['stämma', 'stamma', 'årsstämma', 'arsstamma', 'styrelsemöte', 'styrelsemote', 'motion'],
    response:
      'Årsstämma hålls normalt i april/maj. Motioner skickas till styrelsen@brfsolglimten.se senast 10 dagar innan. Protokoll från styrelsemöten publiceras under Föreningsinfo i appen.'
  },
  // Avgift
  {
    keywords: ['avgift', 'månadsavgift', 'manadsavgift', 'hyra', 'avi', 'autogiro'],
    response:
      'Månadsavgiften betalas senast sista vardagen varje månad. Autogiro kan ställas in via din bank. Frågor om avgiften hanteras av förvaltaren – kontaktuppgifter finns under Föreningsinfo.'
  },
  // Internet & TV
  {
    keywords: ['internet', 'wifi', 'bredband', 'tv', 'kabel'],
    response:
      'Bredband ingår i avgiften via föreningens avtal. Kontakta leverantören direkt vid driftstörningar. Information om inloggning finns i ditt välkomstbrev eller under Föreningsinfo.'
  },
];

export const aiAssistantService = {
  getInstantAnswer(input: string): string | undefined {
    const normalized = input.toLowerCase();
    const match = aiMatches.find((entry) =>
      entry.keywords.some((keyword) => normalized.includes(keyword))
    );
    return match?.response;
  }
};
