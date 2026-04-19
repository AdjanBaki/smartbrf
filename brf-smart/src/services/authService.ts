import { supabase } from './supabase';

export const authService = {
  async signIn(email: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  },

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },

  async getSession() {
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  onAuthStateChange(callback: (hasSession: boolean) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(!!session);
    });
    return data.subscription;
  },
};
