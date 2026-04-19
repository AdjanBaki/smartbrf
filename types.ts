// ============================================================================
// BRF Smart - TypeScript Types & Interfaces
// Mirrors the database schema, plus derived types for the app
// ============================================================================

// ============================================================================
// CORE TYPES
// ============================================================================

export type UserRole = 'resident' | 'board' | 'manager' | 'admin';
export type TicketCategory = 'question' | 'maintenance' | 'disturbance' | 'renovation';
export type TicketStatus = 'open' | 'in_progress' | 'closed';
export type MessageType = 'info' | 'maintenance_alert' | 'reminder' | 'urgent';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';
export type NotificationType = 'ticket_response' | 'booking_reminder' | 'message' | 'maintenance_alert';

// ============================================================================
// CORE DOMAIN MODELS
// ============================================================================

export interface Association {
  id: string;
  name: string;
  organization_number?: string;
  address?: string;
  postal_code?: string;
  city?: string;
  contact_email?: string;
  phone?: string;
  created_at: string; // ISO 8601
  updated_at: string;
}

export interface Unit {
  id: string;
  association_id: string;
  unit_number: string; // "1302"
  floor?: number;
  residents_count?: number;
  area_sqm?: number;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  association_id: string;
  unit_id?: string;
  email: string;
  phone?: string;
  display_name?: string;
  role: UserRole;
  auth_id?: string; // Supabase auth.users.id
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// TICKET / ISSUE TYPES
// ============================================================================

export interface Ticket {
  id: string;
  association_id: string;
  unit_id: string;
  created_by_user_id?: string;
  category: TicketCategory;
  status: TicketStatus;
  title: string;
  description?: string;
  is_anonymous: boolean;
  ai_suggested_category?: TicketCategory;
  ai_confidence?: number; // 0.00 to 1.00
  assigned_to_role?: 'board' | 'manager';
  assigned_to_user_id?: string;
  priority: Priority;
  created_at: string;
  updated_at: string;
  closed_at?: string;
  // Derived/joined fields (added by app, not in DB)
  created_by_user?: User;
  assigned_to_user?: User;
  comments?: TicketComment[];
  attachments?: TicketAttachment[];
}

export interface TicketAttachment {
  id: string;
  ticket_id: string;
  file_url: string;
  file_type?: string;
  uploaded_at: string;
}

export interface TicketComment {
  id: string;
  ticket_id: string;
  user_id?: string;
  message: string;
  is_system_comment: boolean;
  ai_prompt_id?: string;
  created_at: string;
  // Derived field
  user?: User;
}

export interface AIResponseLog {
  id: string;
  ticket_id: string;
  association_id: string;
  user_input: string;
  ai_response: string;
  ai_model?: string;
  suggested_category?: TicketCategory;
  suggested_priority?: Priority;
  confidence?: number;
  was_helpful?: boolean;
  created_at: string;
}

// ============================================================================
// BOOKING / LAUNDRY TYPES
// ============================================================================

export interface BookingRule {
  id: string;
  association_id: string;
  max_bookings_per_week: number;
  max_bookings_per_day: number;
  booking_window_days: number;
  slot_duration_minutes: number;
  slots_per_day: number;
  created_at: string;
  updated_at: string;
}

export interface BookingSlot {
  id: string;
  association_id: string;
  day_of_week: number; // 0 = Monday, 6 = Sunday
  start_time: string; // "18:00"
  end_time: string; // "20:00"
  capacity: number;
  is_available: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  association_id: string;
  unit_id: string;
  slot_id: string;
  booked_by_user_id: string;
  booked_date: string; // YYYY-MM-DD
  notes?: string;
  created_at: string;
  cancelled_at?: string;
  // Derived fields
  slot?: BookingSlot;
  booked_by_user?: User;
  unit?: Unit;
}

export interface BookingViolationLog {
  id: string;
  association_id: string;
  unit_id: string;
  violation_type: 'max_per_week' | 'max_per_day' | 'outside_window' | 'slot_full';
  attempted_at: string;
}

// ============================================================================
// MESSAGE / BROADCAST TYPES
// ============================================================================

export interface Message {
  id: string;
  association_id: string;
  message_type: MessageType;
  title: string;
  content: string;
  created_by_user_id: string;
  priority: Priority;
  published_at: string;
  expires_at?: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  // Derived fields
  created_by_user?: User;
  read_by_current_user?: boolean;
}

export interface MessageRead {
  id: string;
  message_id: string;
  user_id: string;
  read_at: string;
}

// ============================================================================
// NOTIFICATION TYPES
// ============================================================================

export interface Notification {
  id: string;
  association_id: string;
  user_id: string;
  title?: string;
  body?: string;
  notification_type: NotificationType;
  related_entity_type?: 'ticket' | 'booking' | 'message';
  related_entity_id?: string;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
  read_at?: string;
}

export interface PushToken {
  id: string;
  user_id: string;
  token: string;
  platform: 'ios' | 'android';
  device_name?: string;
  is_active: boolean;
  last_used: string;
  created_at: string;
}

// ============================================================================
// ACTIVITY LOG
// ============================================================================

export interface ActivityLog {
  id: string;
  association_id: string;
  user_id?: string;
  action: string;
  entity_type: 'ticket' | 'booking' | 'message' | 'user';
  entity_id?: string;
  changes?: Record<string, any>;
  ip_address?: string;
  created_at: string;
}

// ============================================================================
// APP-LEVEL DERIVED TYPES (Not directly from DB)
// ============================================================================

/**
 * Complete context about current user's association
 * Fetched once on app startup and cached
 */
export interface AssociationContext {
  association: Association;
  current_user: User;
  current_unit?: Unit;
  booking_rules: BookingRule;
  user_role: UserRole;
}

/**
 * Dashboard data (home screen)
 */
export interface DashboardData {
  next_booking?: Booking;
  open_tickets_count: number;
  recent_messages: Message[];
  pending_notifications_count: number;
  my_tickets: Ticket[]; // Current user's tickets
}

/**
 * Booking availability (what dates are available in the next 7 days)
 */
export interface BookingAvailability {
  date: string; // YYYY-MM-DD
  slots: {
    slot_id: string;
    start_time: string;
    end_time: string;
    is_available: boolean;
    reason?: string; // Why it's not available
  }[];
}

/**
 * Pagination helper
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

/**
 * Error response from API
 */
export interface APIError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

/**
 * Statistics for admin/board dashboard
 */
export interface AssociationStats {
  id: string;
  name: string;
  total_units: number;
  total_users: number;
  resident_count: number;
  open_tickets: number;
  upcoming_bookings: number;
}

// ============================================================================
// CREATE / UPDATE REQUEST TYPES
// ============================================================================

/**
 * What client sends when creating a new ticket
 */
export interface CreateTicketRequest {
  category: TicketCategory;
  title: string;
  description: string;
  is_anonymous: boolean;
  attachments?: File[]; // Will be uploaded to storage
}

/**
 * What client sends when making a booking
 */
export interface CreateBookingRequest {
  slot_id: string;
  booked_date: string; // YYYY-MM-DD
  notes?: string;
}

/**
 * What client sends when creating a message (board only)
 */
export interface CreateMessageRequest {
  message_type: MessageType;
  title: string;
  content: string;
  priority: Priority;
  expires_at?: string;
}

/**
 * What client sends to add a comment to a ticket
 */
export interface AddCommentRequest {
  message: string;
}

/**
 * Update ticket status (board/manager only)
 */
export interface UpdateTicketStatusRequest {
  status: TicketStatus;
  assigned_to_user_id?: string;
  priority?: Priority;
}

// ============================================================================
// MOCK DATA TYPE (for MVP development)
// ============================================================================

/**
 * Structure for seeding mock data during MVP development
 * This gets replaced with real Supabase data in Steg 2
 */
export interface MockDataSeed {
  associations: Association[];
  units: Unit[];
  users: User[];
  tickets: Ticket[];
  bookings: Booking[];
  messages: Message[];
  booking_rules: BookingRule[];
  booking_slots: BookingSlot[];
}
