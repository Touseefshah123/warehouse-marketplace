import { Injectable } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';
import { HandlingType } from '../../../constants/enums/services.enum';

@Injectable()
export class InventoryAnalyticsService {
  async getSellerInventoryStats(
    baseQb: SelectQueryBuilder<object>,
    today: Date,
    tomorrow: Date,
  ): Promise<{
    totalOccupiedCapacity: number;
    activeCustomers: number;
    inboundToday: number;
    outboundToday: number;
  }> {
    const [totalOccupiedRow, activeCustomersRow, inboundTodayRow, outboundTodayRow] =
      await Promise.all([
        baseQb
          .clone()
          .select('COALESCE(SUM(booking.numberOfPallets), 0)', 'total')
          .getRawOne<{ total: string }>(),

        baseQb
          .clone()
          .select('COUNT(DISTINCT booking.buyerId)', 'count')
          .getRawOne<{ count: string }>(),

        baseQb
          .clone()
          .andWhere('inv.handlingType = :inbound', { inbound: HandlingType.INBOUND })
          .andWhere('inv.lastInventoryUpdate >= :today', { today })
          .andWhere('inv.lastInventoryUpdate < :tomorrow', { tomorrow })
          .select('COUNT(inv.id)', 'count')
          .getRawOne<{ count: string }>(),

        baseQb
          .clone()
          .andWhere('inv.handlingType = :outbound', { outbound: HandlingType.OUTBOUND })
          .andWhere('inv.lastInventoryUpdate >= :today', { today })
          .andWhere('inv.lastInventoryUpdate < :tomorrow', { tomorrow })
          .select('COUNT(inv.id)', 'count')
          .getRawOne<{ count: string }>(),
      ]);

    return {
      totalOccupiedCapacity: Number(totalOccupiedRow?.total ?? 0),
      activeCustomers: Number(activeCustomersRow?.count ?? 0),
      inboundToday: Number(inboundTodayRow?.count ?? 0),
      outboundToday: Number(outboundTodayRow?.count ?? 0),
    };
  }
}
