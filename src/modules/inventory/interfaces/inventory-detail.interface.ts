import { HandlingStatus, HandlingType, InventoryStatus } from '../../../constants/enums/services.enum';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';

export interface IInventoryStorageInfo {
  warehouseLocation: string;
  storageType: PreferredStorageType | null;
  zone: string | null;
  rackPosition: string | null;
}

export interface IInventoryBatchCompliance {
  batchNumber: string | null;
  expiryDate: Date | 'NOT_APPLICABLE';
  specialHandling: string | null;
  lastInventoryUpdate: Date;
}

export interface IInventorySummary {
  sku: string | null;
  warehouse: string;
  storageType: PreferredStorageType | null;
  status: InventoryStatus;
}

export interface IInventoryQuickStats {
  quantity: number | null;
  batchNumber: string | null;
  expiryDate: Date | 'NOT_APPLICABLE';
}

export interface IInventoryDetail {
  id: string;
  bookingId: string;
  storageInfo: IInventoryStorageInfo;
  batchCompliance: IInventoryBatchCompliance;
  summary: IInventorySummary;
  quickStats: IInventoryQuickStats;
}

export interface IInventoryMovement {
  referenceNumber: string | null;
  date: Date;
  type: HandlingType | null;
  quantity: number | null;
  status: HandlingStatus | null;
}

export interface IInventoryMovementsResponse {
  bookingId: string;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  movements: IInventoryMovement[];
}
