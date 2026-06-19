import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BillingFrequency } from '../../constants/enums/payment-method.enum';
import { BookingEntity } from './booking.entity';

@Entity({ name: 'booking_billing_plan' })
@Index('IDX_billing_plan_nextBillingDate', ['nextBillingDate'])
@Index('IDX_billing_plan_frequency', ['frequency'])
export class BookingBillingPlanEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', unique: true })
  bookingId: string;

  @OneToOne(() => BookingEntity, (booking) => booking.billingPlan)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;

  @Column({ type: 'enum', enum: BillingFrequency })
  frequency: BillingFrequency;

  @Column({ type: 'date', nullable: true })
  nextBillingDate: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}
