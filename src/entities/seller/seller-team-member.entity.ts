import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Index
} from 'typeorm';
import { BusinessEntity } from '../business/business.entity';
import { UserEntity } from '../users/user.entity';
import { SellerTeamRole } from '../../constants/enums/team-role.enum';

@Entity({ name: 'seller_team_member' })
export class SellerTeamMemberEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  @Index()  
  businessId: string;

  @ManyToOne(() => BusinessEntity)
  @JoinColumn({ name: 'businessId' })
  business: BusinessEntity;

  @Column({ type: 'uuid', nullable: true })
  userId: string | null;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity | null;

  @Column({ type: 'varchar', nullable: true })
  @Index()
  email: string | null;

  @Column({
    type: 'enum',
    enum: SellerTeamRole,
    default: SellerTeamRole.STANDARD_OPERATOR,
  })
  role: SellerTeamRole;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
