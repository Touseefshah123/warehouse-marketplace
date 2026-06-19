export enum PaymentMethod {
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  WALLET = 'WALLET',
}
export enum BillingFrequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  FULL = 'FULL',
}
export enum BillingCycleDays {
  DAILY = 1,
  WEEKLY = 7,
  MONTHLY = 30,
}
export enum BillingState {
  UNPAID = 'UNPAID',
  CURRENT = 'CURRENT',
  LATE = 'LATE',
  PAUSED = 'PAUSED',
  DEFAULTED = 'DEFAULTED',
}
export enum InvoiceStatus {
  UPCOMING = 'UPCOMING',
  DUE = 'DUE',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  FAILED = 'FAILED',
}
