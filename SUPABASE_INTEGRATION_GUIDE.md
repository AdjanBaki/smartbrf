# BRF Smart – Supabase Integration Guide

## Overview

This guide shows how to integrate the database schema and types with your Expo/React Native app using Supabase.

---

## Step 1: Setup Supabase Project

### 1.1 Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project (name: "brf-smart")
3. Note your **Project URL** and **Anon Key** (found in Settings → API)

### 1.2 Run the Database Schema
1. In Supabase dashboard, go to **SQL Editor**
2. Create a new query and paste the entire contents of `database.sql`
3. Execute it
4. Go back to **Explore** tab – you should see all 17 tables created

### 1.3 Run RLS Policies
1. In Supabase dashboard, go to **SQL Editor**
2. Create a new query and paste the entire contents of `supabase-rls-policies.sql`
3. Execute it
4. Go to **Authentication → Policies** to verify policies are active

---

## Step 2: Setup Supabase Client in React Native

### 2.1 Install Dependencies

```bash
npx expo install @supabase/supabase-js
npx expo install @react-native-async-storage/async-storage
```

### 2.2 Create Supabase Service

File: `src/services/supabaseClient.ts`

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://your-project-id.supabase.co';
const supabaseAnonKey = 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

### 2.3 Create Auth Context

File: `src/context/AuthContext.tsx`

```typescript
import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        // Fetch user data from users table
        const { data } = await supabase
          .from('users')
          .select('*')
          .eq('auth_id', session.user.id)
          .single();
        
        setUser(data);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
  }, []);

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

---

## Step 3: Create Data Hooks (Recommended Pattern)

### 3.1 Hook for Fetching Tickets

File: `src/hooks/useTickets.ts`

```typescript
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Ticket } from '../types';
import { useAuth } from '../context/AuthContext';

export const useTickets = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.association_id) return;

    const fetchTickets = async () => {
      try {
        const { data, error } = await supabase
          .from('tickets')
          .select(`
            *,
            created_by_user:users(id, display_name, email),
            assigned_to_user:users(id, display_name, email),
            comments:ticket_comments(*),
            attachments:ticket_attachments(*)
          `)
          .eq('association_id', user.association_id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setTickets(data || []);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();

    // Subscribe to real-time changes
    const subscription = supabase
      .from('tickets')
      .on('*', (payload) => {
        if (payload.eventType === 'INSERT') {
          setTickets((prev) => [payload.new as Ticket, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setTickets((prev) =>
            prev.map((t) => (t.id === payload.new.id ? payload.new : t))
          );
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [user?.association_id]);

  return { tickets, loading, error };
};
```

### 3.2 Hook for Bookings

File: `src/hooks/useBookings.ts`

```typescript
import { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Booking, CreateBookingRequest } from '../types';
import { useAuth } from '../context/AuthContext';

export const useBookings = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBooking = async (request: CreateBookingRequest) => {
    if (!user?.id || !user?.unit_id || !user?.association_id) {
      throw new Error('User data incomplete');
    }

    setLoading(true);
    setError(null);

    try {
      // Check booking rules BEFORE creating
      const { data: rules } = await supabase
        .from('booking_rules')
        .select('*')
        .eq('association_id', user.association_id)
        .single();

      if (!rules) throw new Error('Booking rules not found');

      // Count existing bookings this week
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
      
      const { count, error: countError } = await supabase
        .from('bookings')
        .select('id', { count: 'exact' })
        .eq('unit_id', user.unit_id)
        .gte('booked_date', startOfWeek.toISOString().split('T')[0])
        .is('cancelled_at', null);

      if (countError) throw countError;

      if ((count || 0) >= rules.max_bookings_per_week) {
        throw new Error(
          `Max ${rules.max_bookings_per_week} bookings per week reached`
        );
      }

      // All good, create booking
      const { data, error } = await supabase
        .from('bookings')
        .insert([
          {
            association_id: user.association_id,
            unit_id: user.unit_id,
            slot_id: request.slot_id,
            booked_by_user_id: user.id,
            booked_date: request.booked_date,
            notes: request.notes,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data as Booking;
    } catch (err) {
      const message = (err as Error).message;
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ cancelled_at: new Date().toISOString() })
        .eq('id', bookingId);

      if (error) throw error;
    } catch (err) {
      setError((err as Error).message);
      throw err;
    }
  };

  return {
    createBooking,
    cancelBooking,
    loading,
    error,
  };
};
```

### 3.3 Hook for Creating Tickets

File: `src/hooks/useCreateTicket.ts`

```typescript
import { useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { Ticket, CreateTicketRequest } from '../types';
import { useAuth } from '../context/AuthContext';

export const useCreateTicket = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTicket = async (request: CreateTicketRequest) => {
    if (!user?.id || !user?.unit_id || !user?.association_id) {
      throw new Error('User data incomplete');
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Create the ticket
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .insert([
          {
            association_id: user.association_id,
            unit_id: user.unit_id,
            created_by_user_id: user.id,
            category: request.category,
            title: request.title,
            description: request.description,
            is_anonymous: request.is_anonymous,
            status: 'open',
            priority: 'normal',
          },
        ])
        .select()
        .single();

      if (ticketError) throw ticketError;

      // 2. Upload attachments if any
      if (request.attachments && request.attachments.length > 0) {
        for (const file of request.attachments) {
          const fileName = `${ticket.id}/${Date.now()}_${file.name}`;
          
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('ticket-attachments')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          // Get public URL
          const { data } = supabase.storage
            .from('ticket-attachments')
            .getPublicUrl(fileName);

          // Insert attachment record
          await supabase.from('ticket_attachments').insert([
            {
              ticket_id: ticket.id,
              file_url: data.publicUrl,
              file_type: file.type,
            },
          ]);
        }
      }

      // 3. Call AI categorization (later - for now just log)
      await supabase.from('ai_responses_log').insert([
        {
          ticket_id: ticket.id,
          association_id: user.association_id,
          user_input: `${request.title}\n${request.description}`,
          ai_response: 'AI categorization pending',
          ai_model: 'claude-3-sonnet', // Placeholder
          was_helpful: null,
        },
      ]);

      return ticket as Ticket;
    } catch (err) {
      const message = (err as Error).message;
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createTicket,
    loading,
    error,
  };
};
```

---

## Step 4: Dashboard Data Hook

File: `src/hooks/useDashboard.ts`

```typescript
import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { DashboardData } from '../types';
import { useAuth } from '../context/AuthContext';

export const useDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id || !user?.association_id) return;

    const fetchData = async () => {
      try {
        // Fetch next booking
        const { data: nextBooking } = await supabase
          .from('bookings')
          .select('*')
          .eq('unit_id', user.unit_id)
          .is('cancelled_at', null)
          .gte('booked_date', new Date().toISOString().split('T')[0])
          .order('booked_date', { ascending: true })
          .limit(1)
          .single();

        // Fetch open tickets count
        const { count: openTickets } = await supabase
          .from('tickets')
          .select('id', { count: 'exact' })
          .eq('association_id', user.association_id)
          .eq('status', 'open');

        // Fetch recent messages
        const { data: messages } = await supabase
          .from('messages')
          .select('*')
          .eq('association_id', user.association_id)
          .order('published_at', { ascending: false })
          .limit(3);

        // Fetch pending notifications
        const { count: notificationsCount } = await supabase
          .from('notifications')
          .select('id', { count: 'exact' })
          .eq('user_id', user.id)
          .eq('is_read', false);

        // Fetch user's tickets
        const { data: myTickets } = await supabase
          .from('tickets')
          .select('*')
          .eq('created_by_user_id', user.id)
          .eq('status', 'open');

        setData({
          next_booking: nextBooking || undefined,
          open_tickets_count: openTickets || 0,
          recent_messages: messages || [],
          pending_notifications_count: notificationsCount || 0,
          my_tickets: myTickets || [],
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.id, user?.association_id, user?.unit_id]);

  return { data, loading };
};
```

---

## Step 5: Storage Setup for Attachments

### 5.1 Create Storage Bucket in Supabase
1. Go to **Storage** in Supabase dashboard
2. Create a new bucket named `ticket-attachments`
3. Set it to **Public**
4. Add this policy to allow authenticated users to upload:

```sql
CREATE POLICY "Users can upload ticket attachments"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'ticket-attachments' AND
  auth.role() = 'authenticated'
);
```

---

## Step 6: Seeding Mock Data for MVP

File: `src/scripts/seedMockData.ts`

```typescript
import { supabase } from '../services/supabaseClient';
import { MockDataSeed } from '../types';

const mockData: MockDataSeed = {
  associations: [
    {
      id: 'assoc-1',
      name: 'Villa Grönblomman',
      organization_number: '123456-7890',
      address: 'Trädgårdsvägen 123',
      postal_code: '12345',
      city: 'Stockholm',
      contact_email: 'styrelse@grönblomman.se',
      phone: '08-123456',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  units: [
    {
      id: 'unit-1',
      association_id: 'assoc-1',
      unit_number: '1302',
      floor: 3,
      residents_count: 2,
      area_sqm: 75,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  // ... Add more mock data
};

export const seedDatabase = async () => {
  try {
    // Insert associations
    await supabase.from('associations').insert(mockData.associations);
    // Insert units
    await supabase.from('units').insert(mockData.units);
    // ... etc
    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Seeding failed:', error);
  }
};
```

---

## Step 7: From Mock Data to Real Data (MVP → Steg 2)

### Changes Needed When Migrating:

1. **Remove mock data from React Native app**
   - Delete hardcoded arrays
   - Use real Supabase queries instead

2. **Enable Authentication**
   - Set up Supabase Auth signup/login
   - Link auth to users table via `auth_id`

3. **Test RLS Policies**
   - Verify that boende A cannot see boende B's data
   - Verify that board can see all tickets

4. **Enable Real-time Subscriptions**
   - Already included in hooks above
   - Test that new tickets/messages appear in real-time

5. **Setup Push Notifications**
   ```typescript
   import * as Notifications from 'expo-notifications';
   
   const handlePushTokenRegistration = async (token: string) => {
     const { user } = useAuth();
     await supabase.from('push_tokens').insert([
       {
         user_id: user.id,
         token,
         platform: Platform.OS,
       },
     ]);
   };
   ```

---

## Step 8: Monitoring & Debugging

### View RLS Errors
```typescript
const { data, error } = await supabase
  .from('tickets')
  .select('*');

if (error?.code === 'PGRST301') {
  console.error('RLS policy blocked this query:', error.message);
}
```

### Check Database Activity
In Supabase dashboard → **Logs** → **API** to see all queries and RLS denials

### Test AI Logging
```typescript
// Query AI responses log
const { data } = await supabase
  .from('ai_responses_log')
  .select('*')
  .eq('ticket_id', ticketId);
```

---

## Architecture Summary

```
React Native (Expo)
    ↓
TypeScript Types (types.ts)
    ↓
Custom Hooks (useTickets, useBookings, etc.)
    ↓
Supabase Client
    ↓
PostgreSQL Database with RLS
```

**Key principle:** Filters happen in the database (via RLS), not in the app. This ensures security.

---

## Next Steps
1. Set up Supabase project (this week)
2. Test auth flow with dummy users
3. Test RLS by creating users with different roles
4. Integrate hooks into UI screens
5. Setup CI/CD to auto-deploy schema changes

