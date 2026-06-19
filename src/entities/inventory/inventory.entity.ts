import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BookingEntity } from '../bookings/booking.entity';
import {
  InventoryStatus,
  HandlingStatus,
  HandlingType,
} from '../../constants/enums/services.enum';

@Entity({ name: 'inventory_meta' })
@Index('IDX_inventory_meta_bookingId', ['bookingId'])
@Index('IDX_inventory_meta_status', ['status'])
@Index('IDX_inventory_meta_handling', ['handlingType', 'handlingStatus'])
export class InventoryMetaEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  bookingId: string;

  @ManyToOne(() => BookingEntity, (booking) => booking.inventory)
  @JoinColumn({ name: 'bookingId' })
  booking: BookingEntity;

  @Column({ type: 'varchar', nullable: true, default: null })
  inventoryCategory: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  skuReferenceNumber: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  zone: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  rackPosition: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  maxPalletHeight: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  referenceNumber: string | null;

  @Column({ type: 'int', nullable: true, default: null })
  quantity: number | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  batchNumber: string | null;

  @Column({ type: 'date', nullable: true, default: null })
  expiryDate: Date | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  specialHandling: string | null;

  @Column({ type: 'enum', enum: HandlingStatus, nullable: true, default: null })
  handlingStatus: HandlingStatus | null;

  @Column({ type: 'enum', enum: HandlingType, nullable: true, default: null })
  handlingType: HandlingType | null;

  @Column({
    type: 'enum',
    enum: InventoryStatus,
    default: InventoryStatus.NORMAL,
  })
  status: InventoryStatus;

  @UpdateDateColumn()
  lastInventoryUpdate: Date;

  @CreateDateColumn()
  createdAt: Date;
}
