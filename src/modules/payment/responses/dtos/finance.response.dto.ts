import { ApiProperty } from '@nestjs/swagger';
import { PaymentStatus } from '../../../../constants/enums/paymentStatus.enum';
import { BillingFrequency } from '../../../../constants/enums/payment-method.enum';

// ── Buyer Finance ────────────────────────────────────────────────────────────

export class BuyerFinanceStatsDto {
  @ApiProperty({ example: 9200, description: 'Total spend this month (SAR)' })
  thisMonthSpend: number;

  @ApiProperty({ example: 0, description: 'Outstanding unpaid balance (SAR)' })
  outstandingBalance: number;

  @ApiProperty({ example: 4, description: 'Total invoices issued' })
  invoicesIssued: number;

  @ApiProperty({
    example: '2026-03-01',
    nullable: true,
    description: 'Next billing date',
  })
  nextBillingDate: Date | null;
}

export class BuyerInvoiceItemDto {
  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  invoiceId: string;

  @ApiProperty({ example: 'INV-2026-014' })
  invoiceNumber: string;

  @ApiProperty({ example: 'Riyadh North Facility' })
  warehouse: string;

  @ApiProperty({ example: '2026-02-01' })
  billingPeriodStart: Date;

  @ApiProperty({ example: '2026-04-30' })
  billingPeriodEnd: Date;
  @ApiProperty({ example: 7200 })
  frequency: BillingFrequency;
  @ApiProperty({ example: 7200 })
  amount: number;

  @ApiProperty({ example: 'Credit Card' })
  paymentMethod: string;

  @ApiProperty({ enum: PaymentStatus, example: PaymentStatus.PAID })
  status: PaymentStatus;

  @ApiProperty({ example: '2026-02-01T00:00:00.000Z' })
  date: Date;
}

export class BuyerFinanceListResponseDto {
  @ApiProperty({ type: () => BuyerFinanceStatsDto })
  stats: BuyerFinanceStatsDto;

  @ApiProperty({ example: 6 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ type: () => [BuyerInvoiceItemDto] })
  invoices: BuyerInvoiceItemDto[];
}

export class BillingBreakdownDto {
  @ApiProperty({ example: 7200, description: 'Monthly storage charges (SAR)' })
  storageCharges: number;

  @ApiProperty({ example: 720, description: 'Buyer platform commission (SAR)' })
  buyerCommission: number;

  @ApiProperty({
    example: 1200,
    description: 'Inbound + outbound handling fees (SAR)',
  })
  handlingFees: number;

  @ApiProperty({ example: 0, description: 'Late fee charged (SAR)' })
  lateFee: number;

  @ApiProperty({ example: 9120, description: 'Total amount paid (SAR)' })
  totalPaid: number;
}

export class PayInvoiceResponseDto {
  @ApiProperty({ example: 'Invoice paid successfully' })
  message: string;

  @ApiProperty({ example: 'a1b2c3d4-1234-5678-abcd-ef0123456789' })
  paymentId: string;
}

export class PaymentInformationDto {
  @ApiProperty({ example: 'Credit Card' })
  paymentMethod: string;

  @ApiProperty({ example: '**** **** **** 4821' })
  maskedCard: string;

  @ApiProperty({ example: 'TX-98213455' })
  transactionId: string;

  @ApiProperty({ enum: PaymentStatus, example: PaymentStatus.PAID })
  paymentStatus: PaymentStatus;
}

export class InvoiceSummaryDto {
  @ApiProperty({ example: 'INV-2026-014' })
  invoiceNumber: string;

  @ApiProperty({ example: 'Riyadh North Facility' })
  warehouse: string;

  @ApiProperty({ enum: PaymentStatus, example: PaymentStatus.PAID })
  status: PaymentStatus;
}

export class InvoiceQuickInfoDto {
  @ApiProperty({ example: '2026-02-01' })
  billingPeriodStart: Date;

  @ApiProperty({ example: '2026-04-30' })
  billingPeriodEnd: Date;

  @ApiProperty({ example: 7200 })
  amount: number;

  @ApiProperty({ example: '2026-02-01T00:00:00.000Z', nullable: true })
  paymentDate: Date | null;
}

export class BuyerInvoiceDetailResponseDto {
  @ApiProperty({ type: () => BillingBreakdownDto })
  billingBreakdown: BillingBreakdownDto;

  @ApiProperty({ type: () => PaymentInformationDto })
  paymentInformation: PaymentInformationDto;

  @ApiProperty({ type: () => InvoiceSummaryDto })
  summary: InvoiceSummaryDto;

  @ApiProperty({ type: () => InvoiceQuickInfoDto })
  quickInfo: InvoiceQuickInfoDto;
}

// ── Buyer Invoice History ────────────────────────────────────────────────────

export class BuyerInvoiceHistoryItemDto {
  @ApiProperty({
    example: '2026-02-15T10:30:00.000Z',
    nullable: true,
    description: 'Date the invoice was paid',
  })
  paidAt: Date | null;

  @ApiProperty({ example: 7200, description: 'Invoice amount (SAR)' })
  amount: number;

  @ApiProperty({ example: 'PAID', description: 'Invoice status' })
  status: string;
}

export class BuyerInvoiceHistoryResponseDto {
  @ApiProperty({ example: 5 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ type: () => [BuyerInvoiceHistoryItemDto] })
  invoices: BuyerInvoiceHistoryItemDto[];
}

// ── Seller Billing Overview ──────────────────────────────────────────────────

export class BillingOverviewItemDto {
  @ApiProperty({
    example: '2026-02-15T10:30:00.000Z',
    description: 'Date the invoice was paid',
  })
  paidAt: Date;

  @ApiProperty({ example: 'INV-2026-014' })
  invoiceNumber: string;

  @ApiProperty({ example: 7200, description: 'Total invoice amount (SAR)' })
  amount: number;

  @ApiProperty({ example: 'PAID', description: 'Invoice status' })
  status: string;
}

export class BillingOverviewResponseDto {
  @ApiProperty({ example: 12 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ type: () => [BillingOverviewItemDto] })
  invoices: BillingOverviewItemDto[];
}

// ── Seller Finance Overview ──────────────────────────────────────────────────

export class StorageUtilizationItemDto {
  @ApiProperty({
    example: 'DRY',
    description: 'Storage type (DRY, AC, COOL, FROZEN)',
  })
  storageType: string;

  @ApiProperty({ example: 68000, description: 'Pallets currently in use' })
  usedCapacity: number;

  @ApiProperty({ example: 68, description: 'Share of total used capacity (%)' })
  sharePercentage: number;
}

export class SellerFinanceOverviewResponseDto {
  @ApiProperty({
    example: 142500,
    description: "This month's net revenue (SAR)",
  })
  thisMonthRevenue: number;

  @ApiProperty({
    example: 38200,
    description: 'Pending payout after commission (SAR)',
  })
  pendingPayouts: number;

  @ApiProperty({ type: () => [StorageUtilizationItemDto] })
  storageUtilization: StorageUtilizationItemDto[];
}

// ── Seller Finance ───────────────────────────────────────────────────────────

export class SellerFinanceStatsDto {
  @ApiProperty({
    example: 142500,
    description: "This month's total revenue (SAR)",
  })
  thisMonthRevenue: number;

  @ApiProperty({
    example: 38200,
    description: 'Revenue pending payout after commission (SAR)',
  })
  pendingPayout: number;

  @ApiProperty({
    example: 8550,
    description: 'Platform commission deducted (SAR)',
  })
  platformCommission: number;

  @ApiProperty({ example: '2026-01-28T00:00:00.000Z', nullable: true })
  lastPayoutDate: Date | null;
}

export class SellerPayoutItemDto {
  @ApiProperty({
    example: '2026-01-01',
    description: 'Use this value to fetch the finance record detail',
  })
  periodKey: string;

  @ApiProperty({ example: '2026-01-01' })
  periodStart: Date;

  @ApiProperty({ example: '2026-01-31' })
  periodEnd: Date;

  @ApiProperty({ example: 142500 })
  grossRevenue: number;

  @ApiProperty({ example: 8550, description: 'Platform commission (SAR)' })
  commission: number;

  @ApiProperty({ example: 133950 })
  netEarnings: number;

  @ApiProperty({ example: '2026-02-01T00:00:00.000Z', nullable: true })
  payoutDate: Date | null;

  @ApiProperty({ example: 'PAID' })
  status: string;
}

export class SellerFinanceListResponseDto {
  @ApiProperty({ type: () => SellerFinanceStatsDto })
  stats: SellerFinanceStatsDto;

  @ApiProperty({ example: 9 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ type: () => [SellerPayoutItemDto] })
  payouts: SellerPayoutItemDto[];
}

export class SellerFinanceRevenueBreakdownDto {
  @ApiProperty({ example: 7200 })
  storageCharges: number;

  @ApiProperty({ example: 1200 })
  handlingFees: number;

  @ApiProperty({ example: 9200 })
  total: number;
}

export class SellerFinancePayoutInformationDto {
  @ApiProperty({ example: '2026-02-28T00:00:00.000Z', nullable: true })
  payoutDate: Date | null;

  @ApiProperty({ example: 'Bank Transfer' })
  payoutMethod: string;

  @ApiProperty({ example: 'TRX-889124', nullable: true })
  transactionId: string | null;
}

export class SellerFinanceRecordSummaryDto {
  @ApiProperty({
    example: '9e9274c5-46f3-4788-96df-d9fd20d78193',
    nullable: true,
  })
  invoiceId: string | null;

  @ApiProperty({ example: 'INV-2026-014', nullable: true })
  invoiceNumber: string | null;

  @ApiProperty({ example: 'Gulf Trade Ventures LLC' })
  customer: string;

  @ApiProperty({ example: 'PAID', nullable: true })
  status: string | null;
}

export class SellerFinanceQuickInfoDto {
  @ApiProperty({ example: '2026-02-01', nullable: true })
  billingPeriodStart: Date | null;

  @ApiProperty({ example: '2026-02-28', nullable: true })
  billingPeriodEnd: Date | null;

  @ApiProperty({ example: 9200 })
  grossAmount: number;

  @ApiProperty({ example: 552 })
  commission: number;

  @ApiProperty({ example: 8648 })
  netEarnings: number;
}

export class SellerFinancePlatformDeductionsDto {
  @ApiProperty({ example: 6 })
  commissionRate: number;

  @ApiProperty({ example: 552 })
  totalCommission: number;

  @ApiProperty({ example: 8648 })
  netTransferAmount: number;
}

export class SellerFinancePaymentHistoryItemDto {
  @ApiProperty({ example: 'Feb 2026' })
  period: string;

  @ApiProperty({ example: 7200 })
  amount: number;

  @ApiProperty({ example: 'PAID' })
  status: string;
}

export class SellerFinanceRecordResponseDto {
  @ApiProperty({ type: () => SellerFinanceRevenueBreakdownDto })
  revenueBreakdown: SellerFinanceRevenueBreakdownDto;

  @ApiProperty({ type: () => SellerFinancePayoutInformationDto })
  payoutInformation: SellerFinancePayoutInformationDto;

  @ApiProperty({ type: () => SellerFinanceRecordSummaryDto })
  summary: SellerFinanceRecordSummaryDto;

  @ApiProperty({ type: () => SellerFinanceQuickInfoDto })
  quickInfo: SellerFinanceQuickInfoDto;

  @ApiProperty({ type: () => SellerFinancePlatformDeductionsDto })
  platformDeductions: SellerFinancePlatformDeductionsDto;

  @ApiProperty({ type: () => [SellerFinancePaymentHistoryItemDto] })
  paymentHistory: SellerFinancePaymentHistoryItemDto[];
}
