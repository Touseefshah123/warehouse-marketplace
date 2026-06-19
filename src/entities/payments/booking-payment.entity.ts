import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PaymentStatus } from '../../constants/enums/paymentStatus.enum';
import { InvoiceEntity } from './invoice.entity';

@Entity({ name: 'booking_payment' })
@Index('IDX_booking_payment_invoiceId', ['invoiceId'])
@Index('IDX_booking_payment_paymentStatus', ['paymentStatus'])
export class BookingPaymentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  invoiceId: string;

  @ManyToOne(() => InvoiceEntity, (invoice) => invoice.payments)
  @JoinColumn({ name: 'invoiceId' })
  invoice: InvoiceEntity;

  @Column({ comment: 'encrypted' })
  cardholderName: string;

  @Column({ comment: 'encrypted/tokenized' })
  cardNumber: string;

  @Column()
  expiryDate: string;

  @Column()
  billingName: string;

  @Column()
  billingAddress: string;

  @Column()
  country: string;

  @Column()
  city: string;

  @Column()
  postalCode: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ default: 'SAR' })
  currency: string;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Column({ unique: true, nullable: true, default: null })
  transactionId: string;

  @Column({ type: 'timestamp', nullable: true, default: null })
  paidAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
