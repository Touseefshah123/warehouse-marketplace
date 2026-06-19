import { InvoiceEntity } from '../../../entities/payments/invoice.entity';

export interface ICreateDueInvoiceParams {
  bookingId: string;
  periodStart: Date;
  periodEnd: Date;
  dueDate: Date;
  baseAmount: number;
  buyerCommissionAmount: number;
  warehouseCommissionAmount: number;
  totalDue: number;
}

export interface ICreateDueInvoiceResponse extends InvoiceEntity {}
