import { Injectable } from '@nestjs/common';
import { BookingBillingPlanEntity } from '../../../entities/bookings/booking-billing-plan.entity';
import { EntityManager } from 'typeorm';
import { BillingFrequency } from '../../../constants/enums/payment-method.enum';

export interface IBillingPlan {
  id: string;
  bookingId: string;
  frequency: BillingFrequency;
  nextBillingDate: Date | null;
  createdAt: Date;
}

@Injectable()
export class BillingService {
  constructor() {}
  private calcNextBillingDate(
    start: Date,
    frequency: BillingFrequency,
  ): Date | null {
    if (frequency === BillingFrequency.FULL) return null;
    const date = new Date(start);
    if (frequency === BillingFrequency.DAILY) date.setDate(date.getDate() + 1);
    if (frequency === BillingFrequency.WEEKLY) date.setDate(date.getDate() + 7);
    if (frequency === BillingFrequency.MONTHLY)
      date.setMonth(date.getMonth() + 1);
    return date;
  }

  async createPlan(
    bookingId: string,
    frequency: BillingFrequency,
    startDate: Date,
    manager: EntityManager,
  ): Promise<IBillingPlan> {
    const plan = await manager.create(BookingBillingPlanEntity, {
      bookingId,
      frequency,
      nextBillingDate: this.calcNextBillingDate(startDate, frequency),
    });
    return manager.save(plan);
  }

  async updateOnApproval(
    bookingId: string,
    approvalDate: Date,
    manager: EntityManager,
  ): Promise<BillingFrequency | null> {
    const repo = manager.getRepository(BookingBillingPlanEntity);

    const plan = await repo.findOne({
      where: { bookingId },
      select: { id: true, frequency: true },
    });
    if (!plan) return null;

    await repo.update(plan.id, {
      nextBillingDate: this.calcNextBillingDate(approvalDate, plan.frequency),
    });

    return plan.frequency;
  }
}
