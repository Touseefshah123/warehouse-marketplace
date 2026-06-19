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
import { ListingEntity } from './listing.entity';
import { BuyerEntity } from '../buyer/buyer.entity';

@Entity({ name: 'listing_reviews' })
@Index('IDX_listing_image_listingId', ['listingId'])
@Index('UQ_listing_reviews_buyer_listing', ['buyerId', 'listingId'], { unique: true })
export class ListingReviews {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  descriptions: string;

  @Column({ type: 'int' })
  rating: number;

  @Column({ type: 'uuid' })
  listingId: string;

  @ManyToOne(() => ListingEntity, (listing) => listing.reviews)
  @JoinColumn({ name: 'listingId' })
  listing: ListingEntity;

  @Column({ type: 'uuid' })
  buyerId: string;
  @ManyToOne(() => BuyerEntity, (buyer) => buyer.reviews)
  @JoinColumn({ name: 'buyerId' })
  buyer: BuyerEntity;
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
