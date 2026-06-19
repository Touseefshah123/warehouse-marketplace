import { Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { InvoiceEntity } from '../../../entities/payments/invoice.entity';
import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { BookingBillingPlanEntity } from '../../../entities/bookings/booking-billing-plan.entity';
import { FlxChargesEntity } from '../../../entities/payments/flx-charges.entity';
import {
  BillingFrequency,
  BillingState,
  InvoiceStatus,
} from '../../../constants/enums/payment-method.enum';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { mapWithConcurrency } from '../../../shared/utils/concurrency';
import {
  ICreateDueInvoiceParams,
  ICreateDueInvoiceResponse,
} from '../interfaces/invoice.interface';

const BATCH_SIZE = 100;

@Injectable()
export class InvoiceService {
  private readonly logger = new Logger(InvoiceService.name);

  constructor(private readonly dataSource: DataSource) {}

  // Returns 1 when the flag is off, keeping the cron fully sequential.
  // Set ENABLE_PARALLEL_INVOICE_CRON=true and optionally
  // INVOICE_CRON_CONCURRENCY=N (default 8) to unlock parallel processing.
  private cronConcurrency(): number {
    if (process.env.ENABLE_PARALLEL_INVOICE_CRON !== 'true') return 1;
    return Math.max(
      1,
      parseInt(process.env.INVOICE_CRON_CONCURRENCY ?? '8', 10),
    );
  }

  private cycleDays(frequency: BillingFrequency): number {
    if (frequency === BillingFrequency.DAILY) return 1;
    if (frequency === BillingFrequency.WEEKLY) return 7;
    return 30;
  }

  private calcPeriodEnd(
    start: Date,
    frequency: BillingFrequency,
    bookingEndDate: Date,
  ): Date {
    if (frequency === BillingFrequency.FULL) return new Date(bookingEndDate);
    const days = this.cycleDays(frequency);
    const d = new Date(start);
    d.setDate(d.getDate() + days - 1);
    return d;
  }

  async generateInvoiceNumber(
    year: number,
    manager: EntityManager,
  ): Promise<string> {
    const result = await manager.query<{ n: string }[]>(
      `SELECT next_invoice_number($1) AS n`,
      [year],
    );
    return result[0].n;
  }

  async getBuyerFinanceStats(buyerId: string, firstDay: Date, lastDay: Date) {
    return this.dataSource
      .getRepository(InvoiceEntity)
      .createQueryBuilder('i')
      .innerJoin('i.booking', 'b')
      .where('b.buyerId = :buyerId', { buyerId })
      .select([
        `COALESCE(SUM(CASE WHEN i.status = :paid AND i."paidAt" BETWEEN :firstDay AND :lastDay THEN i."totalDue" END), 0) AS "thisMonthSpend"`,
        `COALESCE(SUM(CASE WHEN i.status = ANY(:outstanding) THEN i."totalDue" END), 0) AS "outstandingBalance"`,
        `COUNT(i.id)::int AS "invoicesIssued"`,
      ])
      .setParameters({
        paid: InvoiceStatus.PAID,
        outstanding: [InvoiceStatus.DUE, InvoiceStatus.OVERDUE],
        firstDay,
        lastDay,
      })
      .getRawOne<{
        thisMonthSpend: string;
        outstandingBalance: string;
        invoicesIssued: number;
      }>();
  }

  async getBuyerInvoiceList(
    buyerId: string,
    skip: number,
    limit: number,
    startDate?: string,
    endDate?: string,
  ) {
    const qb = this.dataSource
      .getRepository(InvoiceEntity)
      .createQueryBuilder('invoice')
      .innerJoinAndSelect('invoice.booking', 'booking')
      .innerJoinAndSelect('booking.billingPlan', 'billingPlan')
      .leftJoinAndSelect('invoice.payments', 'payment')
      .innerJoinAndSelect('booking.listing', 'listing')
      .where('booking.buyerId = :buyerId', { buyerId });

    if (startDate)
      qb.andWhere('invoice.periodStart >= :startDate', { startDate });
    if (endDate) qb.andWhere('invoice.periodStart <= :endDate', { endDate });

    return qb
      .orderBy('invoice.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();
  }

  async findForPayment(
    invoiceId: string,
    manager: EntityManager,
  ): Promise<{
    invoice: InvoiceEntity;
    booking: {
      id: string;
      buyerId: string;
      status: BookingStatus;
      billingState: BillingState;
    };
  } | null> {
    const invoice = await manager.findOne(InvoiceEntity, {
      where: { id: invoiceId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!invoice) return null;

    const booking = await manager
      .createQueryBuilder()
      .select([
        'b.id             AS "id"',
        'b."buyerId"      AS "buyerId"',
        'b.status         AS "status"',
        'b."billingState" AS "billingState"',
      ])
      .from('booking', 'b')
      .where('b.id = :id', { id: invoice.bookingId })
      .getRawOne<{
        id: string;
        buyerId: string;
        status: BookingStatus;
        billingState: BillingState;
      }>();

    if (!booking) return null;
    return { invoice, booking };
  }

  async existsForPeriod(
    bookingId: string,
    periodStart: Date,
    manager: EntityManager,
  ): Promise<boolean> {
    const count = await manager
      .createQueryBuilder()
      .select('1')
      .from('invoice', 'i')
      .where('i."bookingId" = :bookingId', { bookingId })
      .andWhere('i."periodStart" = :periodStart', { periodStart })
      .limit(1)
      .getRawOne();
    return !!count;
  }

  async createDueInvoice(
    manager: EntityManager,
    params: ICreateDueInvoiceParams,
  ): Promise<ICreateDueInvoiceResponse> {
    const invoiceNumber = await this.generateInvoiceNumber(
      params.periodStart.getFullYear(),
      manager,
    );

    return manager.save(
      manager.create(InvoiceEntity, {
        invoiceNumber,
        bookingId: params.bookingId,
        periodStart: params.periodStart,
        periodEnd: params.periodEnd,
        dueDate: params.dueDate,
        baseAmount: params.baseAmount,
        buyerCommissionAmount: params.buyerCommissionAmount,
        warehouseCommissionAmount: params.warehouseCommissionAmount,
        lateFeeCharged: 0,
        totalDue: params.totalDue,
        status: InvoiceStatus.DUE,
      }),
    );
  }

  async markInvoicePaid(
    manager: EntityManager,
    invoiceId: string,
  ): Promise<void> {
    await manager.update(InvoiceEntity, invoiceId, {
      status: InvoiceStatus.PAID,
      paidAt: new Date(),
    });
  }

  async findOwnedBySeller(invoiceId: string, sellerId: string) {
    return this.dataSource
      .getRepository(InvoiceEntity)
      .createQueryBuilder('i')
      .innerJoin('i.booking', 'b')
      .innerJoin('b.listing', 'l')
      .where('i.id = :invoiceId', { invoiceId })
      .andWhere('l."sellerId" = :sellerId', { sellerId })
      .select(['i.id', 'i.bookingId'])
      .getOne();
  }

  async findOwnedByBuyer(invoiceId: string, buyerId: string) {
    return this.dataSource.getRepository(InvoiceEntity).findOne({
      where: { id: invoiceId, booking: { buyerId } },
      relations: ['booking'],
      select: { id: true, bookingId: true, booking: { buyerId: true } },
    });
  }

  async findPaidByBooking(bookingId: string, skip: number, limit: number) {
    return this.dataSource.getRepository(InvoiceEntity).findAndCount({
      where: { bookingId, status: InvoiceStatus.PAID },
      select: { id: true, paidAt: true, totalDue: true, status: true },
      order: { paidAt: 'DESC' },
      take: limit,
      skip,
    });
  }

  async findDetailForBuyer(invoiceId: string, buyerId: string) {
    return this.dataSource.getRepository(InvoiceEntity).findOne({
      where: { id: invoiceId, booking: { buyerId } },
      relations: ['booking', 'booking.listing', 'payments'],
      select: {
        id: true,
        invoiceNumber: true,
        status: true,
        baseAmount: true,
        buyerCommissionAmount: true,
        lateFeeCharged: true,
        totalDue: true,
        paidAt: true,
        periodStart: true,
        periodEnd: true,
        booking: { buyerId: true, listing: { location: true } },
      },
    });
  }

  async updateOnApproval(
    bookingId: string,
    approvalDate: Date,
    frequency: BillingFrequency,
    newEndDate: Date,
    manager: EntityManager,
  ): Promise<void> {
    const invoice = await manager
      .createQueryBuilder()
      .select('i.id', 'id')
      .from('invoice', 'i')
      .where('i."bookingId" = :bookingId', { bookingId })
      .orderBy('i."createdAt"', 'ASC')
      .limit(1)
      .getRawOne<{ id: string }>();

    if (!invoice) return;

    const periodEnd = this.calcPeriodEnd(approvalDate, frequency, newEndDate);

    await manager
      .createQueryBuilder()
      .update('invoice')
      .set({ periodStart: approvalDate, periodEnd })
      .where('id = :id', { id: invoice.id })
      .execute();
  }

  private async applyLateFeeToInvoice(
    invoice: InvoiceEntity,
    charges: FlxChargesEntity,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const locked = await manager.findOne(InvoiceEntity, {
        where: { id: invoice.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !locked ||
        locked.status !== InvoiceStatus.DUE ||
        Number(locked.lateFeeCharged) > 0
      ) {
        return;
      }

      locked.booking = invoice.booking;

      const lateFee = Number(charges.lateFeePerCycle ?? 0);
      const newTotal = parseFloat(
        (Number(locked.totalDue) + lateFee).toFixed(2),
      );

      await manager.update(InvoiceEntity, locked.id, {
        status: InvoiceStatus.OVERDUE,
        lateFeeCharged: lateFee,
        totalDue: newTotal,
      });

      const booking = locked.booking;
      const newMissed = booking.missedPaymentsCount + 1;
      const autoCancelThreshold = Number(charges.autoCancelAfterMissed ?? 999);

      let newBillingState: BillingState;
      let newBookingStatus = booking.status;

      if (newMissed >= autoCancelThreshold) {
        newBillingState = BillingState.DEFAULTED;
        newBookingStatus = BookingStatus.CANCELLED;
        await manager.update(
          BookingBillingPlanEntity,
          { bookingId: booking.id },
          { nextBillingDate: null },
        );
        this.logger.warn(
          `Booking ${booking.id} auto-cancelled after ${newMissed} missed payments`,
        );
      } else if (newMissed >= 2) {
        newBillingState = BillingState.PAUSED;
      } else {
        newBillingState = BillingState.LATE;
      }

      await manager.update(BookingEntity, booking.id, {
        missedPaymentsCount: newMissed,
        billingState: newBillingState,
        status: newBookingStatus,
      });
    });
  }

  private async generateInvoiceForPlan(
    plan: BookingBillingPlanEntity,
    charges: FlxChargesEntity,
    today: Date,
  ): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const lockedPlan = await manager.findOne(BookingBillingPlanEntity, {
        where: { id: plan.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lockedPlan?.nextBillingDate || lockedPlan.nextBillingDate > today) {
        return;
      }

      const planWithRelations = await manager.findOne(
        BookingBillingPlanEntity,
        {
          where: { id: plan.id },
          relations: ['booking', 'booking.priceBreakdown'],
        },
      );
      const booking = planWithRelations!.booking;
      const cycleDays = this.cycleDays(lockedPlan.frequency);

      const periodStart = new Date(lockedPlan.nextBillingDate);
      const rawPeriodEnd = new Date(periodStart);
      rawPeriodEnd.setDate(rawPeriodEnd.getDate() + cycleDays - 1);

      const bookingEnd = new Date(booking.endDate);
      const periodEnd = rawPeriodEnd > bookingEnd ? bookingEnd : rawPeriodEnd;

      const actualDays =
        Math.round(
          (periodEnd.getTime() - periodStart.getTime()) / (1000 * 60 * 60 * 24),
        ) + 1;

      const dailyRate = Number(booking.priceBreakdown?.ratePerPallet ?? 0) / 30;
      const baseAmount = parseFloat(
        (booking.numberOfPallets * dailyRate * actualDays).toFixed(2),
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
      const totalDue = parseFloat(
        (baseAmount + buyerCommissionAmount).toFixed(2),
      );

      const existing = await manager.findOne(InvoiceEntity, {
        where: { bookingId: booking.id, periodStart },
      });
      if (existing) return;

      const dueDate = new Date(periodStart);
      dueDate.setDate(dueDate.getDate() + Number(charges.paymentDueDays ?? 3));

      const year = periodStart.getFullYear();
      const invoiceNumber = await this.generateInvoiceNumber(year, manager);

      await manager.save(
        manager.create(InvoiceEntity, {
          invoiceNumber,
          bookingId: booking.id,
          periodStart,
          periodEnd,
          dueDate,
          baseAmount,
          buyerCommissionAmount,
          warehouseCommissionAmount,
          lateFeeCharged: 0,
          totalDue,
          status: InvoiceStatus.DUE,
        }),
      );

      const nextDate = new Date(periodStart);
      nextDate.setDate(nextDate.getDate() + cycleDays);
      await manager.update(BookingBillingPlanEntity, lockedPlan.id, {
        nextBillingDate: nextDate > bookingEnd ? null : nextDate,
      });

      if (
        booking.billingState === BillingState.UNPAID ||
        booking.billingState === BillingState.LATE ||
        booking.billingState === BillingState.PAUSED
      ) {
        await manager.update(BookingEntity, booking.id, {
          billingState: BillingState.CURRENT,
        });
      }
    });
  }

  async applyLateFees(today: Date, charges: FlxChargesEntity): Promise<void> {
    const graceCutoff = new Date(today);
    graceCutoff.setDate(graceCutoff.getDate() - Number(charges.graceDays));

    let totalProcessed = 0;
    let lastId = '00000000-0000-0000-0000-000000000000';
    const concurrency = this.cronConcurrency();

    while (true) {
      const invoices = await this.dataSource
        .getRepository(InvoiceEntity)
        .createQueryBuilder('i')
        .innerJoinAndSelect('i.booking', 'b')
        .where('i.status = :due', { due: InvoiceStatus.DUE })
        .andWhere('i."lateFeeCharged" = 0')
        .andWhere('i."dueDate" <= :graceCutoff', { graceCutoff })
        .andWhere('b.status = :inProgress', {
          inProgress: BookingStatus.IN_PROGRESS,
        })
        .andWhere('i.id > :lastId', { lastId })
        .orderBy('i.id', 'ASC')
        .limit(BATCH_SIZE)
        .getMany();

      if (!invoices.length) break;

      // Group by bookingId so invoices for the same booking are processed
      // serially — preserving missedPaymentsCount increment ordering.
      // Groups for different bookings run in parallel up to `concurrency`.
      const byBooking = new Map<string, InvoiceEntity[]>();
      for (const invoice of invoices) {
        const group = byBooking.get(invoice.bookingId) ?? [];
        group.push(invoice);
        byBooking.set(invoice.bookingId, group);
      }

      const counts = await mapWithConcurrency(
        [...byBooking.values()],
        concurrency,
        async (group) => {
          let count = 0;
          for (const invoice of group) {
            try {
              await this.applyLateFeeToInvoice(invoice, charges);
              count++;
            } catch (err) {
              this.logger.error(
                `Failed late-fee for invoice ${invoice.id}`,
                err,
              );
            }
          }
          return count;
        },
      );

      totalProcessed += counts.reduce((a, b) => a + b, 0);
      lastId = invoices[invoices.length - 1].id;
      if (invoices.length < BATCH_SIZE) break;
    }

    this.logger.log(`Late fees applied: ${totalProcessed}`);
  }

  async generateNewInvoices(
    today: Date,
    charges: FlxChargesEntity,
  ): Promise<void> {
    let totalCreated = 0;
    let lastId = '00000000-0000-0000-0000-000000000000';
    const concurrency = this.cronConcurrency();

    while (true) {
      const plans = await this.dataSource
        .getRepository(BookingBillingPlanEntity)
        .createQueryBuilder('bp')
        .innerJoinAndSelect('bp.booking', 'b')
        .innerJoinAndSelect('b.priceBreakdown', 'breakdown')
        .innerJoinAndSelect('b.listing', 'listing')
        .where('bp."nextBillingDate" IS NOT NULL')
        .andWhere('bp."nextBillingDate" <= :today', { today })
        .andWhere('b.status = :inProgress', {
          inProgress: BookingStatus.IN_PROGRESS,
        })
        .andWhere('b."endDate" >= :today', { today })
        .andWhere('bp.id > :lastId', { lastId })
        .orderBy('bp.id', 'ASC')
        .limit(BATCH_SIZE)
        .getMany();

      if (!plans.length) break;

      // Each billing plan belongs to exactly one booking (unique FK),
      // so plans in the same batch never share a booking — no grouping needed.
      const counts = await mapWithConcurrency(
        plans,
        concurrency,
        async (plan): Promise<number> => {
          try {
            await this.generateInvoiceForPlan(plan, charges, today);
            return 1;
          } catch (err) {
            this.logger.error(`Failed invoice gen for plan ${plan.id}`, err);
            return 0;
          }
        },
      );

      totalCreated += counts.reduce((a, b) => a + b, 0);
      lastId = plans[plans.length - 1].id;
      if (plans.length < BATCH_SIZE) break;
    }

    this.logger.log(`New invoices generated: ${totalCreated}`);
  }
}
