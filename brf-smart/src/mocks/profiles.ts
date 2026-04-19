import { DEFAULT_MODULES_CONFIG } from '@/types/modules';
import { UserProfile } from '@/types/profile';

export const mockProfiles: UserProfile[] = [
  {
    id: 'profile_anna',
    tenantId: 'brf-solglimten',
    brfName: 'BRF Solglimten',
    buildingId: 'byggnad-a',
    staircase: 'A',
    fullName: 'Anna Svensson',
    email: 'anna.svensson@example.se',
    phone: '070-123 45 67',
    role: 'boende',
    apartment: {
      id: 'apt_a1201',
      apartmentNumber: '1201',
      streetAddress: 'Solglimtsvägen 12',
      staircase: 'A',
      floor: 2
    },
    laundryBlocked: false,
    noShowCount: 1,
    notificationSettings: {
      laundryReminderEnabled: true,
      messageAlertEnabled: true
    },
    modules: DEFAULT_MODULES_CONFIG
  },
  {
    id: 'profile_erik',
    tenantId: 'brf-solglimten',
    brfName: 'BRF Solglimten',
    buildingId: 'byggnad-a',
    staircase: 'A',
    fullName: 'Erik Lind',
    email: 'erik.lind@example.se',
    phone: '070-323 11 22',
    role: 'boende',
    apartment: {
      id: 'apt_a1302',
      apartmentNumber: '1302',
      streetAddress: 'Solglimtsvägen 12',
      staircase: 'A',
      floor: 3
    },
    laundryBlocked: true,
    noShowCount: 3,
    notificationSettings: {
      laundryReminderEnabled: true,
      messageAlertEnabled: true
    },
    modules: DEFAULT_MODULES_CONFIG
  },
  {
    id: 'profile_styrelse',
    tenantId: 'brf-solglimten',
    brfName: 'BRF Solglimten',
    buildingId: 'byggnad-a',
    staircase: 'A',
    fullName: 'Karin Holm',
    email: 'karin.holm@example.se',
    phone: '070-777 01 02',
    role: 'styrelse',
    apartment: {
      id: 'apt_a1101',
      apartmentNumber: '1101',
      streetAddress: 'Solglimtsvägen 12',
      staircase: 'A',
      floor: 1
    },
    laundryBlocked: false,
    noShowCount: 0,
    notificationSettings: {
      laundryReminderEnabled: true,
      messageAlertEnabled: true
    },
    modules: DEFAULT_MODULES_CONFIG
  }
];
