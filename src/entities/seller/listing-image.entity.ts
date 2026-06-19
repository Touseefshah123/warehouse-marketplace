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

@Entity({ name: 'listing_image' })
@Index('IDX_listing_image_listingId', ['listingId'])
export class ListingImageEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  imageUrl: string;

  @Column({ type: 'uuid' })
  listingId: string;

  @ManyToOne(() => ListingEntity, (listing) => listing.images)
  @JoinColumn({ name: 'listingId' })
  listing: ListingEntity;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
