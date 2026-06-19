import { InvoiceStatus } from '../../../constants/enums/payment-method.enum';
import { PaymentStatus } from '../../../constants/enums/paymentStatus.enum';
import { BillingFrequency } from '../../../constants/enums/payment-method.enum';
// ── Buyer Finance ────────────────────────────────────────────────────────────

export interface IBuyerFinanceStats {
  thisMonthSpend: number;
  outstandingBalance: number;
  invoicesIssued: number;
  nextBillingDate: Date | null;
}

export interface IBuyerInvoiceItem {
  invoiceId: string;
  invoiceNumber: string;
  warehouse: string;
  frequency: BillingFrequency;
  billingPeriodStart: Date;
  billingPeriodEnd: Date;
  amount: number;
  paymentMethod: string | null;
  status: InvoiceStatus;
  date: Date | null;
}

export interface IBuyerFinanceListResponse {
  stats: IBuyerFinanceStats;
  total: number;
  page: number;
  limit: number;
  invoices: IBuyerInvoiceItem[];
}

export interface IBuyerInvoiceDetail {
  billingBreakdown: {
    storageCharges: number;
    buyerCommission: number;
    handlingFees: number;
    lateFee: number;
    totalPaid: number;
  };
  paymentInformation: {
    paymentMethod: string;
    maskedCard: string;
    transactionId: string;
    paymentStatus: PaymentStatus | null;
  };
  summary: {
    invoiceNumber: string;
    warehouse: string;
    status: InvoiceStatus;
  };
  quickInfo: {
    billingPeriodStart: Date;
    billingPeriodEnd: Date;
    amount: number;
    paymentDate: Date | null;
  };
}

// ── Seller Finance ───────────────────────────────────────────────────────────

export interface ISellerFinanceStats {
  thisMonthRevenue: number;
  pendingPayout: number;
  platformCommission: number;
  lastPayoutDate: Date | null;
}

export interface ISellerPayoutItem {
  periodKey: string;
  periodStart: Date;
  periodEnd: Date;
  grossRevenue: number;
  commission: number;
  netEarnings: number;
  payoutDate: Date | null;
  status: string;
}

export interface ISellerFinanceListResponse {
  stats: ISellerFinanceStats;
  total: number;
  page: number;
  limit: number;
  payouts: ISellerPayoutItem[];
}

export interface ISellerFinancePaymentHistoryItem {
  period: string;
  amount: number;
  status: InvoiceStatus;
}

export interface ISellerFinanceRecordResponse {
  revenueBreakdown: {
    storageCharges: number;
    handlingFees: number;
    total: number;
  };
  payoutInformation: {
    payoutDate: Date | null;
    payoutMethod: string;
    transactionId: string | null;
  };
  summary: {
    invoiceId: string | null;
    invoiceNumber: string | null;
    customer: string;
    status: InvoiceStatus | null;
  };
  quickInfo: {
    billingPeriodStart: Date | null;
    billingPeriodEnd: Date | null;
    grossAmount: number;
    commission: number;
    netEarnings: number;
  };
  platformDeductions: {
    commissionRate: number;
    totalCommission: number;
    netTransferAmount: number;
  };
  paymentHistory: ISellerFinancePaymentHistoryItem[];
}

export interface IStorageUtilizationItem {
  storageType: string;
  usedCapacity: number;
  sharePercentage: number;
}

export interface ISellerFinanceOverview {
  thisMonthRevenue: number;
  pendingPayouts: number;
  storageUtilization: IStorageUtilizationItem[];
}
export interface IBillingOverviewItem {
  paidAt: Date;
  invoiceNumber: string;
  amount: number;
  status: InvoiceStatus;
}

export interface IBuyerInvoiceHistoryItem {
  paidAt: Date | null;
  amount: number;
  status: InvoiceStatus;
}

export interface IBuyerInvoiceHistoryResponse {
  total: number;
  page: number;
  limit: number;
  invoices: IBuyerInvoiceHistoryItem[];
}

export interface BillingOverViewResponse {
  total: number;
  page: number;
  limit: number;
  invoices: IBillingOverviewItem[];
}
