import { DEFAULT_MODULES_CONFIG } from '@/types/modules';
import { UserProfile } from '@/types/profile';
import { supabase } from './supabase';

export const profileService = {
  async getActiveProfile(): Promise<UserProfile> {
    const { data: sessionData } = await supabase.auth.getSession();
    const authId = sessionData.session?.user.id;
    if (!authId) throw new Error('Ingen inloggad användare');

    // Fetch user row
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('auth_id', authId)
      .single();

    if (userError || !user) {
      throw new Error(`Kunde inte hämta användare: ${userError?.message ?? 'okänt fel'}`);
    }

    // Fetch unit (nullable)
    let unit: Record<string, unknown> | null = null;
    if (user.unit_id) {
      const { data } = await supabase
        .from('units')
        .select('*')
        .eq('id', user.unit_id)
        .single();
      unit = data;
    }

    // Fetch association
    const { data: association, error: assocError } = await supabase
      .from('associations')
      .select('*')
      .eq('id', user.association_id)
      .single();

    if (assocError || !association) {
      throw new Error(`Kunde inte hämta förening: ${assocError?.message ?? 'okänt fel'}`);
    }

    return {
      id: user.id,
      tenantId: user.association_id,
      brfName: association.name,
      buildingId: (unit?.building_id as string) ?? 'main',
      staircase: (unit?.staircase as string) ?? 'A',
      fullName: user.display_name ?? user.email,
      email: user.email,
      phone: user.phone ?? '',
      role: user.role,
      apartment: {
        id: user.unit_id ?? '',
        apartmentNumber: (unit?.unit_number as string) ?? '',
        streetAddress: (unit?.street_address as string) ?? (association.address as string) ?? '',
        staircase: (unit?.staircase as string) ?? 'A',
        floor: (unit?.floor as number) ?? 0,
      },
      laundryBlocked: user.laundry_blocked ?? false,
      noShowCount: user.no_show_count ?? 0,
      notificationSettings: {
        laundryReminderEnabled: user.laundry_reminder_enabled ?? true,
        messageAlertEnabled: user.message_alert_enabled ?? true,
      },
      modules: {
        laundry: association.modules?.laundry ?? true,
        cases: association.modules?.cases ?? true,
        messages: association.modules?.messages ?? true,
      },
    };
  },

  async listProfilesByTenant(tenantId: string): Promise<UserProfile[]> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('association_id', tenantId);

    if (error) throw new Error(error.message);
    // For list view we return minimal profiles without full joins
    return (data ?? []).map((user) => ({
      id: user.id,
      tenantId: user.association_id,
      brfName: '',
      buildingId: 'main',
      staircase: 'A',
      fullName: user.display_name ?? user.email,
      email: user.email,
      phone: user.phone ?? '',
      role: user.role,
      apartment: {
        id: user.unit_id ?? '',
        apartmentNumber: '',
        streetAddress: '',
        staircase: 'A',
        floor: 0,
      },
      laundryBlocked: user.laundry_blocked ?? false,
      noShowCount: user.no_show_count ?? 0,
      notificationSettings: {
        laundryReminderEnabled: user.laundry_reminder_enabled ?? true,
        messageAlertEnabled: user.message_alert_enabled ?? true,
      },
      modules: DEFAULT_MODULES_CONFIG,
    }));
  },

  async updateNotificationSettings(
    userId: string,
    settings: { laundryReminderEnabled: boolean; messageAlertEnabled: boolean }
  ): Promise<void> {
    const { error } = await supabase
      .from('users')
      .update({
        laundry_reminder_enabled: settings.laundryReminderEnabled,
        message_alert_enabled: settings.messageAlertEnabled,
      })
      .eq('id', userId);

    if (error) throw new Error(error.message);
  },
};
