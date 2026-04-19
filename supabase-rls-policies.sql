-- ============================================================================
-- Supabase Row-Level Security (RLS) Policies
-- This ensures multi-tenant isolation: boende can only see their own BRF's data
-- ============================================================================

-- ENABLE RLS ON ALL TABLES
ALTER TABLE associations ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_responses_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_violations_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- HELPER FUNCTION: Get current user's association_id
-- ============================================================================

CREATE OR REPLACE FUNCTION get_user_association_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT association_id FROM users
    WHERE auth_id = auth.uid()
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================================================
-- ASSOCIATIONS TABLE POLICIES
-- ============================================================================

-- Users can only read their own association
CREATE POLICY "Users can read their own association"
ON associations FOR SELECT
USING (
  id = get_user_association_id()
);

-- Only admins can insert associations (should be handled by admin API)
CREATE POLICY "Only admins can create associations"
ON associations FOR INSERT
WITH CHECK (
  auth.role() = 'authenticated' AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND role = 'admin'
  )
);

-- Only admins can update associations
CREATE POLICY "Only admins can update associations"
ON associations FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = associations.id
    AND role = 'admin'
  )
);

-- ============================================================================
-- UNITS TABLE POLICIES
-- ============================================================================

-- Users can only read units in their association
CREATE POLICY "Users can read units in their association"
ON units FOR SELECT
USING (
  association_id = get_user_association_id()
);

-- Only board/managers can create units
CREATE POLICY "Only board/managers can create units"
ON units FOR INSERT
WITH CHECK (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = units.association_id
    AND role IN ('board', 'manager', 'admin')
  )
);

-- Only board/managers can update units
CREATE POLICY "Only board/managers can update units"
ON units FOR UPDATE
USING (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = units.association_id
    AND role IN ('board', 'manager', 'admin')
  )
);

-- ============================================================================
-- USERS TABLE POLICIES
-- ============================================================================

-- Users can read other users in their association
CREATE POLICY "Users can read users in their association"
ON users FOR SELECT
USING (
  association_id = get_user_association_id()
);

-- Users can update their own profile only
CREATE POLICY "Users can update their own profile"
ON users FOR UPDATE
USING (
  auth_id = auth.uid()
)
WITH CHECK (
  auth_id = auth.uid()
);

-- Only admins can create new users
CREATE POLICY "Only admins can create users"
ON users FOR INSERT
WITH CHECK (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = users.association_id
    AND role = 'admin'
  )
);

-- ============================================================================
-- TICKETS TABLE POLICIES
-- ============================================================================

-- All users can read tickets in their association
CREATE POLICY "Users can read tickets in their association"
ON tickets FOR SELECT
USING (
  association_id = get_user_association_id()
);

-- Residents can only read tickets they created or are in their unit
CREATE POLICY "Residents can only see relevant tickets"
ON tickets FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND role = 'resident'
    AND association_id = tickets.association_id
    AND (
      created_by_user_id = users.id OR
      unit_id = users.unit_id
    )
  )
  OR
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND role IN ('board', 'manager', 'admin')
    AND association_id = tickets.association_id
  )
);

-- Residents can create tickets in their unit
CREATE POLICY "Residents can create tickets"
ON tickets FOR INSERT
WITH CHECK (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = tickets.association_id
    AND unit_id = tickets.unit_id
  )
);

-- Only assigned users or board/manager can update tickets
CREATE POLICY "Board/managers can update tickets"
ON tickets FOR UPDATE
USING (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = tickets.association_id
    AND (role IN ('board', 'manager', 'admin') OR id = tickets.assigned_to_user_id)
  )
);

-- ============================================================================
-- TICKET COMMENTS TABLE POLICIES
-- ============================================================================

-- All can read comments on visible tickets
CREATE POLICY "Users can read comments on visible tickets"
ON ticket_comments FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM tickets
    WHERE tickets.id = ticket_comments.ticket_id
    AND tickets.association_id = get_user_association_id()
  )
);

-- Users can create comments on tickets they can see
CREATE POLICY "Users can comment on visible tickets"
ON ticket_comments FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM tickets
    WHERE tickets.id = ticket_comments.ticket_id
    AND tickets.association_id = get_user_association_id()
  )
);

-- ============================================================================
-- BOOKING RULES TABLE POLICIES
-- ============================================================================

-- All users can read booking rules for their association
CREATE POLICY "Users can read booking rules"
ON booking_rules FOR SELECT
USING (
  association_id = get_user_association_id()
);

-- Only board/managers can update rules
CREATE POLICY "Only board/managers can update booking rules"
ON booking_rules FOR UPDATE
USING (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = booking_rules.association_id
    AND role IN ('board', 'manager', 'admin')
  )
);

-- ============================================================================
-- BOOKING SLOTS TABLE POLICIES
-- ============================================================================

-- All users can read slots
CREATE POLICY "Users can read booking slots"
ON booking_slots FOR SELECT
USING (
  association_id = get_user_association_id()
);

-- Only board/managers can manage slots
CREATE POLICY "Only board/managers can manage booking slots"
ON booking_slots FOR INSERT
WITH CHECK (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = booking_slots.association_id
    AND role IN ('board', 'manager', 'admin')
  )
);

-- ============================================================================
-- BOOKINGS TABLE POLICIES
-- ============================================================================

-- Users can read bookings in their association
CREATE POLICY "Users can read bookings in their association"
ON bookings FOR SELECT
USING (
  association_id = get_user_association_id()
);

-- Residents can only see their own bookings
CREATE POLICY "Residents can only see their bookings"
ON bookings FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND booked_by_user_id = users.id
  )
  OR
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = bookings.association_id
    AND role IN ('board', 'manager', 'admin')
  )
);

-- Residents can create bookings for their unit
CREATE POLICY "Residents can create bookings for their unit"
ON bookings FOR INSERT
WITH CHECK (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND booked_by_user_id = users.id
    AND unit_id = bookings.unit_id
  )
);

-- Users can cancel their own bookings, board/managers can cancel any
CREATE POLICY "Users can cancel bookings"
ON bookings FOR UPDATE
USING (
  association_id = get_user_association_id() AND
  (
    booked_by_user_id = (
      SELECT id FROM users WHERE auth_id = auth.uid()
    )
    OR
    EXISTS (
      SELECT 1 FROM users
      WHERE auth_id = auth.uid()
      AND association_id = bookings.association_id
      AND role IN ('board', 'manager', 'admin')
    )
  )
);

-- ============================================================================
-- MESSAGES TABLE POLICIES
-- ============================================================================

-- All users can read messages in their association
CREATE POLICY "Users can read messages"
ON messages FOR SELECT
USING (
  association_id = get_user_association_id()
);

-- Only board/managers can create messages
CREATE POLICY "Only board/managers can create messages"
ON messages FOR INSERT
WITH CHECK (
  association_id = get_user_association_id() AND
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = messages.association_id
    AND role IN ('board', 'manager', 'admin')
  )
);

-- Only creator or admin can update messages
CREATE POLICY "Only creator can update messages"
ON messages FOR UPDATE
USING (
  association_id = get_user_association_id() AND
  created_by_user_id = (
    SELECT id FROM users WHERE auth_id = auth.uid()
  )
);

-- ============================================================================
-- MESSAGE READS TABLE POLICIES
-- ============================================================================

-- Users can read their own message reads
CREATE POLICY "Users can read their message reads"
ON message_reads FOR SELECT
USING (
  user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
);

-- Users can create message reads for themselves
CREATE POLICY "Users can mark messages as read"
ON message_reads FOR INSERT
WITH CHECK (
  user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
);

-- ============================================================================
-- NOTIFICATIONS TABLE POLICIES
-- ============================================================================

-- Users can only read their own notifications
CREATE POLICY "Users can read their own notifications"
ON notifications FOR SELECT
USING (
  user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
);

-- System can create notifications
CREATE POLICY "System can create notifications"
ON notifications FOR INSERT
WITH CHECK (true); -- Will be done via trigger or API

-- Users can update their own notifications
CREATE POLICY "Users can update their own notifications"
ON notifications FOR UPDATE
USING (
  user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
);

-- ============================================================================
-- ACTIVITY LOG TABLE POLICIES
-- ============================================================================

-- Users can read activity logs for their association if they're admin/board
CREATE POLICY "Board/managers can read activity logs"
ON activity_log FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
    AND association_id = activity_log.association_id
    AND role IN ('board', 'manager', 'admin')
  )
);

-- System can insert logs
CREATE POLICY "System can insert activity logs"
ON activity_log FOR INSERT
WITH CHECK (true); -- Will be done via trigger

-- ============================================================================
-- PUSH TOKENS TABLE POLICIES
-- ============================================================================

-- Users can only manage their own tokens
CREATE POLICY "Users can manage their own push tokens"
ON push_tokens FOR SELECT
USING (
  user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
);

CREATE POLICY "Users can create their own push tokens"
ON push_tokens FOR INSERT
WITH CHECK (
  user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
);

CREATE POLICY "Users can update their own push tokens"
ON push_tokens FOR UPDATE
USING (
  user_id = (SELECT id FROM users WHERE auth_id = auth.uid())
);

-- ============================================================================
-- HELPER TRIGGER: Auto log activity
-- ============================================================================

CREATE OR REPLACE FUNCTION log_activity()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO activity_log (
    association_id,
    user_id,
    action,
    entity_type,
    entity_id,
    changes
  ) VALUES (
    COALESCE(NEW.association_id, OLD.association_id),
    (SELECT id FROM users WHERE auth_id = auth.uid()),
    TG_ARGV[0],
    TG_ARGV[1],
    COALESCE(NEW.id, OLD.id),
    jsonb_build_object('old', to_jsonb(OLD), 'new', to_jsonb(NEW))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach logging triggers to important tables
CREATE TRIGGER log_ticket_changes
AFTER INSERT OR UPDATE ON tickets
FOR EACH ROW
EXECUTE FUNCTION log_activity('ticket_changed', 'ticket');

CREATE TRIGGER log_booking_changes
AFTER INSERT OR UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION log_activity('booking_changed', 'booking');

CREATE TRIGGER log_message_changes
AFTER INSERT OR UPDATE ON messages
FOR EACH ROW
EXECUTE FUNCTION log_activity('message_changed', 'message');
