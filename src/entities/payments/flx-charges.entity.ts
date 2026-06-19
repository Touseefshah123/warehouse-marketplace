import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'flx_charges' })
export class FlxChargesEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  buyerCommissionRate: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  warehouseCommissionRate: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  lateFeePerCycle: number;

  @Column({ type: 'int' })
  graceDays: number;

  @Column({ type: 'int' })
  autoCancelAfterMissed: number;

  @Column({ type: 'int', default: 3 })
  paymentDueDays: number;

  @Column({ type: 'uuid', nullable: true, default: null })
  updatedBy: string | null;

  @UpdateDateColumn()
  updatedAt: Date;
}
