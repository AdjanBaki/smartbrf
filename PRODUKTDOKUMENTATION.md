# BRF Smart — Produktdokumentation

> Dokument avsett att användas som underlag för marknadsanalys av liknande appar på den svenska marknaden för bostadsrättsföreningar.

---

## 1. Produktöversikt

**Produktnamn:** BRF Smart
**Typ:** Mobilapp (iOS + Android)
**Målmarknad:** Svenska bostadsrättsföreningar (BRF)
**Språk:** Svenska
**Nuvarande fas:** Fas 4 — Testing & Validering (inför lansering)

### Kort beskrivning
BRF Smart är en mobilapp som samlar all kommunikation och vardagsservice för svenska bostadsrättsföreningar på ett ställe. Boende, styrelse och förvaltare får en gemensam digital plattform för att hantera ärenden, boka gemensamma resurser (t.ex. tvättstuga), kommunicera och ta del av föreningsinformation.

### Vision
Att ersätta fragmenterade lösningar (anslagstavla i trapphus, papperslappar på tvättstugan, mejlkedjor, Facebook-grupper, fysisk pärm med stadgar) med en modern, säker och enhetlig mobilapp som fungerar för alla Sveriges ca 30 000 bostadsrättsföreningar.

---

## 2. Problem som löses

Dagens BRF-vardag lider av:

1. **Fragmenterad kommunikation** — information sprids via anslagstavlor, brevlådor, Facebook-grupper, mejl och hemsidor.
2. **Manuell tvättbokning** — fysiska bokningstavlor eller gammaldags terminaler utan insyn hemifrån.
3. **Svårt att felanmäla** — boende vet inte vem de ska kontakta, styrelsen tappar ärenden i mejlinkorgen.
4. **Dålig överblick för styrelsen** — svårt att se status på ärenden, vilka meddelanden som lästs, vilka bokningar som gäller.
5. **Ojämn tillgång till föreningsinformation** — stadgar, ordningsregler, årsredovisningar är svåra att hitta.
6. **GDPR-risker** — personuppgifter cirkulerar i mejl, kalkylark och privata chattar.

BRF Smart samlar allt detta i en app med korrekt dataisolering per förening.

---

## 3. Målgrupper (användarroller)

| Roll | Beskrivning | Huvudsakliga behov |
|------|-------------|--------------------|
| **Boende** | Medlem som bor i en bostadsrätt | Boka tvättstuga, felanmäla, läsa meddelanden, hitta stadgar |
| **Styrelse** | Förtroendevalda i föreningen | Hantera ärenden, skicka info till boende, se bokningar, publicera nyheter |
| **Förvaltare** | Extern/intern förvaltare med tekniskt ansvar | Samma behörighet som styrelse, fokus på tekniska ärenden |
| **Admin** | Systemadmin (oftast produktägaren) | Sätta upp nya föreningar, konfigurera regler, support |

---

## 4. Kärnfunktioner (MVP)

### 4.1 Tvättstugebokning
- Digital bokningskalender i realtid
- Se lediga och upptagna tider direkt i appen
- Boka och avboka med ett klick
- Regelverk per förening (max bokningar/vecka, förbokningsfönster, tidslucka-längd)
- "Mina bokningar"-översikt
- Live-uppdateringar via realtidsprenumeration (alla i föreningen ser direkt när en tid bokas)

### 4.2 Ärendehantering (felanmälan)
- Boende skapar ärende med titel, beskrivning, kategori, bilagor (bilder, PDF)
- Styrelse/förvaltare ser alla ärenden, kan tilldela, kommentera och ändra status
- Kommentarstråd per ärende
- Statusflöde: Öppen → Pågår → Åtgärdad → Stängd
- Möjlighet att logga ärenden anonymt (planerat)

### 4.3 Meddelanden & information
- Styrelsen skickar meddelanden till alla boende
- Lästatus per användare (vem har sett meddelandet)
- Infosidor för statiska dokument (stadgar, ordningsregler, årsredovisning)
- Nyhetsflöde med publikationer från styrelsen

### 4.4 Hem/Dashboard
- Sammanställd vy: kommande tvättider, olästa meddelanden, pågående ärenden
- Personlig start-skärm anpassad efter roll

### 4.5 Profil & Konto
- Hantera personuppgifter
- Byta lösenord
- Logga ut
- Knyta profil till lägenhet/port

### 4.6 AI-assistent (FAQ)
- Enkel nyckelordsbaserad assistent som svarar på frågor om föreningen ("Får jag ha katt?", "Hur bokar jag tvättstuga?")
- Kommer att uppgraderas till LLM-driven (Claude API) i senare fas

### 4.7 Notiser
- Centrerad notis-vy (push-notiser planeras som nästa steg)

---

## 5. Tekniska egenskaper

### Tech Stack
- **Frontend:** React Native + Expo (TypeScript) — en kodbas för iOS + Android
- **Backend:** Supabase (PostgreSQL + Auth + Realtime + Storage)
- **State management:** Zustand
- **Navigation:** React Navigation

### Säkerhet & dataisolering
- **Multi-tenant-arkitektur:** alla tabeller är isolerade per `association_id` (förening)
- **Row-Level Security (RLS)** i PostgreSQL säkerställer på databasnivå att en boende i BRF A aldrig kan läsa data från BRF B — även om appen skulle ha en bugg
- **Rollbaserad behörighet** (resident/board/manager/admin)
- **GDPR-medvetet** — dataexport och radering inbyggt i designen
- **Autentisering** via Supabase Auth (e-post + lösenord, OAuth planerat)

### Realtid
- Live-uppdatering av bokningar, ärenden och meddelanden via WebSocket-prenumerationer

### Skalbarhet
- Arkitekturen är dimensionerad för 10 000+ föreningar (≈ 50 000 användare, miljontals bokningar/år)
- Infrastrukturkostnad uppskattad till 2–5 kr per aktiv förening per månad

---

## 6. Unika säljargument (USP)

1. **Byggd specifikt för svenska BRF:er** — inte en generisk "property management"-app utan svenska lagar, roller och språk inbyggt.
2. **Full mobil-first** — ingen krånglig webbportal, allt görs i appen.
3. **Realtidsuppdateringar** — bokningar och meddelanden syns direkt utan manuell uppdatering.
4. **Databas-nivå säkerhet** — RLS gör det omöjligt för en förening att av misstag se en annan förenings data.
5. **Skalbart utan extra utvecklingskostnad** — en ny BRF läggs till som en rad i databasen, inte en ny installation.
6. **Modern tech stack** — snabb iteration och låg driftkostnad.
7. **AI-beredskap** — grund lagd för smart assistent som besvarar medlemsfrågor.

---

## 7. Affärsmodell (planerad)

- **SaaS-abonnemang per förening** — månads- eller årsavgift beroende på föreningsstorlek
- **Freemium möjligt** — små föreningar (<10 lägenheter) gratis, större betalar
- **Tilläggstjänster** (framtida): integration med ekonomisystem, porttelefon, IoT-lås, elmätare

Prisnivåer och konkurrentjämförelse ingår i efterfrågad marknadsanalys.

---

## 8. Utvecklingsfaser

| Fas | Innehåll | Status |
|-----|----------|--------|
| Fas 1 | Konceptvalidering + UI-prototyp | ✅ Klar |
| Fas 2 | Backend (Supabase) + auth + RLS | ✅ Klar |
| Fas 3 | Kärnfunktioner (bokning, ärenden, meddelanden) | ✅ Klar |
| **Fas 4** | **Testing & validering med testanvändare** | **🟡 Pågår** |
| Fas 5 | Polish, App Store-lansering, första pilotförening | ⏳ Kommande |
| Fas 6 | SaaS-dashboard, Stripe-betalningar, onboarding | ⏳ Framtid |
| Fas 7 | AI-assistent (Claude API), IoT-integrationer, analytics | ⏳ Framtid |

---

## 9. Övergripande målbild

- **Kort sikt (0–6 månader):** Lansera med 1–3 pilotföreningar, validera flödet.
- **Medellång sikt (6–18 månader):** 50–200 betalande föreningar, uppnå produkt-marknadsmatchning.
- **Lång sikt (2–5 år):** Etablerad som standardapp för svenska BRF:er, expansion till HSB- och Riksbyggen-marknaden via partnerskap.

---

## 10. Frågor för marknadsanalysen

När denna dokumentation vidarebefordras till Opus 4.6 för marknadsanalys, önskas särskilt svar på:

1. **Direkta konkurrenter:** Vilka liknande appar finns redan på svenska marknaden (t.ex. Boappa, Nabo, Min förening, HSB-app, Riksbyggen Kund)?
2. **Funktionsjämförelse:** Hur skiljer sig deras feature-set från BRF Smart? Vad saknas/finns extra?
3. **Prismodeller:** Vilka prisnivåer tar konkurrenterna ut per förening/månad?
4. **Marknadspenetration:** Hur många av Sveriges ~30 000 BRF:er använder redan en digital lösning?
5. **Integrationer:** Vilka ekonomisystem (t.ex. Fortnox, SBC, HSB, Simpleko) integrerar konkurrenterna med?
6. **Svagheter hos konkurrenterna:** Vanliga klagomål i recensioner (App Store, Google Play, Trustpilot)?
7. **Differentiering:** Var har BRF Smart störst möjlighet att vinna kunder — pris, UX, AI, säkerhet, eller nisch?
8. **Go-to-market:** Vilka kanaler når BRF-styrelser bäst (mässor, Facebook-grupper, HSB-samarbeten, direktförsäljning)?
9. **Regulatorisk kontext:** Finns det GDPR-, bokförings- eller bostadsrättslagens krav som påverkar konkurrensbilden?
10. **Hot och möjligheter:** Finns det risk att HSB/Riksbyggen/SBC själva lanserar egen motsvarighet som utkonkurrerar fristående aktörer?

---

*Dokument genererat som underlag för marknadsanalys — 2026-04-18.*
