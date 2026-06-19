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
import { SellerEntity } from './seller.entity';

@Entity({ name: 'seller_storage_types' })
@Index(['sellerId', 'storageTypeOffered'], { unique: true })
export class SellerStorageTypesEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  sellerId: string;

  @ManyToOne(() => SellerEntity, (seller) => seller.storageTypes)
  @JoinColumn({ name: 'sellerId' })
  seller: SellerEntity;

  @Column({ type: 'enum', enum: PreferredStorageType })
  storageTypeOffered: PreferredStorageType;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
