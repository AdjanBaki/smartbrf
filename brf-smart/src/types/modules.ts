/**
 * Module IDs that can be toggled per association.
 * 'home' and 'profile' are always-on and NOT in this list.
 */
export type ModuleId = 'laundry' | 'cases' | 'messages';

export type ModulesConfig = Record<ModuleId, boolean>;

export const ALL_MODULES: ModuleId[] = ['laundry', 'cases', 'messages'];

export const DEFAULT_MODULES_CONFIG: ModulesConfig = {
  laundry: true,
  cases: true,
  messages: true,
};
