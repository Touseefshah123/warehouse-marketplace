import { BookingStatus } from './booking-type.enum';

/** PENDING + PAID + IN_PROGRESS — occupy warehouse capacity */
export const BOOKABLE_STATUSES = [
  BookingStatus.INCOMPLETE,
  BookingStatus.UPCOMING,
  BookingStatus.IN_PROGRESS,
];

export const ACTIVE_STATUSES = [
  BookingStatus.UPCOMING,
  BookingStatus.IN_PROGRESS,
];
