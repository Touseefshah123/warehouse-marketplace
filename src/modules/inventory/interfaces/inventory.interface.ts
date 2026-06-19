import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import {
  HandlingType,
  HandlingStatus,
  InventoryStatus,
} from '../../../constants/enums/services.enum';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
export interface inventoryInterface {
  id: string;
  bookingId: string;
  handlingType: HandlingType | null;
  inventoryCategory: string | null;
  skuReferenceNumber: string | null;
  referenceNumber: string | null;
  quantity: number | null;
  batchNumber: string | null;
  expiryDate: Date | null;
  specialHandling: string | null;
  handlingStatus: HandlingStatus | null;
}
export interface IInventoryItem {
  id: string;
  bookingId: string;
  handlingType: HandlingType | null;
  sku: string;
  category: string;
  warehouse: string;
  storageType: PreferredStorageType;
  quantity: number;
  expiry: Date | 'NOT_APPLICABLE';
  status: InventoryStatus;
}
export interface InventoryResponseDto {
  total: number;
  totalUnitsStored: number;
  totalWarehouses: number;
  expiringBatchesCount: number;
  page: number;
  limit: number;
  totalPages: number;
  items: IInventoryItem[];
}

export interface IBusinessInventoryBooking {
  id: string;
  warehouse: string;
  location: string;
  storageType: PreferredStorageType;
  pallets: number;
  startDate: Date;
  endDate: Date;
  status: 'Active' | 'Inactive';
}

export interface IInventoryByGroup {
  label: string;
  pallets: number;
  percentage: number;
}

export interface IBusinessInventoryOverview {
  bookings: IBusinessInventoryBooking[];
  inventoryByLocation: IInventoryByGroup[];
  inventoryByStorageType: IInventoryByGroup[];
}
// interfaces/seller-capacity.interface.ts

export interface ICapacityInventory {
  totalOccupiedCapacity: number;
  activeCustomers: number;
  inboundToday?: number;
  outboundToday?: number;
  customer?: string;
  storageType: PreferredStorageType; // your existing enum
  allocated: string;
  zone: string;
  lastActivity: Date;
  usedPallets: number;
  status: BookingStatus; // your existing enum
}
