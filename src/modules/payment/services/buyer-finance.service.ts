import { Injectable, HttpStatus } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UserService } from '../../users/user.service';
import { PaginationService } from '../../common/pagination.service';
import { BookingQueryDto } from '../../booking/dtos/booking-history-query.dto';
import {
  IBuyerFinanceListResponse,
  IBuyerFinanceStats,
  IBuyerInvoiceDetail,
  IBuyerInvoiceHistoryResponse,
} from '../interfaces/finance.interface';
import { AppException } from '../../../exceptions/app.exception';
import { InvoiceService } from './invoice.service';
import { PaymentService } from './payment.service';
import { DateService } from '../../common/date.service';
import { InvoiceEntity } from '../../../entities/payments/invoice.entity';
import {
  BillingState,
  InvoiceStatus,
} from '../../../constants/enums/payment-method.enum';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { PayInvoiceDto } from '../dtos/pay-invoice.dto';

@Injectable()
export class BuyerFinanceService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly invoiceService: InvoiceService,
    private readonly paymentService: PaymentService,
    private readonly dateService: DateService,
  ) {}

  private maskCard(cardNumber: string): string {
    return `**** **** **** ${cardNumber.slice(-4)}`;
  }

  async getBuyerFinance(
    userId: string,
    query: BookingQueryDto,
  ): Promise<IBuyerFinanceListResponse> {
    const buyer = await this.userService.getBuyerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);
    const { firstDay, lastDay } = this.dateService.currentMonthWindow();

    const [statsResult, [invoices, total], nextBillingRow] = await Promise.all([
      this.invoiceService.getBuyerFinanceStats(buyer.id, firstDay, lastDay),

      this.invoiceService.getBuyerInvoiceList(
        buyer.id,
        skip,
        limit,
        query.startDate,
        query.endDate,
      ),

      this.dataSource
        .createQueryBuilder()
        .select('bp."nextBillingDate"', 'nextBillingDate')
        .from('booking_billing_plan', 'bp')
        .innerJoin('booking', 'b', 'b.id = bp."bookingId"')
        .where('b."buyerId" = :buyerId', { buyerId: buyer.id })
        .andWhere('b.status IN (:...activeStatuses)', {
          activeStatuses: ['UPCOMING', 'IN_PROGRESS'],
        })
        .orderBy('bp."nextBillingDate"', 'ASC')
        .getRawOne<{ nextBillingDate: Date }>(),
    ]);

    const stats: IBuyerFinanceStats = {
      thisMonthSpend: Number(statsResult?.thisMonthSpend ?? 0),
      outstandingBalance: Number(statsResult?.outstandingBalance ?? 0),
      invoicesIssued: Number(statsResult?.invoicesIssued ?? 0),
      nextBillingDate: nextBillingRow?.nextBillingDate ?? null,
    };

    return {
      stats,
      total,
      page,
      limit,
      invoices: invoices.map((inv) => {
        const payment = inv.payments?.[0] ?? null;
        const frequency = inv.booking?.billingPlan?.frequency ?? null;
        return {
          invoiceId: inv.id,
          invoiceNumber: inv.invoiceNumber,
          warehouse: inv.booking?.listing?.location ?? '',
          billingPeriodStart: inv.periodStart,
          billingPeriodEnd: inv.periodEnd,
          frequency: frequency,
          amount: Number(inv.totalDue),
          paymentMethod: payment
            ? this.maskCard(payment.cardNumber ?? '')
            : null,
          status: inv.status,
          date: inv.paidAt,
        };
      }),
    };
  }

  async buyerInvoiceHistory(
    userId: string,
    invoiceId: string,
    query: BookingQueryDto,
  ): Promise<IBuyerInvoiceHistoryResponse> {
    const buyer = await this.userService.getBuyerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);

    const invoice = await this.invoiceService.findOwnedByBuyer(
      invoiceId,
      buyer.id,
    );

    if (!invoice) {
      throw new AppException(
        'INVOICE_NOT_FOUND',
        'Invoice not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const [invoices, total] = await this.invoiceService.findPaidByBooking(
      invoice.bookingId,
      skip,
      limit,
    );

    return {
      total,
      page,
      limit,
      invoices: invoices.map((inv) => ({
        paidAt: inv.paidAt,
        amount: Number(inv.totalDue),
        status: inv.status,
      })),
    };
  }

  async getBuyerInvoiceDetail(
    userId: string,
    invoiceId: string,
  ): Promise<IBuyerInvoiceDetail> {
    const buyer = await this.userService.getBuyerContext(userId);

    const invoice = await this.invoiceService.findDetailForBuyer(
      invoiceId,
      buyer.id,
    );

    if (!invoice) {
      throw new AppException(
        'INVOICE_NOT_FOUND',
        'Invoice not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const handlingFees = parseFloat(
      (
        Number(invoice.totalDue) -
        Number(invoice.baseAmount) -
        Number(invoice.buyerCommissionAmount) -
        Number(invoice.lateFeeCharged)
      ).toFixed(2),
    );

    const payment = invoice.payments?.[0] ?? null;

    return {
      billingBreakdown: {
        storageCharges: Number(invoice.baseAmount),
        buyerCommission: Number(invoice.buyerCommissionAmount),
        handlingFees: Math.max(0, handlingFees),
        lateFee: Number(invoice.lateFeeCharged),
        totalPaid: Number(invoice.totalDue),
      },
      paymentInformation: {
        paymentMethod: 'Credit Card',
        maskedCard: this.maskCard(payment?.cardNumber ?? ''),
        transactionId: payment?.transactionId ?? '',
        paymentStatus: payment?.paymentStatus ?? null,
      },
      summary: {
        invoiceNumber: invoice.invoiceNumber,
        warehouse: invoice.booking?.listing?.location ?? '',
        status: invoice.status,
      },
      quickInfo: {
        billingPeriodStart: invoice.periodStart,
        billingPeriodEnd: invoice.periodEnd,
        amount: Number(invoice.totalDue),
        paymentDate: invoice.paidAt,
      },
    };
  }

  async payRecurringInvoice(
    userId: string,
    invoiceId: string,
    dto: PayInvoiceDto,
  ): Promise<{ message: string; paymentId: string }> {
    const buyer = await this.userService.getBuyerContext(userId);

    return this.dataSource.transaction(async (manager) => {
      const found = await this.invoiceService.findForPayment(
        invoiceId,
        manager,
      );

      if (!found) {
        throw new AppException(
          'INVOICE_NOT_FOUND',
          'Invoice not found',
          HttpStatus.NOT_FOUND,
        );
      }

      const { invoice, booking } = found;

      if (booking.buyerId !== buyer.id) {
        throw new AppException(
          'INVOICE_ACCESS_DENIED',
          'You do not own this invoice',
          HttpStatus.FORBIDDEN,
        );
      }

      if (invoice.status === InvoiceStatus.PAID) {
        throw new AppException(
          'INVOICE_ALREADY_PAID',
          'This invoice has already been paid',
          HttpStatus.CONFLICT,
        );
      }
      if (invoice.status === InvoiceStatus.UPCOMING) {
        throw new AppException(
          'INVOICE_NOT_YET_DUE',
          'This invoice is not yet due for payment',
          HttpStatus.BAD_REQUEST,
        );
      }
      if (invoice.status === InvoiceStatus.FAILED) {
        throw new AppException(
          'INVOICE_FAILED',
          'This invoice is in a failed state and cannot be paid',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (booking.status === BookingStatus.CANCELLED) {
        throw new AppException(
          'BOOKING_CANCELLED',
          'Cannot pay invoice for a cancelled booking',
          HttpStatus.BAD_REQUEST,
        );
      }
      if (booking.billingState === BillingState.DEFAULTED) {
        throw new AppException(
          'BOOKING_DEFAULTED',
          'Cannot pay invoice for a defaulted booking',
          HttpStatus.BAD_REQUEST,
        );
      }

      if (
        Math.round(Number(dto.amount) * 100) !==
        Math.round(Number(invoice.totalDue) * 100)
      ) {
        throw new AppException(
          'PAYMENT_AMOUNT_MISMATCH',
          `Payment amount (${dto.amount}) does not match invoice total (${invoice.totalDue})`,
          HttpStatus.BAD_REQUEST,
        );
      }

      const saved = await this.paymentService.savePayment(manager, {
        invoiceId: invoice.id,
        cardholderName: dto.cardholderName,
        cardNumber: dto.cardNumber,
        expiryDate: dto.expiryDate,
        billingName: dto.billingName,
        billingAddress: dto.billingAddress,
        country: dto.country,
        city: dto.city,
        postalCode: dto.postalCode,
        amount: dto.amount,
        currency: dto.currency,
      });

      await manager.update(InvoiceEntity, invoice.id, {
        status: InvoiceStatus.PAID,
        paidAt: new Date(),
      });

      await manager
        .createQueryBuilder()
        .update('booking')
        .set({
          billingState: BillingState.CURRENT,
          lastPaymentDate: new Date(),
        })
        .where('id = :id', { id: booking.id })
        .execute();

      return { message: 'Invoice paid successfully', paymentId: saved.id };
    });
  }
}
