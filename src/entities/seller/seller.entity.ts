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
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserEntity } from '../users/user.entity';
import { BusinessEntity } from '../business/business.entity';
import { ListingEntity } from './listing.entity';
import { SellerStorageTypesEntity } from './seller-storage-types.entity';
import { SellerServicesEntity } from './seller-services.entity';

@Entity({ name: 'seller' })
@Index('IDX_seller_ownerId', ['ownerId'])
export class SellerEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  ownerId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'ownerId' })
  owner: UserEntity;

  @Column({ type: 'uuid', nullable: true })
  businessId?: string | null;

  @ManyToOne(() => BusinessEntity, (business) => business.sellers, {
    nullable: true,
  })
  @JoinColumn({ name: 'businessId' })
  business?: BusinessEntity | null;

  @Column({ type: 'varchar', nullable: true })
  operatorType?: string | null;

  @Column({ type: 'int', nullable: true })
  numberOfYearsInOperation?: number | null;

  @Column({ type: 'int', nullable: true })
  numberOfFacilities?: number | null;

  @Column({ type: 'varchar', nullable: true })
  insuranceCertificationImageUrl?: string | null;

  @Column({ type: 'varchar', nullable: true })
  commercialRegistrationImageUrl?: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => ListingEntity, (listing) => listing.seller)
  listings?: ListingEntity[];

  @OneToMany(() => SellerStorageTypesEntity, (st) => st.seller)
  storageTypes?: SellerStorageTypesEntity[];

  @OneToMany(() => SellerServicesEntity, (ss) => ss.seller)
  services?: SellerServicesEntity[];
}
