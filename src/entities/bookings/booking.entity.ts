import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ShipmentEntity } from '../shipments/shipment.entity';
import { BuyerEntity } from '../buyer/buyer.entity';
import { ListingEntity } from '../seller/listing.entity';
import { BookingPriceBreakdownEntity } from './booking-price-breakdown.entity';
import { InvoiceEntity } from '../payments/invoice.entity';
import { BookingBillingPlanEntity } from './booking-billing-plan.entity';
import { BookingStatus } from '../../constants/enums/booking-type.enum';
import { PreferredStorageType } from '../../constants/enums/preferred-storage.enum';
import { BookingExtensionEntity } from './booking-extension.entity';
import { InventoryMetaEntity } from '../inventory/inventory.entity';
import { BillingState } from '../../constants/enums/payment-method.enum';
@Entity({ name: 'booking' })
@Index('IDX_booking_listingId', ['listingId'])
@Index('IDX_booking_buyerId', ['buyerId'])
@Index('IDX_booking_status', ['status'])
@Index('IDX_booking_billingState', ['billingState'])
@Index('IDX_booking_dates', ['startDate', 'endDate'])
@Index('IDX_booking_listingId_status_dates', [
  'listingId',
  'status',
  'startDate',
  'endDate',
])
export class BookingEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  buyerId: string;

  @ManyToOne(() => BuyerEntity)
  @JoinColumn({ name: 'buyerId' })
  buyer: BuyerEntity;

  @Column({ type: 'uuid' })
  listingId: string;

  @ManyToOne(() => ListingEntity)
  @JoinColumn({ name: 'listingId' })
  listing: ListingEntity;

  @Column({ type: 'enum', enum: PreferredStorageType })
  storageType: PreferredStorageType;

  @Column({ type: 'int' })
  numberOfPallets: number;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ default: false })
  isFragile: boolean;

  @Column({ default: false })
  isTemperatureSensitive: boolean;

  @Column({ default: false })
  agreedToWarehouseRules: boolean;

  @Column({ default: false })
  agreedToCancellationPolicy: boolean;

  @Column({
    type: 'enum',
    enum: BookingStatus,
    default: BookingStatus.INCOMPLETE,
  })
  status: BookingStatus;
  @Column({
    type: 'enum',
    enum: BillingState,
    default: BillingState.UNPAID,
  })
  billingState: BillingState;

  @Column({ type: 'int', default: 0 })
  missedPaymentsCount: number;

  @Column({ type: 'timestamp', nullable: true, default: null })
  lastPaymentDate: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => BookingPriceBreakdownEntity, (breakdown) => breakdown.booking)
  priceBreakdown: BookingPriceBreakdownEntity;

  @OneToOne(() => BookingBillingPlanEntity, (plan) => plan.booking)
  billingPlan: BookingBillingPlanEntity;

  @OneToMany(() => InvoiceEntity, (invoice) => invoice.booking)
  invoices: InvoiceEntity[];
  @OneToMany(() => ShipmentEntity, (s) => s.booking)
  shipments: ShipmentEntity[];

  @OneToMany(() => BookingExtensionEntity, (e) => e.booking)
  extensions: BookingExtensionEntity[];

  @OneToMany(() => InventoryMetaEntity, (inventory) => inventory.booking)
  inventory: InventoryMetaEntity[];
}
