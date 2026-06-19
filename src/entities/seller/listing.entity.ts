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
import { PreferredStorageType } from '../../constants/enums/preferred-storage.enum';
import { PalletTypes } from '../../constants/enums/pallet-types.enum';
import { PalletUnits } from '../../constants/enums/pallet-units.enum';
import { ReviewPeriod } from '../../constants/enums/review-period.enum';
import { SellerEntity } from './seller.entity';
import { ListingImageEntity } from './listing-image.entity';
import { BookingEntity } from '../bookings/booking.entity';
import { ListingReviews } from './listing-reviews.entity';

@Entity({ name: 'listing' })
@Index('IDX_listing_isPublished', ['isPublished'])
@Index('IDX_listing_availabilityDates', [
  'availabilityStartDate',
  'availabilityEndDate',
])
@Index('IDX_listing_createdAt', ['createdAt'])
@Index('IDX_listing_sellerId', ['sellerId'])
export class ListingEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  sellerId: string;

  @ManyToOne(() => SellerEntity, (seller) => seller.listings)
  @JoinColumn({ name: 'sellerId' })
  seller: SellerEntity;

  // ── Step 1: createDraft ──────────────────────────────────────────────────
  //   @Column()
  //   location: string;

  @Column()
  location: string;

  @Column()
  name: string;

  @Column()
  streetAddress: string;

  @Column()
  city: string;

  @Column()
  postcode: string;

  @Column()
  country: string;

  @Column({ type: 'double precision', nullable: true })
  latitude?: number | null;

  @Column({ type: 'double precision', nullable: true })
  longitude?: number | null;

  @Column()
  description: string;

  @Column({ type: 'varchar', nullable: true })
  aboutFacility?: string | null;

  @Column({ type: 'boolean', default: false })
  isPublished: boolean;

  // ── Step 3: storage details ──────────────────────────────────────────────
  @Column({ type: 'enum', enum: PreferredStorageType, nullable: true })
  storageType?: PreferredStorageType | null;

  @Column({ type: 'enum', enum: PalletUnits, nullable: true })
  palletUnit?: PalletUnits | null;

  @Column({ type: 'enum', enum: PalletTypes, nullable: true })
  palletType?: PalletTypes | null;

  @Column({ type: 'int', nullable: true })
  maxPalletHeight?: number | null;

  @Column({ type: 'int', nullable: true })
  maximumTemperature?: number | null;

  @Column({ type: 'int', nullable: true })
  minimumTemperature?: number | null;

  @Column({ type: 'boolean', nullable: true })
  allowedGeneralGoods?: boolean | null;

  @Column({ type: 'boolean', nullable: true })
  allowedHazardousMaterial?: boolean | null;

  // ── Step 4: capacity ─────────────────────────────────────────────────────
  @Column({ type: 'int', nullable: true })
  totalPaletteCapacity?: number | null;

  @Column({ type: 'int', nullable: true })
  availablePaletteCapacity?: number | null;

  @Column({ type: 'int', nullable: true })
  minimumBookingQuantity?: number | null;

  @Column({ type: 'int', nullable: true })
  minimumDurationInNumberOfDays?: number | null;

  @Column({ type: 'date', nullable: true })
  availabilityStartDate?: Date | null;

  @Column({ type: 'date', nullable: true })
  availabilityEndDate?: Date | null;

  @Column({ type: 'enum', enum: ReviewPeriod, nullable: true })
  availabilityReview?: ReviewPeriod | null;

  // ── Step 5: pricing ──────────────────────────────────────────────────────
  @Column({ type: 'int', nullable: true })
  pricePerPalletePerMonth?: number | null;

  @Column({ type: 'int', nullable: true })
  minimumVolume?: number | null;

  @Column({ type: 'int', nullable: true })
  basePrice?: number | null;

  @Column({ type: 'int', nullable: true })
  minimumVolumeDiscount?: number | null;

  @Column({ type: 'int', nullable: true })
  volumeDiscountsPercentage?: number | null;

  @Column({ type: 'int', nullable: true })
  maximumDurationDiscount?: number | null;

  @Column({ type: 'int', nullable: true })
  longTermDiscountsPercentage?: number | null;

  @Column({ type: 'int', nullable: true })
  minimumDuration?: number | null;

  @Column({ type: 'int', nullable: true })
  inboundHandlingFee?: number | null;

  @Column({ type: 'int', nullable: true })
  outboundHandlingFee?: number | null;

  @Column({ type: 'varchar', nullable: true })
  transportType?: string | null;

  @Column({ type: 'varchar', nullable: true })
  transportCoverageArea?: string | null;

  @Column({ type: 'int', nullable: true })
  transportPricing?: number | null;

  @Column({ type: 'int', nullable: true })
  transportFee?: number | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => ListingImageEntity, (img) => img.listing)
  images?: ListingImageEntity[];

  @OneToMany(() => BookingEntity, (booking) => booking.listing)
  bookings?: BookingEntity[];
  @OneToMany(() => ListingReviews, (list) => list.listing)
  reviews: ListingReviews;
}
