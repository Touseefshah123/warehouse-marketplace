import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WatchlistEntity } from '../../../entities/buyer/watch-list.entity';
import {
  WatchlistResponseDto,
  WatchlistListResponseDto,
  WatchlistStatsDto,
} from '../dtos/watchListResponse.dto';
import { CreateWatchlistDto } from '../dtos/watchList.dto';
import { UserService } from '../../users/user.service';
import { PaginationDto } from '../dtos/listingPagination.dto';
import { PaginationService } from '../../common/pagination.service';
import { AppException } from '../../../exceptions/app.exception';
import { ListingHelperService } from './listing-helper.service';

@Injectable()
export class WatchListService {
  constructor(
    @InjectRepository(WatchlistEntity)
    private readonly watchlistRepo: Repository<WatchlistEntity>,
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly listingHelper: ListingHelperService,
  ) {}

  async getWatchlistedListingIds(
    userId: string,
    listingIds: string[],
  ): Promise<Set<string>> {
    if (!listingIds.length) return new Set();

    // userId is a Clerk ID (e.g. user_xxx), not a UUID.
    // Join through users to resolve clerkUserId → buyer.ownerId (UUID).
    const rows = await this.watchlistRepo
      .createQueryBuilder('wl')
      .innerJoin('wl.buyer', 'buyer')
      .innerJoin('buyer.owner', 'user')
      .where('user.clerkUserId = :userId', { userId })
      .andWhere('wl.listingId IN (:...listingIds)', { listingIds })
      .select('wl.listingId', 'listingId')
      .getRawMany<{ listingId: string }>();

    return new Set(rows.map((r) => r.listingId));
  }

  async createWatchList(
    userId: string,
    dto: CreateWatchlistDto,
  ): Promise<WatchlistResponseDto> {
    const buyer = await this.userService.getBuyerContext(userId);
    const existing = await this.watchlistRepo.findOne({
      where: { buyerId: buyer.id, listingId: dto.listingId },
    });
    if (existing) {
      throw new AppException(
        'LISTING_ALREADY_IN_WATCHLIST',
        'Listing already in watchlist',
        HttpStatus.CONFLICT,
      );
    }

    const { price, capacity } =
      await this.listingHelper.fetchPriceAndCapacity(dto.listingId);

    const entity = this.watchlistRepo.create({
      buyerId: buyer.id,
      listingId: dto.listingId,
      priceAtSave: price,
      availableAtSave: capacity > 0,
    });
    const saved = await this.watchlistRepo.save(entity);
    const data = await this.watchlistRepo.findOne({
      where: { id: saved.id },
      relations: ['listing'],
    });
    if (!data)
      throw new AppException(
        'WATCHLIST_RETRIEVAL_FAILED',
        'Failed to retrieve saved watchlist item',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    return WatchlistResponseDto.from(data);
  }

  async getWatchList(
    userId: string,
    dto: PaginationDto,
  ): Promise<WatchlistListResponseDto> {
    const buyer = await this.userService.getBuyerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(dto);

    const [entities, total] = await this.watchlistRepo.findAndCount({
      where: { buyerId: buyer.id },
      relations: { listing: true },
      order: { savedAt: 'DESC' },
      take: limit,
      skip,
    });

    const priceDrops = entities.filter(
      (e) =>
        e.listing &&
        Number(e.listing.pricePerPalletePerMonth) < Number(e.priceAtSave),
    ).length;

    // Alert: was NOT available when saved, but now has capacity
    const newAvailabilityAlerts = entities.filter(
      (e) =>
        !e.availableAtSave && (e.listing?.availablePaletteCapacity ?? 0) > 0,
    ).length;

    const stats: WatchlistStatsDto = {
      savedListings: total,
      priceDrops,
      newAvailabilityAlerts,
    };

    return WatchlistListResponseDto.from(entities, total, page, limit, stats);
  }
}
