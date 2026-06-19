import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BuyerTypes } from '../../constants/enums/buyer-types.enum';
import { UserEntity } from '../users/user.entity';
import { BuyerStorageTypePreferencesEntity } from './buyer-storage-type-preferences.entity';
import { BusinessEntity } from '../business/business.entity';
import { ListingReviews } from '../seller/listing-reviews.entity';

@Entity({ name: 'buyer' })
@Index('IDX_buyer_ownerId', ['ownerId'])
export class BuyerEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: BuyerTypes })
  type: BuyerTypes;

  @Column({ type: 'uuid' })
  ownerId: string;

  @ManyToOne(() => UserEntity, (user) => user.buyers)
  @JoinColumn({ name: 'ownerId' })
  owner: UserEntity;

  @ApiPropertyOptional({ example: 20 })
  @Column({ type: 'int', nullable: true })
  preferredSearchRange?: number | null;

  @Column({ type: 'varchar', nullable: true })
  preferredCity?: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ example: '2026-02-14T12:00:00.000Z' })
  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => BuyerStorageTypePreferencesEntity, (pref) => pref.buyer)
  storageTypePreferences?: BuyerStorageTypePreferencesEntity[];

  @OneToOne(() => BusinessEntity, (business) => business.buyer)
  business?: BusinessEntity;
  @OneToMany(() => ListingReviews, (b) => b.buyer)
  reviews?: ListingReviews[];
}
