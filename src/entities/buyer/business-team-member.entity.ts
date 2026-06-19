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
import { BuyerTeamRole } from '../../constants/enums/team-role.enum';

@Entity({ name: 'business_team_member' })
export class BusinessTeamMemberEntity {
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
   
  @Column({ type: 'varchar', nullable: true })
  @Index()
  email: string | null;

  @Column({
    type: 'enum',
    enum: BuyerTeamRole,
    default: BuyerTeamRole.STANDARD_USER,
  })
  role: BuyerTeamRole;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'userId' })
  user: UserEntity | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
