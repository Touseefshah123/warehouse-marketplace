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
import { Services } from '../../constants/enums/services.enum';
import { SellerEntity } from './seller.entity';

@Entity({ name: 'seller_services' })
@Index(['sellerId', 'service'], { unique: true })
export class SellerServicesEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  sellerId: string;

  @ManyToOne(() => SellerEntity, (seller) => seller.services)
  @JoinColumn({ name: 'sellerId' })
  seller: SellerEntity;

  @Column({ type: 'enum', enum: Services })
  service: Services;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
