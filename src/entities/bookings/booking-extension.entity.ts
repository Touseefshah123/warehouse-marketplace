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
import { BookingEntity } from '../bookings/booking.entity';
import { UserEntity } from '../users/user.entity';

import { ExtensionStatus } from '../../constants/enums/booking-extension.enum';

@Entity({ name: 'booking_extension' })
@Index('IDX_booking_extension_bookingId', ['bookingId'])
@Index('IDX_booking_extension_status', ['status'])
export class BookingExtensionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  bookingId: string;

  @ManyToOne(() => BookingEntity)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;

  @Column({ type: 'date' })
  oldEndDate: Date;

  @Column({ type: 'date' })
  newEndDate: Date;

  @Column({ type: 'int' })
  extraDays: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  extensionCost: number;

  @Column({
    type: 'enum',
    enum: ExtensionStatus,
    default: ExtensionStatus.PENDING_PAYMENT,
  })
  status: ExtensionStatus;

  @Column({ type: 'uuid', nullable: true, default: null })
  requestedBy: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'requestedBy' })
  requestedByUser: UserEntity | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
