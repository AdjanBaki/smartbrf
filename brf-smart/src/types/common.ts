export type UserRole = 'boende' | 'styrelse' | 'forvaltare' | 'admin';

export type PriorityLevel = 'normal' | 'hog' | 'akut';

export interface TenantRef {
  tenantId: string;
  brfName: string;
  buildingId: string;
  staircase: string;
}
