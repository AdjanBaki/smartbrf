import { TenantRef, UserRole } from './common';
import { ModulesConfig } from './modules';

export interface Apartment {
  id: string;
  apartmentNumber: string;
  streetAddress: string;
  staircase: string;
  floor: number;
}

export interface NotificationSettings {
  laundryReminderEnabled: boolean;
  messageAlertEnabled: boolean;
}

export interface UserProfile extends TenantRef {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  apartment: Apartment;
  laundryBlocked: boolean;
  noShowCount: number;
  notificationSettings: NotificationSettings;
  modules: ModulesConfig;
}
