import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { BookingDisplayStatus } from '../../../constants/enums/booking-display-status.enum';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import {
  HandlingStatus,
  HandlingType,
} from '../../../constants/enums/services.enum';
import { BillingFrequency } from '../../../constants/enums/payment-method.enum';
export interface IBooking {
  id: string;
  buyerId: string;
  listingId: string;
  storageType: PreferredStorageType;
  numberOfPallets: number;
  startDate: Date;
  endDate: Date;
  status: BookingStatus;
  displayStatus: BookingDisplayStatus;
  createdAt: Date;
  warehouseLocation?: string;
  warehouseName?: string;
  monthlyCost?: number;
}
export interface IBuyerBooking {
  id: string;
  buyerId: string;
  listingId: string;
  storageType: PreferredStorageType;
  warehouseLocation?: string;
  warehouseName?: string;
  numberOfPallets: number;
  startDate: Date;
  endDate: Date;
  status: string;
  displayStatus: string;
  monthlyCost?: number;
  createdAt: Date;
}

export interface CalculateBookingPriceParams {
  bookingId: string;
  durationInDays: number;
  startDate: Date;
  endDate: Date;

  billingFrequency: BillingFrequency;
  buyerCommissionRate: number;
  pricePerPallet: number;
  numberOfPallets: number;
  requiresInboundHandling?: boolean;
  inboundHandlingFee?: number | null;
  requiresOutboundHandling?: boolean;
  outboundHandlingFee?: number | null;
  handlingFees?: number | null;
  minimumVolumeDiscount?: number | null;
  volumeDiscountsPercentage?: number | null;
  maximumDurationDiscount?: number | null;
  longTermDiscountsPercentage?: number | null;
}
export interface IDashboardStats {
  activeWarehouses: number;
  palletsInStorage: number;
  activeBookings: number;
  pendingApproval: number;
  currentMonthCost: number;
}

export interface IBookingStats {
  activeBookings: number;
  pendingApproval: number;
  endingSoon: number;
  totalMonthlySpend: number;
  currentMonthCost: number;
}
export interface IConfirmPaymentResponse {
  message: string;
  paymentId: string;
}

export interface IStorageTypeBreakdown {
  total: number;
  occupied: number;
  available: number;
}

export interface ISellerDashboardStats {
  publishedListingsCount: number;
  thisMonthEarnings: number;
  activeContracts: number;
  pendingRequests: number;
  expiringSoon: number;
  totalCapacity: number;
  occupiedCapacity: number;
  availableCapacity: number;
  occupationRate: number;
  capacityByStorageType: {
    dryAmbient: IStorageTypeBreakdown;
    airConditioned: IStorageTypeBreakdown;
    cool: IStorageTypeBreakdown;
    frozen: IStorageTypeBreakdown;
  };
}

export interface IBookingRequest {
  id: string;
  customerName: string;
  location: string;
  storageType: PreferredStorageType;
  numberOfPallets: number;
  startDate: Date;
  endDate: Date;
  status: BookingStatus;
  createdAt: Date;
}

export interface IBookingRequestsResponse {
  stats: ISellerDashboardStats;
  bookings: IBookingRequest[];
}

export interface IBookingActionResponse {
  message: string;
  bookingId: string;
}

export interface IBookingPriceBreakdown {
  ratePerPallet: number;
  monthlyCost: number;
  durationMonths: number;
  handlingFees: number;
  discountAmount: number;
  subtotal: number;
  dueNow: number;
  billingFrequency: BillingFrequency;
  cycleAmount: number;
}

export interface ICreateBookingResponse {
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
  agreedToWarehouseRules: boolean;
  agreedToCancellationPolicy: boolean;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
  priceBreakdown: IBookingPriceBreakdown;
  inventories: IBookingHandlingInventory[];
}

export interface IBookingHandlingInventory {
  handlingType: HandlingType;
  expectedDate?: Date;
  inventoryCategory?: string | null;
  skuReferenceNumber?: string | null;
  quantity?: number | null;
  batchNumber?: string | null;
  expiryDate?: Date | null;
  specialHandling?: string | null;
  handlingStatus?: HandlingStatus | null;
  referenceNumber?: string | null;
}

export interface IBuyerBookingResponse {
  data: IBuyerBooking[];
  totalMonthlySpend: number;
  currentMonthCost: number;
  endingSoon: number;
  activeBooking: number;
  pendingAproval: number;
  page: number;
  rows: number;
  limit: number;
}
export interface IListingBookingStats {
  pendingRequests: number;
  activeContracts: number;
  expiringSoon: number;
  monthlyRevenue: number;
}

export interface IListingBookingItem {
  id: string;
  customer: string;
  storageType: PreferredStorageType;
  numberOfPallets: number;
  startDate: Date;
  endDate: Date;
  durationMonths: number;
  monthlyRevenue: number;
  status: BookingStatus;
  displayStatus: string;
}

export interface IListingBookingResponse {
  stats: IListingBookingStats;
  total: number;
  page: number;
  limit: number;
  bookings: IListingBookingItem[];
}
export interface IActivityTimelineEvent {
  date: Date;
  event: string;
}

export interface IListingBookingDetailResponse {
  contractOverview: {
    startDate: Date;
    endDate: Date;
    durationMonths: number;
    longTermDiscountApplied: number;
  };
  capacityUtilization: {
    totalWarehouseCapacity: number;
    allocated: number;
    currentlyUsed: number;
    availableWithinBooking: number;
  };
  summary: {
    storageType: PreferredStorageType;
    warehouseName: string;
    displayStatus: string;
  };
  quickStats: {
    capacity: number;
    monthlyCost: number;
    startDate: Date;
    endDate: Date;
    contractDuration: number;
    utilization: number;
  };
}
