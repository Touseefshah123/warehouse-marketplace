import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { IndividualType } from '../../constants/enums/individual-type.enum';
import { IqamaHolderEntity } from './iqama-holder.entity';
import { VisaHolderEntity } from './visa-holder.entity';
import { BuyerEntity } from '../buyer/buyer.entity';
import { SellerEntity } from '../seller/seller.entity';
import { CitizenHolderEntity } from './citzen-holder.entity';
import { UserRole } from '../../constants/enums/user-role.enum';
@Entity({ name: 'users' })
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fName: string;

  @Column()
  lName: string;

  @Column({ unique: true })
  email: string;

  @Column({ unique: true })
  clerkUserId: string;

  @Column({ type: 'boolean' })
  termsAccepted: boolean;

  @Column({ type: 'enum', enum: IndividualType, nullable: true })
  type?: IndividualType | null;

  @Column({ type: 'uuid', nullable: true })
  verifiedById?: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'verifiedById' })
  verifiedBy?: UserEntity | null;

  @Column({ type: 'boolean', nullable: true })
  isVerified?: boolean | null;

   @Column({type:'enum',enum:UserRole,default:null})
   role:UserRole
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'boolean', default: false })
  isProfileComplete: boolean;

  @Column({ type: 'int', default: 0 })
  onboardingStep: number;

  @Column({ type: 'varchar', nullable: true })
  onboardingType?: string | null;

  @OneToOne(() => IqamaHolderEntity, (iqama) => iqama.user)
  iqamaHolder?: IqamaHolderEntity;

  @OneToOne(() => CitizenHolderEntity, (citizen) => citizen.user)
  citizenHolder?: CitizenHolderEntity;

  @OneToOne(() => VisaHolderEntity, (visa) => visa.user)
  visaHolder?: VisaHolderEntity;

  @OneToMany(() => BuyerEntity, (buyer) => buyer.owner)
  buyers?: BuyerEntity[];

  @OneToMany(() => SellerEntity, (seller) => seller.owner)
  sellers?: SellerEntity[];
}
