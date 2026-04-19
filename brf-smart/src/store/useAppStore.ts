import { create, StoreApi } from 'zustand';

import { TIME_BLOCKS } from '@/constants/bookingRules';
import { BookingValidationResult, LaundryBooking } from '@/types/laundry';
import { CreateCaseInput, CaseItem, CaseStatus } from '@/types/case';
import { InfoPage, Message } from '@/types/message';
import { NewsPost } from '@/types/news';
import { DEFAULT_MODULES_CONFIG, ModuleId, ModulesConfig } from '@/types/modules';
import { UserProfile } from '@/types/profile';
import { parseDateKey, toDateKey } from '@/utils/date';

import { authService } from '@/services/authService';
import { caseService } from '@/services/caseService';
import { laundryService } from '@/services/laundryService';
import { messageService } from '@/services/messageService';
import { newsService } from '@/services/newsService';
import { profileService } from '@/services/profileService';

interface AppState {
  initialized: boolean;
  loading: boolean;
  authChecked: boolean;
  activeProfileId: string | null;
  profiles: UserProfile[];
  modules: ModulesConfig;
  bookings: LaundryBooking[];
  cases: CaseItem[];
  messages: Message[];
  newsPosts: NewsPost[];
  infoPages: InfoPage[];
  selectedLaundryDate: string;
  lastToast?: string;

  isModuleEnabled: (moduleId: ModuleId) => boolean;

  getActiveProfile: () => UserProfile | undefined;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setSelectedLaundryDate: (dateKey: string) => void;
  clearToast: () => void;
  getBookingValidation: (dateKey: string, timeBlockId: string) => BookingValidationResult;
  bookLaundry: (dateKey: string, timeBlockId: string) => Promise<{ ok: boolean; reason?: string }>;
  cancelLaundry: (bookingId: string) => Promise<void>;
  createCase: (input: CreateCaseInput) => Promise<string | undefined>;
  escalateCase: (caseId: string) => Promise<void>;
  updateCaseStatus: (caseId: string, status: CaseStatus, comment: string) => Promise<void>;
  sendMessage: (input: { type: string; title: string; content: string; targetStaircase: string }) => Promise<void>;
  createNewsPost: (input: { content: string; imageUri: string | null }) => Promise<void>;
  updateNewsPost: (postId: string, input: { content: string; imageUri: string | null; imageChanged: boolean }) => Promise<void>;
  deleteNewsPost: (postId: string) => Promise<void>;
  refreshNewsPosts: () => Promise<void>;
  refreshBookings: () => Promise<void>;
  markMessageAsRead: (messageId: string) => void;
  toggleLaundryReminder: () => Promise<void>;
}

const byDateAndSlot = (a: LaundryBooking, b: LaundryBooking): number => {
  const dayDiff = parseDateKey(a.dateKey).getTime() - parseDateKey(b.dateKey).getTime();
  if (dayDiff !== 0) return dayDiff;
  return (
    TIME_BLOCKS.findIndex((s) => s.id === a.timeBlockId) -
    TIME_BLOCKS.findIndex((s) => s.id === b.timeBlockId)
  );
};

// Extracted so both initialize() and signIn() can call it without it being
// part of the public AppState interface.
async function loadUserData(set: StoreApi<AppState>['setState']): Promise<void> {
  try {
    console.log('[load] 1 – hämtar profil...');
    const profile = await profileService.getActiveProfile();
    console.log('[load] 2 – profil OK:', profile.email);
    const tenantId = profile.tenantId;
    const mods = profile.modules;

    console.log('[load] 3 – hämtar data (moduler:', JSON.stringify(mods), ')...');
    const [bookings, cases, messages, newsPosts, infoPages] = await Promise.all([
      mods.laundry ? laundryService.listBookings(tenantId) : Promise.resolve([]),
      mods.cases ? caseService.listCases(tenantId) : Promise.resolve([]),
      mods.messages ? messageService.listMessages(tenantId) : Promise.resolve([]),
      newsService.listNewsPosts(tenantId),
      messageService.listInfoPages(tenantId),
    ]);
    console.log('[load] 4 – data OK (bokningar:', bookings.length, ', ärenden:', cases.length, ', meddelanden:', messages.length, ', nyheter:', newsPosts.length, ')');

    set({
      profiles: [profile],
      activeProfileId: profile.id,
      modules: mods,
      bookings: [...bookings].sort(byDateAndSlot),
      cases,
      messages,
      newsPosts,
      infoPages,
      initialized: true,
      loading: false,
      authChecked: true,
    });
    console.log('[load] 5 – klar, app öppnas');
  } catch (e) {
    console.warn('[load] FEL:', e);
    set({ initialized: true, loading: false, authChecked: true });
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  loading: false,
  authChecked: false,
  activeProfileId: null,
  profiles: [],
  modules: DEFAULT_MODULES_CONFIG,
  bookings: [],
  cases: [],
  messages: [],
  newsPosts: [],
  infoPages: [],
  selectedLaundryDate: toDateKey(new Date()),
  lastToast: undefined,

  isModuleEnabled: (moduleId: ModuleId) => get().modules[moduleId] ?? true,

  getActiveProfile: () => {
    const { profiles, activeProfileId } = get();
    return profiles.find((p) => p.id === activeProfileId);
  },

  // ── Called once on app start ──────────────────────────────────────────────
  async initialize() {
    set({ loading: true });

    authService.onAuthStateChange((hasSession) => {
      if (!hasSession) {
        set({
          activeProfileId: null,
          profiles: [],
          modules: DEFAULT_MODULES_CONFIG,
          bookings: [],
          cases: [],
          messages: [],
          newsPosts: [],
          infoPages: [],
          initialized: true,
          loading: false,
        });
      }
    });

    try {
      const session = await authService.getSession();
      if (!session) {
        set({ initialized: true, loading: false, authChecked: true });
        return;
      }
      await loadUserData(set);
    } catch (e) {
      console.warn('initialize error:', e);
      set({ initialized: true, loading: false, authChecked: true });
    }
  },

  // ── Auth ─────────────────────────────────────────────────────────────────
  async signIn(email, password) {
    set({ loading: true });
    try {
      await authService.signIn(email, password);
      await loadUserData(set);
    } catch (e) {
      set({ loading: false });
      throw e; // re-throw so LoginScreen can show the error
    }
  },

  async signOut() {
    await authService.signOut();
    set({
      activeProfileId: null,
      profiles: [],
      modules: DEFAULT_MODULES_CONFIG,
      bookings: [],
      cases: [],
      messages: [],
      newsPosts: [],
      infoPages: [],
      initialized: true,
      loading: false,
      lastToast: undefined,
    });
  },

  // ── UI helpers ────────────────────────────────────────────────────────────
  setSelectedLaundryDate(dateKey) {
    set({ selectedLaundryDate: dateKey });
  },

  clearToast() {
    set({ lastToast: undefined });
  },

  // ── Laundry ───────────────────────────────────────────────────────────────
  getBookingValidation(dateKey, timeBlockId) {
    const profile = get().getActiveProfile();
    if (!profile) return { ok: false, reason: 'Ingen aktiv profil.' };

    return laundryService.validateBooking({
      bookings: get().bookings,
      dateKey,
      timeBlockId,
      profile,
    });
  },

  async bookLaundry(dateKey, timeBlockId) {
    const profile = get().getActiveProfile();
    if (!profile) return { ok: false, reason: 'Du måste vara inloggad.' };

    const validation = get().getBookingValidation(dateKey, timeBlockId);
    if (!validation.ok) return validation;

    try {
      const booking = await laundryService.createBooking({ dateKey, timeBlockId, profile });
      set((state) => ({
        bookings: [...state.bookings, booking].sort(byDateAndSlot),
        lastToast: 'Bokning skapad. Påminnelse skickas innan passet.',
      }));
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: e instanceof Error ? e.message : 'Bokning misslyckades.' };
    }
  },

  async cancelLaundry(bookingId) {
    const profile = get().getActiveProfile();
    if (!profile) return;

    try {
      const updated = await laundryService.cancelBooking(get().bookings, bookingId, profile.id);
      set({ bookings: updated, lastToast: 'Bokning avbokad.' });
    } catch (e) {
      console.warn('cancelLaundry error:', e);
    }
  },

  // ── Cases ─────────────────────────────────────────────────────────────────
  async createCase(input) {
    const profile = get().getActiveProfile();
    if (!profile) return undefined;

    try {
      const created = await caseService.createCase(input, profile);
      set((state) => ({
        cases: [created, ...state.cases],
        lastToast: created.aiResponse
          ? 'Ärende skapat med direkt AI-svar.'
          : 'Ärende skapat och skickat vidare.',
      }));
      return created.id;
    } catch (e) {
      console.warn('createCase error:', e);
      return undefined;
    }
  },

  async escalateCase(caseId) {
    const caseItem = get().cases.find((c) => c.id === caseId);
    if (!caseItem || caseItem.escalatedToHuman) return;

    try {
      const updated = await caseService.escalateCase(caseId, caseItem);
      set((state) => ({
        cases: state.cases.map((c) => (c.id === caseId ? updated : c)),
        lastToast: 'Ärendet har eskalerats till mänsklig hantering.',
      }));
    } catch (e) {
      console.warn('escalateCase error:', e);
    }
  },

  async updateCaseStatus(caseId, status, comment) {
    const profile = get().getActiveProfile();
    if (!profile) return;

    try {
      const updated = await caseService.updateCaseStatus(caseId, status, comment, profile.fullName);
      set((state) => ({
        cases: state.cases.map((c) => (c.id === caseId ? updated : c)),
        lastToast: 'Ärendets status har uppdaterats.',
      }));
    } catch (e) {
      console.warn('updateCaseStatus error:', e);
    }
  },

  async sendMessage(input) {
    const profile = get().getActiveProfile();
    if (!profile) return;

    try {
      const message = await messageService.sendMessage(profile.tenantId, {
        type: input.type as import('@/types/message').MessageType,
        title: input.title,
        content: input.content,
        sender: profile.fullName,
        targetStaircase: input.targetStaircase,
      });
      set((state) => ({
        messages: [message, ...state.messages],
        lastToast: 'Meddelande skickat.',
      }));
    } catch (e) {
      console.warn('sendMessage error:', e);
    }
  },

  async createNewsPost(input) {
    const profile = get().getActiveProfile();
    if (!profile) return;

    const post = await newsService.createNewsPost(profile.tenantId, {
      authorName: profile.fullName,
      content: input.content,
      imageUri: input.imageUri,
    });
    set((state) => ({
      newsPosts: [post, ...state.newsPosts],
      lastToast: 'Nyhet publicerad.',
    }));
  },

  async updateNewsPost(postId, input) {
    const profile = get().getActiveProfile();
    if (!profile) return;

    const updated = await newsService.updateNewsPost(profile.tenantId, postId, input);
    set((state) => ({
      newsPosts: state.newsPosts.map((p) => (p.id === postId ? updated : p)),
      lastToast: 'Nyhet uppdaterad.',
    }));
  },

  async deleteNewsPost(postId) {
    await newsService.deleteNewsPost(postId);
    set((state) => ({
      newsPosts: state.newsPosts.filter((p) => p.id !== postId),
      lastToast: 'Nyhet borttagen.',
    }));
  },

  async refreshNewsPosts() {
    const profile = get().getActiveProfile();
    if (!profile) return;
    try {
      const newsPosts = await newsService.listNewsPosts(profile.tenantId);
      set({ newsPosts });
    } catch (e) {
      console.warn('refreshNewsPosts error:', e);
    }
  },

  async refreshBookings() {
    const profile = get().getActiveProfile();
    if (!profile) return;
    try {
      const bookings = await laundryService.listBookings(profile.tenantId);
      set({ bookings: [...bookings].sort(byDateAndSlot) });
    } catch (e) {
      console.warn('refreshBookings error:', e);
    }
  },

  // ── Messages ──────────────────────────────────────────────────────────────
  markMessageAsRead(messageId) {
    const profile = get().getActiveProfile();
    if (!profile) return;

    const updated = messageService.markAsRead(get().messages, profile.id, messageId);
    set({ messages: updated });
  },

  // ── Profile settings ──────────────────────────────────────────────────────
  async toggleLaundryReminder() {
    const profile = get().getActiveProfile();
    if (!profile) return;

    const newValue = !profile.notificationSettings.laundryReminderEnabled;

    try {
      await profileService.updateNotificationSettings(profile.id, {
        laundryReminderEnabled: newValue,
        messageAlertEnabled: profile.notificationSettings.messageAlertEnabled,
      });

      set((state) => ({
        profiles: state.profiles.map((p) =>
          p.id !== profile.id
            ? p
            : {
                ...p,
                notificationSettings: {
                  ...p.notificationSettings,
                  laundryReminderEnabled: newValue,
                },
              }
        ),
        lastToast: 'Notisinställningar uppdaterade.',
      }));
    } catch (e) {
      console.warn('toggleLaundryReminder error:', e);
    }
  },
}));
