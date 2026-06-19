import {
  ShipmentStatus,
  ShipmentType,
} from '../../../constants/enums/shipment.enum';

export interface ShipmentStatusHistoryResponse {
  id: string;

  status: ShipmentStatus;
  note: string | null;
  createdAt: Date;
}
export interface SimpleShipmentResponse {
  id: string;
  type: ShipmentType;
  pallets: number;
  requestedDate: Date;
  status: ShipmentStatus;
  handlingFeePerPallet?: number | null;
  totalHandlingFee?: number | null;
}
export interface ShipmentResponse {
  type: ShipmentType;
  pallets: number;
  batchNumber: string | null;

  requestedDate: Date;
  scheduledDate: Date | null;
  arrivalDate: Date | null;
  dispatchDate: Date | null;

  specialHandling: string | null;
  status: ShipmentStatus;

  handlingFeePerPallet: number | null;
  totalHandlingFee: number | null;

  referenceNumber: string | null;
  dock: string | null;
  slaHours: number | null;
  specialInstructions: string | null;
  notes: string | null;

  createdAt: Date;
  updatedAt: Date;

  statusHistory?: ShipmentStatusHistoryResponse[];
}

export interface BookingShipmentSummary {
  requiresInboundHandling: boolean;
  expectedInboundDate?: Date;
  requiresOutboundHandling: boolean;
  expectedOutboundDate?: Date;
  inboundReceived?: Date;
}
