import { ApiProperty } from '@nestjs/swagger';
import { WatchlistEntity } from '../../../entities/buyer/watch-list.entity';

export class WatchlistResponseDto {
  @ApiProperty({ example: 'uuid-123' })
  id: string;

  @ApiProperty({ example: 'uuid-123' })
  userId: string;

  @ApiProperty({ example: 'uuid-456' })
  listingId: string;

  @ApiProperty({ example: 'Al Nakheel Warehouse' })
  warehouse: string;

  @ApiProperty({ example: 'Riyadh, Saudi Arabia' })
  location: string;

  @ApiProperty({ enum: ['DRY', 'AC', 'COOL', 'FROZEN'] })
  storageType: string;

  @ApiProperty({ example: 100 })
  availableCapacity: number;

  @ApiProperty({ example: 250.0 })
  pricePerMonth: number;

  @ApiProperty({ example: true })
  isAvailable: boolean;

  @ApiProperty({ example: '2024-01-01T00:00:00Z' })
  savedAt: Date;

  static from(entity: WatchlistEntity): WatchlistResponseDto {
    const dto = new WatchlistResponseDto();
    dto.id = entity.id;
    dto.userId = entity.buyerId;
    dto.listingId = entity.listingId;
    dto.warehouse = entity.listing?.description ?? '';
    dto.location = entity.listing?.location ?? '';
    dto.storageType = entity.listing?.storageType ?? '';
    dto.availableCapacity = entity.listing?.availablePaletteCapacity ?? 0;
    dto.pricePerMonth = entity.listing?.pricePerPalletePerMonth ?? 0;
    dto.isAvailable = (entity.listing?.availablePaletteCapacity ?? 0) > 0;
    dto.savedAt = entity.savedAt;
    return dto;
  }
}

export class WatchlistStatsDto {
  @ApiProperty({ example: 5 })
  savedListings: number;

  @ApiProperty({ example: 1 })
  priceDrops: number;

  @ApiProperty({ example: 2 })
  newAvailabilityAlerts: number;
}

export class WatchlistListResponseDto {
  @ApiProperty({ type: WatchlistStatsDto })
  stats: WatchlistStatsDto;

  @ApiProperty({ type: [WatchlistResponseDto] })
  data: WatchlistResponseDto[];

  @ApiProperty({ example: 10 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 2 })
  totalPages: number;

  static from(
    entities: WatchlistEntity[],
    total: number,
    page: number,
    limit: number,
    stats: WatchlistStatsDto,
  ): WatchlistListResponseDto {
    const dto = new WatchlistListResponseDto();
    dto.stats = stats;
    dto.data = entities.map((e) => WatchlistResponseDto.from(e));
    dto.total = total;
    dto.page = page;
    dto.limit = limit;
    dto.totalPages = Math.ceil(total / limit);
    return dto;
  }
}
