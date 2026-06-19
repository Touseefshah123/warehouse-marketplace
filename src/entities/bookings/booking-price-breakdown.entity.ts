import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BookingEntity } from './booking.entity';

@Entity({ name: 'booking_price_breakdown' })
@Index('IDX_price_breakdown_bookingId', ['bookingId'])
export class BookingPriceBreakdownEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  bookingId: string;

  @OneToOne(() => BookingEntity, (booking) => booking.priceBreakdown)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  ratePerPallet: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyCost: number;

  @Column({ type: 'decimal', precision: 10, scale: 4 })
  durationMonths: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  handlingFees: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  dueNow: number;

  @CreateDateColumn()
  createdAt: Date;
}
