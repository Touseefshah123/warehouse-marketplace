import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ShipmentEntity } from './shipment.entity';
import { UserEntity } from '../users/user.entity';
import { ShipmentStatus } from '../../constants/enums/shipment.enum';
import { ShipmentPerformedByRole } from '../../constants/enums/shipment.enum';

@Entity({ name: 'shipment_status_history' })
@Index('IDX_shipment_history_shipmentId', ['shipmentId'])
@Index('IDX_shipment_history_changedAt', ['changedAt'])
export class ShipmentStatusHistoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  shipmentId: string;

  @ManyToOne(() => ShipmentEntity, (shipment) => shipment.statusHistory)
  @JoinColumn({ name: 'shipmentId' })
  shipment: ShipmentEntity;

  @Column({
    type: 'enum',
    enum: ShipmentStatus,
    nullable: true,
    default: null,
  })
  previousStatus: ShipmentStatus | null;

  @Column({ type: 'enum', enum: ShipmentStatus })
  newStatus: ShipmentStatus;

  @Column({ type: 'uuid', nullable: true, default: null })
  changedBy: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'changedBy' })
  changedByUser: UserEntity | null;

  @Column({
    type: 'enum',
    enum: ShipmentPerformedByRole,
    nullable: true,
    default: null,
  })
  performedByRole: ShipmentPerformedByRole | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  reason: string | null;

  @Column({ type: 'varchar', nullable: true, default: null })
  delayReason: string | null;

  @CreateDateColumn()
  changedAt: Date;
}
