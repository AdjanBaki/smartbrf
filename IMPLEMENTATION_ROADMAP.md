# BRF Smart – Implementation Roadmap

## Current State (MVP)
- ✅ Expo/React Native frontend
- ✅ 5 UI screens (Home, Tvättstuga, Ärenden, Meddelanden, Profil)
- ✅ Mock data (hardcoded or state-based)
- ❌ No backend
- ❌ No real data persistence
- ❌ No authentication
- ❌ No multi-tenant isolation

---

## Phase 1: Foundation (Week 1-2) – Migrate to TypeScript Types

### Goal
Replace all mock data with strongly-typed data structures. This makes Steg 2 migration trivial (just swap mock → Supabase).

### Tasks

#### 1.1 Audit Current Data Structures
- [ ] List all mock data in your React components
- [ ] Note which screens use which data types
- [ ] Identify data dependencies (e.g., Ticket needs User info)

**Example:** Your mock tickets might look like:
```typescript
const mockTickets = [
  { id: 1, title: "Vatten läcker", ... }
]
```

Needs to become:
```typescript
const mockTickets: Ticket[] = [
  { id: 'uuid', title: "Vatten läcker", ... }
]
```

#### 1.2 Update All Components to Use types.ts
- [ ] Replace inline interface definitions with imports from `types.ts`
- [ ] Fix any type mismatches
- [ ] Ensure all arrays are properly typed

**Before:**
```typescript
const [tickets, setTickets] = useState<any[]>([]);
```

**After:**
```typescript
const [tickets, setTickets] = useState<Ticket[]>([]);
```

#### 1.3 Create Mock Data Seed
- [ ] Create `src/mockData.ts` with properly-typed mock data
- [ ] Use `MockDataSeed` interface from types.ts
- [ ] Ensure all references (associations, units, users) are linked correctly

**File:** `src/mockData.ts`
```typescript
export const mockDataSeed: MockDataSeed = {
  associations: [
    {
      id: 'assoc-1',
      name: 'Villa Grönblomman',
      // ... all required fields
    }
  ],
  units: [
    {
      id: 'unit-1',
      association_id: 'assoc-1', // ← Link!
      // ...
    }
  ],
  // ... etc
};
```

#### 1.4 Create Custom Hooks (Client-side only)
- [ ] Create `useAuth()` hook (returns mock auth context)
- [ ] Create `useTickets()` hook (returns mock tickets)
- [ ] Create `useBookings()` hook (returns mock bookings)
- [ ] Create `useDashboard()` hook (aggregates mock data)
- [ ] Create `useMessages()` hook (returns mock messages)

**File:** `src/hooks/useTickets.ts`
```typescript
export const useTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>(mockDataSeed.tickets);
  return { tickets, loading: false, error: null };
};
```

#### 1.5 Refactor Screens to Use Hooks
- [ ] Update each screen to call hooks instead of local state
- [ ] Remove mock data from component files
- [ ] Test that nothing breaks visually

**Before:**
```typescript
const HomeScreen = () => {
  const [tickets, setTickets] = useState([...]);
```

**After:**
```typescript
const HomeScreen = () => {
  const { tickets } = useTickets();
```

### Success Criteria
- [ ] All TypeScript compilation errors resolved
- [ ] Mock data properly typed across app
- [ ] All screens still render identically
- [ ] No runtime errors
- [ ] Code review passed

---

## Phase 2: Backend Setup (Week 2-3) – Create Supabase Infrastructure

### Goal
Set up Supabase project with full schema, RLS policies, and authentication.

### Tasks

#### 2.1 Create Supabase Project
- [ ] Sign up at supabase.com
- [ ] Create new project "brf-smart"
- [ ] Copy Project URL and Anon Key
- [ ] Save credentials in `.env.local`:
  ```
  EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
  EXPO_PUBLIC_SUPABASE_ANON_KEY=xxx
  ```

#### 2.2 Run Database Schema
- [ ] Copy `database.sql` into Supabase SQL Editor
- [ ] Execute it
- [ ] Verify all 17 tables created:
  - associations, units, users
  - tickets, ticket_comments, ticket_attachments, ai_responses_log
  - bookings, booking_slots, booking_rules, booking_violations_log
  - messages, message_reads
  - notifications, push_tokens
  - activity_log

#### 2.3 Configure Authentication
- [ ] Go to **Authentication → Providers** in Supabase
- [ ] Enable "Email" provider
- [ ] Set up email templates (optional for MVP)
- [ ] Test signup/login flow

#### 2.4 Run RLS Policies
- [ ] Copy `supabase-rls-policies.sql` into SQL Editor
- [ ] Execute it
- [ ] Go to **Database → Policies** and verify policies exist

#### 2.5 Setup Storage Bucket
- [ ] Go to **Storage** in Supabase
- [ ] Create bucket "ticket-attachments"
- [ ] Set it to **Public**
- [ ] Add upload policy (from SUPABASE_INTEGRATION_GUIDE.md)

#### 2.6 Enable Real-time
- [ ] Go to **Realtime** in Supabase
- [ ] Ensure tables have real-time enabled:
  - [ ] tickets
  - [ ] bookings
  - [ ] messages
  - [ ] notifications

### Success Criteria
- [ ] Supabase project created and accessible
- [ ] All tables created with correct schema
- [ ] Authentication enabled
- [ ] RLS policies active (check **Policies** tab)
- [ ] Storage bucket created and public
- [ ] Real-time enabled on key tables

---

## Phase 3: Supabase Integration (Week 3-4) – Connect Frontend to Backend

### Goal
Replace mock hooks with real Supabase data fetching.

### Tasks

#### 3.1 Install Supabase SDK
- [ ] `npm install @supabase/supabase-js`
- [ ] `npm install @react-native-async-storage/async-storage`

#### 3.2 Create Supabase Client
- [ ] Create `src/services/supabaseClient.ts` (from guide)
- [ ] Test connection in a simple screen

**Test code:**
```typescript
const { data } = await supabase
  .from('associations')
  .select('*');
console.log('Connected!', data);
```

#### 3.3 Create Auth Context
- [ ] Implement `AuthContext` and `AuthProvider` (from guide)
- [ ] Wrap entire app in `AuthProvider`
- [ ] Test that `useAuth()` works

#### 3.4 Migrate Hooks to Real Data
Update each hook to fetch from Supabase instead of mock data:

**3.4.1 useTickets()**
- [ ] Fetch from `tickets` table
- [ ] Join `users` for created_by_user
- [ ] Subscribe to real-time changes
- [ ] Handle errors gracefully

**3.4.2 useBookings()**
- [ ] Fetch from `bookings` table
- [ ] Validate against `booking_rules`
- [ ] Implement createBooking()
- [ ] Implement cancelBooking()

**3.4.3 useCreateTicket()**
- [ ] Create ticket in `tickets` table
- [ ] Upload attachments to storage
- [ ] Log to `ai_responses_log` (placeholder for AI)
- [ ] Handle errors

**3.4.4 useMessages()**
- [ ] Fetch from `messages` table
- [ ] Track read status via `message_reads`
- [ ] Real-time subscription for new messages

**3.4.5 useDashboard()**
- [ ] Aggregate data from all tables
- [ ] Show next booking, open tickets, recent messages

#### 3.5 Implement Authentication UI
- [ ] Create **Login** screen
  - [ ] Email + password fields
  - [ ] Sign in button
  - [ ] Sign up button
  - [ ] Error handling
  
- [ ] Create **Signup** screen
  - [ ] Email + password + confirm password
  - [ ] Full name field
  - [ ] Terms & conditions checkbox
  - [ ] Error handling

- [ ] Create **Forgot Password** screen
  - [ ] Email input
  - [ ] Send reset email button

#### 3.6 Setup Navigation
- [ ] If not logged in → Show Login screen
- [ ] If logged in → Show app screens
- [ ] Add logout button to profile screen

### Success Criteria
- [ ] Supabase client successfully connects
- [ ] Auth signup/login works
- [ ] Real data fetches from database
- [ ] Real-time subscriptions work (create ticket → appears instantly)
- [ ] Attachment upload works
- [ ] All hooks migrated to real data
- [ ] No console errors

---

## Phase 4: Testing & Validation (Week 4)

### Goal
Ensure multi-tenant isolation works, data integrity is maintained, and edge cases are handled.

### Tasks

#### 4.1 Multi-Tenant Isolation Testing
Create two test BRFs:

**Test BRF 1:** "Villa Grönblomman"
- [ ] Create association
- [ ] Create units: 1302, 1303, 1304
- [ ] Create users:
  - resident1@grön.se (unit 1302)
  - resident2@grön.se (unit 1303)
  - board@grön.se (board role)
- [ ] Create test tickets from residents

**Test BRF 2:** "Stenugnshuset"
- [ ] Create association
- [ ] Create units: 101, 102, 103
- [ ] Create users:
  - resident1@stenugnshuset.se (unit 101)
  - board@stenugnshuset.se (board role)

**Test Scenarios:**
- [ ] resident1@grön.se logs in → sees only BRF 1 data
- [ ] resident1@stenugnshuset.se logs in → sees only BRF 2 data
- [ ] Write SQL query attempting to access another BRF's data → RLS blocks it
- [ ] Direct database query shows RLS is enforced

#### 4.2 Booking Rules Validation
- [ ] Set booking rules: max 2/week, max 1/day, 7-day window
- [ ] Attempt to book 3 times in a week → Error message appears
- [ ] Attempt to book 2 times same day → Error message appears
- [ ] Attempt to book 8 days in advance → Error message appears
- [ ] Successful bookings respect the rules

#### 4.3 Ticket Workflow
- [ ] Resident creates ticket with attachment
- [ ] Attachment uploads to storage successfully
- [ ] Board sees ticket in real-time
- [ ] Board assigns ticket to manager
- [ ] Manager updates status to "in_progress"
- [ ] Resident receives notification (or notification appears in-app)
- [ ] Board closes ticket
- [ ] Ticket disappears from "open" view

#### 4.4 Message Broadcasting
- [ ] Board sends announcement message
- [ ] All residents see message instantly (real-time)
- [ ] Residents can mark message as read
- [ ] Board sees read count

#### 4.5 Anonymous Tickets
- [ ] Resident creates anonymous ticket
- [ ] Board can see ticket but not unit info
- [ ] Resident cannot follow up (because anonymous)

#### 4.6 Error Handling
- [ ] Network error → Graceful fallback shown
- [ ] RLS policy violation → Error logged, user not blocked
- [ ] File upload too large → Error message shown
- [ ] Booking rule violation → Clear error message

### Success Criteria
- [ ] Both test BRFs are fully isolated
- [ ] No data leakage between BRFs
- [ ] Booking rules enforced
- [ ] Real-time features work smoothly
- [ ] All error cases handled gracefully
- [ ] Activity log shows all actions

---

## Phase 5: Polish & Launch Steg 2 (Week 4-5)

### Goal
Prepare for pilot deployment with 1-2 real BRFs.

### Tasks

#### 5.1 Performance Optimization
- [ ] Pagination on tickets list (load 20 at a time)
- [ ] Lazy load ticket comments
- [ ] Cache booking rules (rarely changes)
- [ ] Profile images optimized

#### 5.2 User Experience
- [ ] Loading spinners on all async operations
- [ ] Empty states (no tickets, no bookings, etc.)
- [ ] Pull-to-refresh on main screens
- [ ] Undo for canceled bookings (toast notification)

#### 5.3 Accessibility
- [ ] All buttons have clear labels
- [ ] Color contrast meets WCAG AA
- [ ] Screen reader compatible (iOS VoiceOver, Android TalkBack)

#### 5.4 Push Notifications (MVP version)
- [ ] Store push token when user logs in
- [ ] Send simple in-app notifications for now
- [ ] Plan for Expo Push Notifications in production

#### 5.5 Documentation
- [ ] Update README with setup instructions
- [ ] Document data schema (already done in database.sql)
- [ ] Create admin guide for BRF setup
- [ ] Create user guide for residents

#### 5.6 Deployment
- [ ] Set up EAS Build for iOS/Android builds
- [ ] Create TestFlight build for iOS
- [ ] Create internal testing track for Android
- [ ] Prepare beta testing instructions

#### 5.7 Monitoring
- [ ] Set up Sentry for crash reporting
- [ ] Create Supabase monitoring dashboard
- [ ] Log all errors to database

### Success Criteria
- [ ] App passes all functionality tests
- [ ] No major performance issues
- [ ] Accessibility baseline met
- [ ] Documentation complete
- [ ] Ready for 1-2 beta customers

---

## Phase 6: Feedback & Iteration (Week 5-6)

### Goal
Deploy with real BRF, gather feedback, iterate.

### Tasks

#### 6.1 Pilot Deployment
- [ ] Contact 2-3 local BRFs
- [ ] Sign data processing agreement (GDPR)
- [ ] Deploy app to TestFlight/Play Store (closed beta)
- [ ] Provide admin setup guide

#### 6.2 Usage Monitoring
- [ ] Track daily active users
- [ ] Track feature usage (which screens are used most)
- [ ] Monitor crash rates
- [ ] Collect user feedback via in-app survey

#### 6.3 Iteration
Based on feedback:
- [ ] Fix any bugs reported
- [ ] Improve UX on low-usage features
- [ ] Add missing fields to data model if needed
- [ ] Optimize slow queries

#### 6.4 Compliance & Security
- [ ] Run security audit (or hire external)
- [ ] Ensure GDPR compliance
- [ ] Backup strategy validated
- [ ] Data retention policies set

### Success Criteria
- [ ] 1-2 BRFs actively using app
- [ ] No critical bugs
- [ ] User satisfaction > 4/5
- [ ] Usage patterns understood

---

## Phase 7: Next Steps (Steg 3 – Product)

Once Steg 2 is stable:

### 7.1 SaaS Infrastructure
- [ ] Stripe subscription setup
- [ ] Org management UI (add/remove units)
- [ ] Role management UI (create board accounts)
- [ ] Billing dashboard

### 7.2 Admin Dashboard
- [ ] Stats: active units, open tickets, etc.
- [ ] Message broadcast UI
- [ ] Booking slot configuration
- [ ] User management

### 7.3 Advanced Features
- [ ] Real AI integration (Claude API) for ticket categorization
- [ ] Email notifications
- [ ] SMS reminders for bookings
- [ ] IoT integrations (smart locks, thermostats)

### 7.4 Marketing & Sales
- [ ] Website + landing page
- [ ] Customer onboarding flow
- [ ] Demo video
- [ ] Sales outreach to BRFs

---

## Timeline Summary

| Phase | Duration | Key Deliverable |
|-------|----------|-----------------|
| 1: TypeScript | 1-2 weeks | Typed mock data |
| 2: Supabase Setup | 1-2 weeks | Backend infrastructure |
| 3: Integration | 1-2 weeks | Real Supabase data |
| 4: Testing | 1 week | Multi-tenant isolation verified |
| 5: Polish | 1 week | Deployment-ready |
| 6: Pilot | 2-3 weeks | 1-2 real customers |
| **Total to Steg 2** | **6-8 weeks** | **Production-ready for 1-2 BRFs** |

---

## Blockers & Risks

### Technical Risks
- **RLS complexity:** If RLS policies are wrong, data could leak. Mitigate: Extensive testing with multiple roles.
- **Real-time scalability:** WebSocket connections expensive at scale. Mitigate: Supabase handles 10k concurrent, we won't hit that in MVP.
- **File storage cost:** Large attachments expensive. Mitigate: Limit file size to 10MB.

### Business Risks
- **User adoption:** BRFs might not see value. Mitigate: Focus on pain point (fragmented communication).
- **Competition:** Other BRF apps exist. Mitigate: Differentiate on ease of use + local support.
- **Retention:** Switching costs low. Mitigate: Make data import/export easy, good customer support.

---

## Resource Requirements

### Team
- 1 fullstack dev (you)
- 0.5 designer (polish UI, if needed)
- 0.5 product manager (gather feedback)

### Tools (Free/Cheap)
- Supabase (free tier until 10k users) → $25/month
- EAS Build (free tier) → $99/month
- Sentry (free tier) → $29/month
- Total: ~$150/month infrastructure cost

### Time Estimate
- **Full-time:** 6-8 weeks to Steg 2
- **Part-time (20h/week):** 12-16 weeks

---

## Success Metrics (Steg 2)

- [ ] 2 BRFs actively using app
- [ ] 0 critical bugs (severity: data loss, security)
- [ ] <2% crash rate
- [ ] 4+ daily active users per BRF
- [ ] Multi-tenant isolation verified
- [ ] All booking rules working correctly
- [ ] Real-time tickets/messages working

Once these are met → Steg 3 (SaaS product launch)

