export interface TimeBlock {
  id: string;
  label: string;
  startHour: number;
  endHour: number;
}

export type LaundryBookingStatus = 'bokad' | 'avbokad' | 'utebliven';

export interface LaundryBooking {
  id: string;
  tenantId: string;
  apartmentId: string;
  createdByProfileId: string;
  dateKey: string;
  timeBlockId: string;
  status: LaundryBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BookingValidationResult {
  ok: boolean;
  reason?: string;
}
