export enum Services {
  PACKING = 'PACKING',
  INVENTORY = 'INVENTORY',
}
export enum InventoryStatus {
  NORMAL = 'NORMAL',
  LOW_STOCK = 'LOW_STOCK',
  EXPIRING = 'EXPIRING',
  EXPIRED = 'EXPIRED',
}
export enum HandlingStatus {
  DISPATCHED = 'DISPATCHED',
  RECIEVED = 'RECEIVED',
}
export enum HandlingType {
  INBOUND = 'INBOUND',
  OUTBOUND = 'OUTBOUND',
}
