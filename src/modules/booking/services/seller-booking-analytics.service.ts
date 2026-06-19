import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { InvoiceStatus } from '../../../constants/enums/payment-method.enum';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { ListingHelperService } from '../../listing/services/listing-helper.service';
import { DateService } from '../../common/date.service';

@Injectable()
export class BookingAnalyticsService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepo: Repository<BookingEntity>,
    private readonly listingHelper: ListingHelperService,
    private readonly dataSource: DataSource,
    private readonly dateService: DateService,
  ) {}

  async getSellerBookingStats(sellerId: string, listingIds: string[]) {
    const { firstDay, lastDay } = this.dateService.currentMonthWindow();
    const { today, soonDate } = this.dateService.endingSoonWindow();

    if (!listingIds.length) {
      return {
        thisMonthEarnings: 0,
        activeContracts: 0,
        pendingRequests: 0,
        expiringSoon: 0,
        totalCapacity: 0,
        occupiedCapacity: 0,
        availableCapacity: 0,
        occupationRate: 0,
        capacityByStorageType: {
          dryAmbient: { total: 0, occupied: 0, available: 0 },
          airConditioned: { total: 0, occupied: 0, available: 0 },
          cool: { total: 0, occupied: 0, available: 0 },
          frozen: { total: 0, occupied: 0, available: 0 },
        },
      };
    }

    // Seller net earnings = baseAmount - warehouseCommissionAmount (FLX takes 30%)
    // Join path: invoice → booking (invoice stores bookingId directly)
    const earningsQuery = this.dataSource
      .createQueryBuilder()
      .select(
        'COALESCE(SUM(i."baseAmount" - i."warehouseCommissionAmount"), 0)',
        'thisMonthEarnings',
      )
      .from('invoice', 'i')
      .innerJoin('booking', 'b', 'b.id = i."bookingId"')
      .where('b."listingId" = ANY(:listingIds)', { listingIds })
      .andWhere('i.status = :paid', { paid: InvoiceStatus.PAID })
      .andWhere('i."paidAt" BETWEEN :start AND :end', {
        start: firstDay,
        end: lastDay,
      })
      .getRawOne<{ thisMonthEarnings: string }>();

    const bookingStatsQuery = this.bookingRepo
      .createQueryBuilder('booking')
      .where('booking.listingId = ANY(:listingIds)', { listingIds })
      .select([
        `COUNT(CASE WHEN booking.status = :inProgress THEN 1 END)::int AS "activeContracts"`,

        `COUNT(CASE WHEN booking.status = :upcoming THEN 1 END)::int AS "pendingRequests"`,
        `COUNT(CASE WHEN booking.status = :inProgress AND booking."endDate" BETWEEN :today AND :soonDate THEN 1 END)::int AS "expiringSoon"`,
        `COALESCE(SUM(CASE WHEN booking.status = :inProgress THEN booking."numberOfPallets" END), 0)::int AS "occupiedCapacity"`,
      ])
      .setParameters({
        inProgress: BookingStatus.IN_PROGRESS,
        upcoming: BookingStatus.UPCOMING,
        today,
        soonDate,
        listingIds,
      })
      .getRawOne();

    const occupiedByTypeQuery = this.bookingRepo
      .createQueryBuilder('booking')
      .where('booking.listingId = ANY(:listingIds)', { listingIds })
      .andWhere('booking.status = :inProgress', {
        inProgress: BookingStatus.IN_PROGRESS,
      })
      .andWhere('booking.storageType IN (:...storageTypes)', {
        storageTypes: [
          PreferredStorageType.DRY_AMBIENT,
          PreferredStorageType.AIR_CONDITIONED,
          PreferredStorageType.COOL,
          PreferredStorageType.FROZEN,
        ],
      })
      .select([
        'booking.storageType AS "storageType"',
        'SUM(booking."numberOfPallets") AS "occupiedCapacity"',
      ])
      .groupBy('booking.storageType')
      .getRawMany<{
        storageType: PreferredStorageType;
        occupiedCapacity: string;
      }>();

    const [
      earningsResult,
      bookingStats,
      totalCapacity,
      capacityByType,
      occupiedByType,
    ] = await Promise.all([
      earningsQuery,
      bookingStatsQuery,
      this.listingHelper.getSellerTotalCapacity(sellerId),
      this.listingHelper.getSellerCapacityByStorageType(sellerId),
      occupiedByTypeQuery,
    ]);

    const occupiedCapacity = Number(bookingStats.occupiedCapacity || 0);
    const availableCapacity = Math.max(0, totalCapacity - occupiedCapacity);
    const occupationRate =
      totalCapacity > 0
        ? Number(((occupiedCapacity / totalCapacity) * 100).toFixed(2))
        : 0;

    const getStorageBreakdown = (type: PreferredStorageType) => {
      const total = Number(
        capacityByType.find((r) => r.storageType === type)?.totalCapacity || 0,
      );
      const occupied = Number(
        occupiedByType.find((r) => r.storageType === type)?.occupiedCapacity ||
          0,
      );
      return { total, occupied, available: Math.max(0, total - occupied) };
    };

    return {
      thisMonthEarnings: Number(earningsResult?.thisMonthEarnings || 0),
      activeContracts: Number(bookingStats.activeContracts || 0),
      pendingRequests: Number(bookingStats.pendingRequests || 0),
      expiringSoon: Number(bookingStats.expiringSoon || 0),
      totalCapacity,
      occupiedCapacity,
      availableCapacity,
      occupationRate,
      capacityByStorageType: {
        dryAmbient: getStorageBreakdown(PreferredStorageType.DRY_AMBIENT),
        airConditioned: getStorageBreakdown(
          PreferredStorageType.AIR_CONDITIONED,
        ),
        cool: getStorageBreakdown(PreferredStorageType.COOL),
        frozen: getStorageBreakdown(PreferredStorageType.FROZEN),
      },
    };
  }
}
