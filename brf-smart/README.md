# BRF Smart (Expo MVP)

Mobilanpassad MVP/demo för svenska bostadsrättsföreningar med fokus på boendevyn.

## Start

```bash
npm install
npm start
```

Kor i emulator eller Expo Go:

- `npm run android`
- `npm run ios`
- `npm run web`

## Arkitektur

```text
src/
  components/      # ateranvandbara UI-komponenter
  screens/         # skarmar per modul
  navigation/      # tab + stack navigation
  store/           # Zustand state
  services/        # fake API + domänlogik
  mocks/           # trovardig demo-data
  types/           # TypeScript modeller/interfaces
  constants/       # tema, regler, labels
  utils/           # datum, slot-logik, id
  hooks/           # selectors och presentationslogik
```

## MVP-moduler

- Hem
- Tvättstuga (regler + bokning + avbokning + status)
- Ärenden (AI-first + eskalering)
- Meddelanden (envags)
- Profil

## Demo-roller

- Boende
- Styrelse (simulerad profil)
- Förvaltare (förberedd i routing och typer)
- Admin (förberedd i typer)

## Notering

Data är mockad och lever i lokal state. Kodstrukturen är byggd för framtida backend, auth och multi-tenant SaaS.
