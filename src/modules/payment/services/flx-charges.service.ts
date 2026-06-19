import { Repository } from 'typeorm';
import { Injectable, HttpStatus } from '@nestjs/common';
import { AppException } from '../../../exceptions/app.exception';
import { InjectRepository } from '@nestjs/typeorm';
import { FlxChargesEntity } from '../../../entities/payments/flx-charges.entity';
import { UpdateChargesDto } from '../dtos/update-charges.dto';
import { IFlxCharges } from '../interfaces/flx-charges.interface';

@Injectable()
export class FlxChargesService {
  constructor(
    @InjectRepository(FlxChargesEntity)
    private readonly repo: Repository<FlxChargesEntity>,
  ) {}

  async getCharges(): Promise<IFlxCharges> {
    const charges = await this.repo.findOne({ where: {} });
    if (!charges) {
      return {
        id: '',
        buyerCommissionRate: 0,
        warehouseCommissionRate: 0,
        lateFeePerCycle: 0,
        graceDays: 0,
        autoCancelAfterMissed: 0,
        paymentDueDays: 3,
        updatedBy: null,
        updatedAt: new Date(),
      };
    }
    return charges;
  }

  async getBuyerCommissionCharges(): Promise<number> {
    const charges = await this.getCharges();
    return 1 + Number(charges.buyerCommissionRate ?? 0) / 100;
  }

  applyBuyerCommission(
    amount: number | null | undefined,
    commissionMultiplier: number,
  ): number {
    return parseFloat((Number(amount ?? 0) * commissionMultiplier).toFixed(2));
  }

  async upsertCharges(
    dto: UpdateChargesDto,
    adminUserId: string,
  ): Promise<FlxChargesEntity> {
    const existing = await this.repo.findOne({ where: {} });

    if (existing) {
      Object.assign(existing, dto);
      existing.updatedBy = adminUserId;
      return this.repo.save(existing);
    }

    // First-time setup — all fields required
    const required: (keyof UpdateChargesDto)[] = [
      'buyerCommissionRate',
      'warehouseCommissionRate',
      'lateFeePerCycle',
      'graceDays',
      'autoCancelAfterMissed',
      'paymentDueDays',
    ];
    const missing = required.filter((f) => dto[f] == null);
    if (missing.length) {
      throw new AppException(
        'CHARGES_INCOMPLETE',
        `First-time setup requires all fields: ${missing.join(', ')}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const record = this.repo.create({ ...dto, updatedBy: adminUserId });
    return this.repo.save(record);
  }
}
