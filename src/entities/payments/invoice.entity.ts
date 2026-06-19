import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { BookingEntity } from '../bookings/booking.entity';
import { BookingPaymentEntity } from './booking-payment.entity';
import { InvoiceStatus } from '../../constants/enums/payment-method.enum';

@Entity({ name: 'invoice' })
@Index('IDX_invoice_bookingId', ['bookingId'])
@Index('IDX_invoice_status', ['status'])
@Index('IDX_invoice_status_paidAt', ['status', 'paidAt'])
@Index('IDX_invoice_dueDate', ['dueDate'])
@Index('IDX_invoice_settledAt', ['settledAt'])
@Unique(['bookingId', 'periodStart', 'periodEnd'])
export class InvoiceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  invoiceNumber: string;

  @Column({ type: 'uuid' })
  bookingId: string;

  @ManyToOne(() => BookingEntity)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;

  @Column({ type: 'date' })
  periodStart: Date;

  @Column({ type: 'date' })
  periodEnd: Date;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  baseAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  buyerCommissionAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  warehouseCommissionAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  lateFeeCharged: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalDue: number;

  @Column({
    type: 'enum',
    enum: InvoiceStatus,
    default: InvoiceStatus.UPCOMING,
  })
  status: InvoiceStatus;

  @Column({ type: 'timestamp', nullable: true, default: null })
  paidAt: Date | null;

  @Column({ type: 'timestamp', nullable: true, default: null })
  settledAt: Date | null;

  @OneToMany(() => BookingPaymentEntity, (payment) => payment.invoice)
  payments: BookingPaymentEntity[];

  @CreateDateColumn()
  createdAt: Date;
}
