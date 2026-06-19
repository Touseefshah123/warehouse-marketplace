import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  PrimaryGeneratedColumn,
  ManyToOne,
  Unique,
} from 'typeorm';

import { BuyerEntity } from './buyer.entity';
import { ListingEntity } from '../seller/listing.entity';

@Unique(['buyerId', 'listingId'])
@Entity({ name: 'watchlist' })
export class WatchlistEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  buyerId: string;

  @Column({ type: 'uuid' })
  listingId: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  priceAtSave: number;

  @Column({ type: 'boolean', default: true })
  availableAtSave: boolean;

  @CreateDateColumn()
  savedAt: Date;

  @ManyToOne(() => BuyerEntity)
  @JoinColumn({ name: 'buyerId' })
  buyer: BuyerEntity;

  @ManyToOne(() => ListingEntity)
  @JoinColumn({ name: 'listingId' })
  listing: ListingEntity;
}
