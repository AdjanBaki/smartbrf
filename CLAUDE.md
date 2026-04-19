# BRF Smart — Projektkontext för Claude

## Vad är BRF Smart?
En mobilapp för svenska bostadsrättsföreningar (BRF). Boende och styrelse kan kommunicera, boka tvättstuga, hantera ärenden och läsa föreningsinformation.

## Tech Stack
- **Frontend:** React Native + Expo (TypeScript)
- **Backend:** Supabase (PostgreSQL + Auth + Realtime + RLS)
- **State:** Zustand
- **Navigation:** React Navigation

## Projektstruktur
```
BRF APP/
├── brf-smart/               # Expo-appen
│   └── src/
│       ├── screens/         # UI-skärmar
│       │   ├── auth/        # LoginScreen
│       │   ├── cases/       # Ärenden (CasesScreen, CaseDetailScreen, NewCaseScreen)
│       │   ├── laundry/     # Tvättstuga (LaundryScreen, MyBookingsScreen, LaundryRulesScreen)
│       │   ├── messages/    # Meddelanden (MessagesScreen, MessageDetailScreen, NewMessageScreen)
│       │   ├── home/        # Hem (HomeScreen)
│       │   └── profile/     # Profil (ProfileScreen)
│       ├── services/        # Supabase-tjänster
│       │   ├── supabase.ts          # Supabase-klient
│       │   ├── authService.ts       # Auth
│       │   ├── profileService.ts    # Användarprofil
│       │   ├── messageService.ts    # Meddelanden
│       │   ├── caseService.ts       # Ärenden/tickets
│       │   ├── laundryService.ts    # Tvättbokning
│       │   └── aiAssistantService.ts # Nyckelordsbaserat AI-svar för FAQ
│       ├── store/
│       │   └── useAppStore.ts       # Zustand global state
│       ├── navigation/
│       │   ├── AppNavigator.tsx
│       │   └── MainTabsNavigator.tsx
│       └── types/                   # TypeScript-typer
├── database.sql             # Komplett databasschema + RLS-policies
├── create-test-users.sql    # SQL för att skapa testanvändare
└── CLAUDE.md                # Den här filen
```

## Databasschema (Supabase)
Huvudtabeller: `associations`, `units`, `users`, `tickets`, `bookings`, `messages`, `message_reads`, `info_pages`, `booking_rules`

- Alla tabeller har `association_id` för multi-tenant isolering
- RLS-policies säkerställer att användare bara ser data från sin egen förening

## Roller
| Roll | Kan göra |
|------|---------|
| `boende` | Boka tvätt, skapa ärenden, läsa meddelanden |
| `styrelse` | Allt boende kan + skicka meddelanden, se alla ärenden, ändra ärendestatus |
| `forvaltare` | Samma som styrelse |
| `admin` | Fulla rättigheter |

## Testanvändare
| E-post | Lösenord | Förening | Roll |
|--------|----------|---------|------|
| fredrik@brf.se | fredrik1 | BRF Solglimten | boende |
| jesper@brf.se | (okänt) | BRF Solglimten | boende |
| anna.norr@brf.se | anna1234 | BRF Norrglimten | styrelse |
| erik.norr@brf.se | erik1234 | BRF Norrglimten | boende |
| lisa.norr@brf.se | lisa1234 | BRF Norrglimten | boende |
| bjorn.soder@brf.se | bjorn1234 | BRF Söderglimten | boende |
| carla.vaster@brf.se | carla1234 | BRF Västerglimten | boende |

## Viktiga designbeslut
- `cancelBooking` gör DELETE (inte status-update) så att tider kan ombokas direkt
- `profileService.getActiveProfile()` använder separata queries (inte joins) pga RLS-komplexitet
- LaundryScreen prenumererar på Supabase Realtime för live-uppdateringar
- AI-assistent (FAQ) är nyckelordsbaserad (Alternativ A) — plan att uppgradera till Claude API (Alternativ B)

## Kända RLS-policies att känna till
- `"read own user row by auth_id"` — krävs för att bootstrapa session vid login
- `"read bookings"` — alla i föreningen ser alla bokningar (för att visa "Upptagen")
- `"delete own booking"` — boende kan ta bort sina egna bokningar

## Fas
Projektet befinner sig i **Fas 4 — Testing & Validering**.
Nästa fas är **Fas 5 — Polish & Lansering**.
