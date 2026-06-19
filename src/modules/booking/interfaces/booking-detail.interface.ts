import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { BookingDisplayStatus } from '../../../constants/enums/booking-display-status.enum';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { BillingCycle } from '../../../constants/enums/billing-cycle.enum';
import { PaymentMethod } from '../../../constants/enums/payment-method.enum';
import { IBookingHandlingInventory } from './booking.interface';
import { BillingFrequency } from '../../../constants/enums/payment-method.enum';
export interface IBookingPriceBreakdown {
  ratePerPallet: number;
  monthlyCost: number;
  durationMonths: number;
  durationLabel: string;
  handlingFees: number;
  subtotal: number;
  dueNow: number;
}

export interface IBookingDetail {
  id: string;
  buyerId: string;
  listingId: string;
  storageType: PreferredStorageType;
  numberOfPallets: number;
  startDate: Date;
  endDate: Date;
  inventoryCategory?: string | null;
  skuReferenceNumber?: string | null;
  isFragile: boolean;
  isTemperatureSensitive: boolean;
  requiresInboundHandling: boolean;
  expectedInboundDate?: Date;
  requiresOutboundHandling: boolean;
  expectedOutboundDate?: Date;
  agreedToWarehouseRules: boolean;
  agreedToCancellationPolicy: boolean;
  status: BookingStatus;
  displayStatus: BookingDisplayStatus;
  createdAt: Date;
  updatedAt: Date;
  warehouseLocation?: string;
  monthlyCost?: number;
  priceBreakdown?: IBookingPriceBreakdown;
  inventories: IBookingHandlingInventory[];
}
export interface IBookingDetailResponse {
  id: string;
  warehouseLocation: string;
  warehouseName: string;
  warehouseImages: string[];
  storageType: PreferredStorageType;
  status: BookingStatus;
  startDate: Date;
  endDate: Date;
  capacity: number;
  currentlyUsed?: number;
  allocated?: number;
  availableWithinBooking?: number;
  minimumDuration: number;
  activatedOn?: Date;
  inboundReceived?: Date | null;
  invoiceGenerated?: boolean;
  billingCycle?: BillingCycle;

  billingFrequency?: BillingFrequency;
  paymentMethod?: PaymentMethod;
  autoRenewal?: boolean;
  monthlyCost?: number;
  createdAt: Date;
  updatedAt: Date;
}
