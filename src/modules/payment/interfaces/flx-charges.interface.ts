export interface IFlxCharges {
  id: string;
  buyerCommissionRate: number;
  warehouseCommissionRate: number;
  lateFeePerCycle: number;
  graceDays: number;
  autoCancelAfterMissed: number;
  paymentDueDays: number;
  updatedBy: string | null;
  updatedAt: Date;
}
