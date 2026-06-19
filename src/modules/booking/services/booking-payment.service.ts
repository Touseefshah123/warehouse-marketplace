import { HttpStatus, Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { BookingPriceBreakdownEntity } from '../../../entities/bookings/booking-price-breakdown.entity';
import { BookingBillingPlanEntity } from '../../../entities/bookings/booking-billing-plan.entity';
import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import {
  BillingCycleDays,
  BillingFrequency,
  BillingState,
} from '../../../constants/enums/payment-method.enum';
import {
  CalculateBookingPriceParams,
  IConfirmPaymentResponse,
} from '../interfaces/booking.interface';
import { ConfirmPaymentDto } from '../dtos/confirm-payment.dto';
import { UserService } from '../../users/user.service';
import { TransactionService } from '../../common/transaction-manager.service';
import { PaymentService } from '../../payment/services/payment.service';
import { FlxChargesService } from '../../payment/services/flx-charges.service';
import { InvoiceService } from '../../payment/services/invoice.service';
import { AppException } from '../../../exceptions/app.exception';
import { bookingNotifyGateway } from '../../sockets/gateways/bookingNotify.gateway';
import { Logger } from '@nestjs/common';
import { ListingHelperService } from '../../listing/services/listing-helper.service';
@Injectable()
export class PaymentDetailService {
  private readonly logger = new Logger(PaymentDetailService.name);
  constructor(
    private readonly userService: UserService,
    private readonly tx: TransactionService,
    private readonly paymentService: PaymentService,
    private readonly flxChargesService: FlxChargesService,
    private readonly invoiceService: InvoiceService,
    private readonly gateway: bookingNotifyGateway,
    private readonly listingHelper: ListingHelperService,
  ) {}

  private async emitNewBookingEvent(payload: {
    clerkUserId: string;
    data: any;
  }) {
    try {
      this.gateway.emitNewBookingRequest(payload.clerkUserId, payload.data);
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));

      this.logger.error(
        'Socket emit failed for new booking request',
        error.stack || error.message,
      );
    }
  }

  private cycleDays(frequency: BillingFrequency): number {
    if (frequency === BillingFrequency.DAILY) return 1;
    if (frequency === BillingFrequency.WEEKLY) return 7;
    return 30;
  }

  private periodEndDate(start: Date, frequency: BillingFrequency): Date {
    const d = new Date(start);
    d.setDate(d.getDate() + this.cycleDays(frequency) - 1);
    return d;
  }

  async calculateAndSaveBreakdown(
    params: CalculateBookingPriceParams,
    manager: EntityManager,
  ): Promise<BookingPriceBreakdownEntity> {
    const {
      bookingId,
      durationInDays,
      billingFrequency,
      buyerCommissionRate,
      pricePerPallet,
      numberOfPallets,
      handlingFees,
      minimumVolumeDiscount,
      volumeDiscountsPercentage,
      maximumDurationDiscount,
      longTermDiscountsPercentage,
    } = params;

    const ratePerPallet = Number(pricePerPallet);
    const dailyRate = ratePerPallet / 30;
    const monthlyCost = numberOfPallets * ratePerPallet;
    const durationMonths = parseFloat((durationInDays / 30).toFixed(4));
    const storageCost = numberOfPallets * dailyRate * durationInDays;

    const volumeDiscount =
      minimumVolumeDiscount != null &&
      volumeDiscountsPercentage != null &&
      numberOfPallets >= minimumVolumeDiscount
        ? storageCost * (volumeDiscountsPercentage / 100)
        : 0;

    const longTermDiscount =
      maximumDurationDiscount != null &&
      longTermDiscountsPercentage != null &&
      durationInDays >= maximumDurationDiscount
        ? storageCost * (longTermDiscountsPercentage / 100)
        : 0;

    const discountAmount = volumeDiscount + longTermDiscount;
    const handlingFee = Number(handlingFees ?? 0);
    const subtotal = Math.max(0, storageCost - discountAmount) + handlingFee;

    const totalFrequencyPay =
      billingFrequency === BillingFrequency.FULL
        ? durationInDays
        : this.cycleDays(billingFrequency);
    const pay = numberOfPallets * dailyRate * totalFrequencyPay;
    const buyerCommission = pay * (Number(buyerCommissionRate) / 100);
    const dueNow = parseFloat((pay + buyerCommission + handlingFee).toFixed(2));

    const breakdown = manager.create(BookingPriceBreakdownEntity, {
      bookingId,
      ratePerPallet,
      monthlyCost,
      durationMonths,
      handlingFees: handlingFee,
      discountAmount,
      subtotal,
      dueNow,
    });

    return manager.save(breakdown);
  }

  async confirmPayment(
    bookingId: string,
    userId: string,
    dto: ConfirmPaymentDto,
  ): Promise<IConfirmPaymentResponse> {
    const buyer = await this.userService.getBuyerContext(userId);

    const result = await this.tx.run(async (manager) => {
      const booking = await manager.findOne(BookingEntity, {
        where: { id: bookingId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!booking) {
        throw new AppException(
          'BOOKING_NOT_FOUND',
          'Booking not found',
          HttpStatus.NOT_FOUND,
        );
      }
      if (booking.buyerId !== buyer.id) {
        throw new AppException(
          'BOOKING_ACCESS_DENIED',
          'You do not own this booking',
          HttpStatus.FORBIDDEN,
        );
      }
      if (booking.status !== BookingStatus.INCOMPLETE) {
        throw new AppException(
          'BOOKING_INVALID_STATUS',
          `Booking is already ${booking.status}. Only INCOMPLETE bookings can be paid`,
          HttpStatus.BAD_REQUEST,
        );
      }

      const [breakdown, billingPlan, charges, sellerSocketInfo] =
        await Promise.all([
          manager.findOneBy(BookingPriceBreakdownEntity, { bookingId }),
          manager.findOneBy(BookingBillingPlanEntity, { bookingId }),
          this.flxChargesService.getCharges(),
          this.userService.getUserByListingId(booking.listingId),
        ]);

      if (!breakdown) {
        throw new AppException(
          'PRICE_BREAKDOWN_NOT_FOUND',
          'Price breakdown not found for this booking',
          HttpStatus.NOT_FOUND,
        );
      }
      if (!billingPlan) {
        throw new AppException(
          'BILLING_PLAN_NOT_FOUND',
          'Billing plan not found for this booking',
          HttpStatus.NOT_FOUND,
        );
      }

      if (
        Math.round(Number(dto.amount) * 100) !==
        Math.round(Number(breakdown.dueNow) * 100)
      ) {
        throw new AppException(
          'PAYMENT_AMOUNT_MISMATCH',
          `Payment amount (${dto.amount}) does not match the required amount (${breakdown.dueNow})`,
          HttpStatus.BAD_REQUEST,
        );
      }

      await this.listingHelper.validateBookingCapacityForPayment(manager, {
        listingId: booking.listingId,
        bookingId: booking.id,
        numberOfPallets: booking.numberOfPallets,
        startDate: booking.startDate,
        endDate: booking.endDate,
      });

      const isFull = billingPlan.frequency === BillingFrequency.FULL;
      const periodStart = new Date(booking.startDate);
      const periodEnd = isFull
        ? new Date(booking.endDate)
        : this.periodEndDate(periodStart, billingPlan.frequency);
      const cycleDays = isFull
        ? Math.round(
            (new Date(booking.endDate).getTime() - periodStart.getTime()) /
              (1000 * 60 * 60 * 24),
          )
        : this.cycleDays(billingPlan.frequency);
      const dailyRate =
        Number(breakdown.ratePerPallet) / BillingCycleDays.MONTHLY;
      const baseAmount = parseFloat(
        (booking.numberOfPallets * dailyRate * cycleDays).toFixed(2),
      );
      const buyerCommissionAmount = parseFloat(
        (baseAmount * (Number(charges.buyerCommissionRate ?? 0) / 100)).toFixed(
          2,
        ),
      );
      const warehouseCommissionAmount = parseFloat(
        (
          baseAmount *
          (Number(charges.warehouseCommissionRate ?? 0) / 100)
        ).toFixed(2),
      );
      const handlingFees = Number(breakdown.handlingFees);
      const totalDue = parseFloat(
        (baseAmount + buyerCommissionAmount + handlingFees).toFixed(2),
      );

      const dueDate = new Date(periodStart);
      dueDate.setDate(dueDate.getDate() + Number(charges.paymentDueDays ?? 3));

      if (
        await this.invoiceService.existsForPeriod(
          bookingId,
          periodStart,
          manager,
        )
      ) {
        throw new AppException(
          'INVOICE_ALREADY_EXISTS',
          'Payment for this booking period has already been processed',
          HttpStatus.CONFLICT,
        );
      }

      const invoice = await this.invoiceService.createDueInvoice(manager, {
        bookingId,
        periodStart,
        periodEnd,
        dueDate,
        baseAmount,
        buyerCommissionAmount,
        warehouseCommissionAmount,
        totalDue,
      });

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

      await this.invoiceService.markInvoicePaid(manager, invoice.id);

      // Mark as paid, pending seller approval
      await manager.update(BookingEntity, bookingId, {
        status: BookingStatus.UPCOMING,
        billingState: BillingState.CURRENT,
        lastPaymentDate: new Date(),
      });

      return {
        response: { message: 'Payment confirmed', paymentId: saved.id },
        socketPayload: {
          clerkUserId: sellerSocketInfo?.clerkUserId,
          data: {
            id: bookingId,
            customerName:
              `${buyer.owner?.fName ?? ''} ${buyer.owner?.lName ?? ''}`.trim(),
            location: sellerSocketInfo?.location,
            type: sellerSocketInfo?.storageType,
            pallets: booking?.numberOfPallets,
            startDate: booking?.startDate,
            endDate: booking?.endDate,
          },
        },
      };
    });

    await this.emitNewBookingEvent(result.socketPayload);

    return result.response;
  }
}
