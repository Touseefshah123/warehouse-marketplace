import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BookingEntity } from '../bookings/booking.entity';
import { ShipmentStatusHistoryEntity } from './shipment-status.entity';
import {
  ShipmentStatus,
  ShipmentType,
} from '../../constants/enums/shipment.enum';

@Entity({ name: 'shipment' })
@Index('IDX_shipment_bookingId', ['bookingId'])
@Index('IDX_shipment_status', ['status'])
@Index('IDX_shipment_type', ['type'])
@Index('IDX_shipment_bookingId_type_status', ['bookingId', 'type', 'status'])
export class ShipmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  bookingId: string;

  @ManyToOne(() => BookingEntity, (booking) => booking.shipments)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;

  @Column({ type: 'enum', enum: ShipmentType })
  type: ShipmentType;

  @Column({ type: 'int' })
  pallets: number;

  @Column({ type: 'varchar', nullable: true, default: null })
  batchNumber: string | null;

  @Column({ type: 'date' })
  requestedDate: Date;

  @Column({ type: 'date', nullable: true, default: null })
  scheduledDate: Date | null;

  @Column({ type: 'date', nullable: true, default: null })
  ArrivalDate: Date | null;

  @Column({ type: 'date', nullable: true, default: null })
  DispatchDate: Date | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  specialHandling: string | null;

  @Column({
    type: 'enum',
    enum: ShipmentStatus,
    default: ShipmentStatus.REQUESTED,
  })
  status: ShipmentStatus;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    default: null,
  })
  handlingFeePerPallet: number | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    default: null,
  })
  totalHandlingFee: number | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  referenceNumber: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  dock: string | null;

  @Column({ type: 'int', nullable: true, default: null })
  slaHours: number | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  specialInstructions: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => ShipmentStatusHistoryEntity, (h) => h.shipment)
  statusHistory: ShipmentStatusHistoryEntity[];
}
