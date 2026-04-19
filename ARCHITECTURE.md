# BRF Smart – System Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    React Native App (Expo)                       │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  UI Screens                                              │   │
│  │  - Home (Dashboard)                                      │   │
│  │  - Tvättstuga (Booking)                                 │   │
│  │  - Ärenden (Tickets)                                     │   │
│  │  - Meddelanden (Messages)                                │   │
│  │  - Profil (Profile)                                      │   │
│  └──────────┬──────────────────────────────────────────────┘   │
│             │                                                     │
│  ┌──────────▼──────────────────────────────────────────────┐   │
│  │  Custom Hooks Layer                                      │   │
│  │  - useAuth()          → Auth context + user state        │   │
│  │  - useTickets()       → Fetch & subscribe to tickets    │   │
│  │  - useBookings()      → Booking logic + validation       │   │
│  │  - useDashboard()     → Aggregate data for home screen  │   │
│  │  - useMessages()      → Fetch & manage messages         │   │
│  └──────────┬──────────────────────────────────────────────┘   │
│             │                                                     │
│  ┌──────────▼──────────────────────────────────────────────┐   │
│  │  Supabase Client (Expo SDK)                              │   │
│  │  - Query builder                                         │   │
│  │  - Real-time subscriptions                               │   │
│  │  - File storage (attachments)                            │   │
│  │  - Auth session management                               │   │
│  └──────────┬──────────────────────────────────────────────┘   │
└─────────────┼────────────────────────────────────────────────────┘
              │
              │ HTTPS
              │
┌─────────────▼────────────────────────────────────────────────────┐
│              Supabase Cloud (Backend as a Service)                │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database (with RLS)                          │   │
│  │                                                          │   │
│  │  Tables:                                                │   │
│  │  - associations, units, users (core multi-tenant)      │   │
│  │  - tickets, ticket_comments, ticket_attachments        │   │
│  │  - bookings, booking_slots, booking_rules              │   │
│  │  - messages, message_reads                             │   │
│  │  - notifications, push_tokens                          │   │
│  │  - ai_responses_log, activity_log                      │   │
│  │                                                          │   │
│  │  RLS Policies:                                         │   │
│  │  - association_id filtering                            │   │
│  │  - Role-based access (resident, board, manager)        │   │
│  │  - Unit-specific visibility                            │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Authentication (Supabase Auth)                          │   │
│  │  - Email/password signup                                │   │
│  │  - Session management                                   │   │
│  │  - OAuth integration (future: Google, Facebook)         │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Storage (Supabase Storage)                              │   │
│  │  - ticket-attachments bucket (images, PDFs)             │   │
│  │  - Public URLs for viewing                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Real-time (WebSocket)                                   │   │
│  │  - Live ticket updates                                   │   │
│  │  - Live message broadcasts                              │   │
│  │  - Live booking changes                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Layer Breakdown

### 1. **Presentation Layer (React Native UI)**
- Screens written in React Native with TypeScript
- Uses React Context for global state (auth)
- Each feature area (Tickets, Bookings, etc.) has dedicated screens
- No business logic in screens – all delegated to hooks

**Principle:** Screens are "dumb" – they just render data and call hooks

### 2. **Hooks Layer (Data Management)**
- Custom React hooks encapsulate data fetching & mutations
- Each hook handles one domain (tickets, bookings, messages)
- Hooks manage loading states, errors, and real-time subscriptions
- Hooks do NOT handle authentication – that's in AuthContext

**Pattern:**
```typescript
const { data, loading, error } = useTickets();
const { createTicket, loading: creating } = useCreateTicket();
```

**Key hooks:**
- `useAuth()` – Auth state + sign in/out
- `useTickets()` – Fetch tickets + real-time subs
- `useCreateTicket()` – Create with attachments & AI logging
- `useBookings()` – Fetch + create + cancel bookings
- `useDashboard()` – Aggregate data for home screen
- `useMessages()` – Fetch + mark as read

### 3. **Supabase Client Layer**
- Thin wrapper around Supabase JS SDK
- Handles connection, session persistence, real-time subs
- No business logic – just query building
- Configured with AsyncStorage for session persistence (Expo requirement)

### 4. **Database Layer (PostgreSQL + RLS)**
- 17 tables organized by domain (core, tickets, bookings, messages)
- ALL tables have `association_id` for multi-tenant isolation
- Row-Level Security policies enforce data isolation at database level
- Automatic audit logging via triggers

**Critical:** RLS is NOT optional. Without it, a resident could theoretically query another BRF's data.

---

## Multi-Tenant Architecture

### Isolation Model

Every query from the frontend is automatically scoped to the current user's association via RLS:

```typescript
// What the app does:
const { data } = await supabase
  .from('tickets')
  .select('*'); // No WHERE association_id needed!

// What happens at database (RLS policy):
SELECT * FROM tickets
WHERE association_id = (
  SELECT association_id FROM users
  WHERE auth_id = auth.uid()
);
```

**This means:**
- Boende from BRF A never sees data from BRF B (enforced at DB)
- Boende from BRF A can see all tickets (unless anonymous)
- Board from BRF A can see everything in BRF A
- No app-level filtering needed – security is in the database

### User Roles

```
┌─────────────────────────────────────────────────────┐
│  Role         │ Can See              │ Can Do        │
├─────────────────────────────────────────────────────┤
│ Resident      │ Own unit's tickets   │ Create issue  │
│               │ Own bookings         │ Book laundry  │
│               │ All messages         │ Comment       │
├─────────────────────────────────────────────────────┤
│ Board         │ All tickets          │ Assign issues │
│               │ All bookings         │ Create msgs   │
│               │ All messages         │ Close issues  │
├─────────────────────────────────────────────────────┤
│ Manager       │ Tech tickets only    │ Update techn. │
│               │ All bookings         │ Manage slots  │
├─────────────────────────────────────────────────────┤
│ Admin         │ Everything           │ Everything    │
│               │                      │ (config BRF)  │
└─────────────────────────────────────────────────────┘
```

---

## Data Flow Examples

### Example 1: Resident Creates a Ticket

```
1. User fills form (title, description, category)
   ↓
2. useCreateTicket() hook is called
   ↓
3. Hook inserts row in 'tickets' table
   ↓
4. Database RLS policy checks:
   - Is user_id valid? ✓
   - Does unit_id match user's unit? ✓
   - Insert allowed
   ↓
5. If attachments exist:
   - Upload to supabase/storage/ticket-attachments/
   - Insert rows in 'ticket_attachments'
   ↓
6. Log to 'ai_responses_log' for future AI training
   ↓
7. Real-time subscription notifies board that new ticket exists
   ↓
8. Push notification sent to board (future: via Edge Function)
```

### Example 2: Board Views All Tickets

```
1. Board opens "Ärenden" screen
   ↓
2. useTickets() hook executes:
   SELECT * FROM tickets
   ↓
3. Database RLS policy checks:
   - Is user role 'board'? ✓
   - Is user.association_id = tickets.association_id? ✓
   - SELECT allowed (all rows)
   ↓
4. Hook subscribes to real-time changes
   - Any INSERT → new ticket appears
   - Any UPDATE → ticket status changes instantly
   ↓
5. Comments are fetched via JSON relation:
   SELECT tickets.*, comments:ticket_comments(*)
```

### Example 3: Resident Books Laundry (Validation)

```
1. User selects a slot
   ↓
2. useBookings().createBooking() called
   ↓
3. Hook logic (client-side check):
   - Fetch booking_rules for this association
   - Count existing bookings this week
   - If count >= max_per_week → error
   ↓
4. If validation passes:
   - INSERT into bookings table
   ↓
5. Database RLS policy checks:
   - Is unit_id = user's unit? ✓
   - INSERT allowed
   ↓
6. Database constraint prevents double-booking:
   - UNIQUE(association_id, slot_id, booked_date)
   ↓
7. Real-time: Board sees booking appear in their view
```

---

## MVP vs Future Tech

### MVP (Now) – Frontend Focus
- Expo / React Native
- Mock data in state / hardcoded
- No backend
- No auth
- No multi-tenant isolation
- All data visible in app (for demo)

**Goal:** Prove the concept to BRF customers

### Steg 2 (Pilot) – Introduce Backend
- **Add:** Supabase PostgreSQL
- **Add:** Supabase Auth
- **Add:** RLS policies for isolation
- **Keep:** Expo frontend (no changes needed)

**Goal:** Test with 1-2 real BRFs, ensure isolation works

### Steg 3 (Product) – SaaS-ready
- **Add:** Stripe subscriptions (per BRF)
- **Add:** Admin dashboard
- **Add:** Role management UI
- **Add:** Data export/import for migrations
- **Keep:** Same backend schema

**Goal:** Ready to sell to multiple BRFs

### Steg 4 (Skalning) – Advanced Features
- **Add:** Edge Functions (Supabase) for AI integration
- **Add:** Webhooks for external integrations
- **Add:** IoT device integration (locks, thermostats)
- **Add:** Advanced analytics

**Goal:** Competitive moat, customer lock-in

---

## Key Design Decisions

### 1. Why Supabase Instead of Building Backend?
✓ Multi-tenant isolation built-in (RLS)  
✓ Real-time subscriptions out of the box  
✓ File storage + CDN included  
✓ Auth system included  
✓ 6-month runway vs 3 months if building custom  

❌ PostgreSQL can't do *everything* (but 99% of our use cases fit)

### 2. Why RLS at Database Layer?
✓ Boende cannot bypass via API   
✓ No app-level filtering bugs  
✓ Automatic tenant isolation  
✓ Audit trail (activity_log table)  

❌ More complex to set up, harder to debug

### 3. Why Custom Hooks Over State Management (Redux/Zustand)?
✓ Smaller bundle size (important for React Native)  
✓ Hooks are composable  
✓ Real-time subs easier to manage  
✓ Less boilerplate  

❌ Complex global state harder to manage (but we don't need that yet)

### 4. Why Expo Over Native?
✓ Single codebase = iOS + Android  
✓ 80% of functionality with 20% of effort  
✓ Can eject to native later if needed  
✓ OTA updates without app store review  

❌ Some performance-critical features might need native (future)

---

## Scalability Notes

### Database Growth
- 10,000 BRF units × 5 residents = 50k users
- Each resident creates ~2 tickets/year = 100k tickets/year
- Each resident books ~52 times/year = 2.6M bookings/year

**PostgreSQL can handle this easily.** At 10M+ rows, we'd shard by association_id.

### Real-time Connections
- Supabase handles ~10k concurrent connections per project
- We'd add message queuing (Redis) if we exceed this

### API Rate Limits
- Supabase free tier: 200k requests/month
- Pro tier: $25/month unlimited (with SLA)

**Cost at scale:** ~$2-5 per active BRF per month in infrastructure

---

## Security Checklist

- [ ] RLS policies tested with multiple roles
- [ ] No hardcoded secrets (use env variables)
- [ ] Supabase API key stored securely (not in code)
- [ ] File uploads validated (size, type, virus scan)
- [ ] Rate limiting on sensitive endpoints (future: via Edge Function)
- [ ] Audit log reviewed for suspicious activity
- [ ] GDPR compliance (data export/deletion) built in
- [ ] 2FA optional for board/admin (future)

---

## Deployment Strategy

### MVP (Demo)
- Deploy Expo app to EAS
- Hardcoded mock data
- No backend infrastructure needed

### Steg 2 (Pilot)
- Create Supabase project
- Run migration scripts
- Enable Auth
- Create test BRF + test users
- Deploy app with Supabase credentials

### Steg 3+ (Production)
- Separate Supabase project (dedicated)
- Automated backups
- SSL certs (automatic with Supabase)
- CDN for file storage (automatic with Supabase)
- Monitoring + alerts

---

## Performance Optimization (Future)

1. **Pagination** – Load tickets in pages of 20, not all at once
2. **Caching** – Cache booking rules per BRF (rarely changes)
3. **Lazy Loading** – Load attachments only when user clicks
4. **Index Optimization** – Ensure all WHERE clauses have indexes (already done)
5. **Connection Pooling** – Use PgBouncer at scale (Supabase has this built-in)

---

## Summary

```
BRF Smart Architecture = Expo (UI) + Custom Hooks + Supabase (Backend)

Security: Enforced at database level via RLS (not in app)
Data: Organized by domain, normalized, with audit trails
Scalability: Ready for 10k+ BRF units
Cost: $0 (MVP) → $25-100/month (production)
Time to market: 3 weeks (Steg 2), 8 weeks (full SaaS)
```

This architecture scales from demo → $100k ARR product without major refactoring.

