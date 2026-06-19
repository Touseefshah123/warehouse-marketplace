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
import { PreferredStorageType } from '../../constants/enums/preferred-storage.enum';
import { BuyerEntity } from './buyer.entity';

@Entity({ name: 'buyer_storage_type_preferences' })
@Index('IDX_buyer_storage_prefs_buyerId', ['buyerId'])
export class BuyerStorageTypePreferencesEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  buyerId: string;

  @ManyToOne(() => BuyerEntity, (buyer) => buyer.storageTypePreferences)
  @JoinColumn({ name: 'buyerId' })
  buyer: BuyerEntity;

  @Column({ type: 'enum', enum: PreferredStorageType, nullable: true })
  preferredType?: PreferredStorageType | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
