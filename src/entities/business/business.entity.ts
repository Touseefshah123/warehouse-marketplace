import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { BuyerEntity } from '../buyer/buyer.entity';
import { SellerEntity } from '../seller/seller.entity';

@Entity({ name: 'business' })
export class BusinessEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', nullable: true })
  legalName?: string | null;

  @Column({ type: 'varchar', nullable: true })
  type?: string | null;

  @Column({ type: 'varchar', nullable: true })
  country?: string | null;

  @Column({ type: 'varchar', nullable: true })
  registrationNumber?: string | null;

  @Column({ type: 'varchar', nullable: true })
  vatNumber?: string | null;

  @Column({ type: 'varchar', nullable: true })
  websiteUrl?: string | null;

  @Column({ type: 'uuid', nullable: true })
  buyerId?: string | null;

  @OneToOne(() => BuyerEntity, (buyer) => buyer.business)
  @JoinColumn({ name: 'buyerId' })
  buyer?: BuyerEntity;

  @Column({ type: 'varchar', nullable: true })
  tradeLicenceImage?: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => SellerEntity, (seller) => seller.business)
  sellers?: SellerEntity[];
}
