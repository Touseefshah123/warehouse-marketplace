import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource, In, LessThan } from 'typeorm';
import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { FlxChargesService } from '../../payment/services/flx-charges.service';
import { InvoiceService } from '../../payment/services/invoice.service';
import { DateService } from '../../common/date.service';

const ADVISORY_LOCK_BOOKING_TRANSITIONS = 79461001;
const ADVISORY_LOCK_BILLING_CYCLE = 79461002;

@Injectable()
export class BookingCronService {
  private readonly logger = new Logger(BookingCronService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly flxChargesService: FlxChargesService,
    private readonly invoiceService: InvoiceService,
    private readonly dateService: DateService,
  ) {}

  private async withAdvisoryLock(
    lockId: number,
    label: string,
    work: () => Promise<void>,
  ): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      const rows = await queryRunner.query(
        'SELECT pg_try_advisory_lock($1) AS locked',
        [lockId],
      );
      const locked = rows?.[0]?.locked === true;
      if (!locked) {
        this.logger.debug(`${label}: another instance holds the lock; skipping`);
        return;
      }
      try {
        await work();
      } finally {
        await queryRunner.query('SELECT pg_advisory_unlock($1)', [lockId]);
      }
    } finally {
      await queryRunner.release();
    }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async runBookingStatusTransitions(): Promise<void> {
    await this.withAdvisoryLock(
      ADVISORY_LOCK_BOOKING_TRANSITIONS,
      'booking-transitions',
      async () => {
        const now = new Date();
        const bookingRepo = this.dataSource.getRepository(BookingEntity);

        const completed = await bookingRepo.update(
          { status: In([BookingStatus.IN_PROGRESS]), endDate: LessThan(now) },
          { status: BookingStatus.COMPLETED },
        );
        if (completed.affected) {
          this.logger.log(
            `Completed ${completed.affected} booking(s) → COMPLETED`,
          );
        }
      },
    );
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async runBillingCycle(): Promise<void> {
    await this.withAdvisoryLock(
      ADVISORY_LOCK_BILLING_CYCLE,
      'billing-cycle',
      async () => {
        this.logger.log('Billing cron started');
        try {
          const charges = await this.flxChargesService.getCharges();
          const today = this.dateService.startOfToday();
          await this.invoiceService.applyLateFees(today, charges);
          await this.invoiceService.generateNewInvoices(today, charges);
        } catch (err) {
          this.logger.error(
            'Billing cron failed',
            err instanceof Error ? err.stack : err,
          );
        }
        this.logger.log('Billing cron complete');
      },
    );
  }
}
