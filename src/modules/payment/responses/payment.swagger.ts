import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import {
  BuyerFinanceListResponseDto,
  BuyerInvoiceDetailResponseDto,
  BuyerInvoiceHistoryResponseDto,
  BillingOverviewResponseDto,
  PayInvoiceResponseDto,
  SellerFinanceListResponseDto,
  SellerFinanceOverviewResponseDto,
  SellerFinanceRecordResponseDto,
} from './dtos/finance.response.dto';
import { PayInvoiceDto } from '../dtos/pay-invoice.dto';

export function ApiPayRecurringInvoice() {
  return applyDecorators(
    ApiOperation({
      summary: 'Pay a recurring invoice',
      description:
        'Pays a DUE or OVERDUE invoice for the authenticated buyer. The `amount` must match the invoice `totalDue` exactly. Marks the invoice as PAID and resets the booking billing state to CURRENT.',
    }),
    ApiParam({ name: 'invoiceId', description: 'Invoice UUID' }),
    ApiBody({ type: PayInvoiceDto }),
    ApiOkResponse({ type: PayInvoiceResponseDto }),
    ApiNotFoundResponse({ description: 'Invoice not found' }),
    ApiForbiddenResponse({ description: 'Invoice does not belong to this buyer' }),
    ApiConflictResponse({ description: 'Invoice already paid' }),
  );
}

export function ApiGetBuyerFinance() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer finance overview',
      description:
        'Returns finance stats (this month spend, outstanding balance, invoices issued, next billing date) and paginated invoice list for the authenticated buyer. PENDING bookings are excluded as they have no payment record.',
    }),
    ApiOkResponse({ type: BuyerFinanceListResponseDto }),
  );
}

export function ApiGetBuyerInvoiceHistory() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer invoice history for a booking',
      description:
        'Returns a paginated list of paid invoices for the same booking as the given invoice — period (paidAt), amount, and status. Used to populate the Invoice History table on the Transaction Details page.',
    }),
    ApiParam({ name: 'invoiceId', description: 'Invoice UUID' }),
    ApiOkResponse({ type: BuyerInvoiceHistoryResponseDto }),
    ApiNotFoundResponse({ description: 'Invoice not found' }),
  );
}

export function ApiGetBuyerInvoiceDetail() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer invoice detail',
      description:
        'Returns full invoice detail for a specific invoice — billing breakdown (storage + handling), payment information (masked card, transaction ID, status), summary, and quick info.',
    }),
    ApiParam({ name: 'invoiceId', description: 'Invoice UUID' }),
    ApiOkResponse({ type: BuyerInvoiceDetailResponseDto }),
    ApiNotFoundResponse({ description: 'Invoice not found' }),
  );
}

export function ApiGetSellerFinanceOverview() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller finance overview',
      description:
        "Returns this month's net revenue, pending payouts, and a storage utilization breakdown by type (DRY, AC, COOL, FROZEN) showing used capacity and share percentage for the donut chart.",
    }),
    ApiOkResponse({ type: SellerFinanceOverviewResponseDto }),
  );
}

export function ApiGetSellerInvoiceHistory() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller invoice history for a booking',
      description:
        'Returns a paginated list of paid invoices for the same booking as the given invoice, owned by the authenticated seller — paid date, amount, and status.',
    }),
    ApiParam({ name: 'invoiceId', description: 'Invoice UUID' }),
    ApiOkResponse({ type: BuyerInvoiceHistoryResponseDto }),
    ApiNotFoundResponse({ description: 'Invoice not found' }),
  );
}

export function ApiGetBillingOverview() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller billing overview for a booking',
      description:
        'Returns a paginated list of paid invoices for a specific booking owned by the authenticated seller — invoice number, paid date, and amount.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: BillingOverviewResponseDto }),
    ApiNotFoundResponse({ description: 'Booking not found or access denied' }),
  );
}

export function ApiGetSellerFinance() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller finance list',
      description:
        'Returns finance stats (this month revenue, pending payout, platform commission, last payout date) and paginated monthly earnings history for the authenticated seller.',
    }),
    ApiOkResponse({ type: SellerFinanceListResponseDto }),
  );
}

export function ApiGetSellerFinanceRecord() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller finance record detail',
      description:
        'Returns financial record detail for a monthly payout period. Use the `periodKey` returned by GET /finance/seller, for example 2026-02-01.',
    }),
    ApiParam({
      name: 'periodStart',
      description: 'Monthly period key in YYYY-MM-DD format',
      example: '2026-02-01',
    }),
    ApiOkResponse({ type: SellerFinanceRecordResponseDto }),
    ApiNotFoundResponse({ description: 'Finance record not found' }),
  );
}
