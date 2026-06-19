// warehouse-list-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { WarehouseDetailsDto } from './warehouse-details.dto';
import { MapsDataDto } from './warehouse-map-location.dto';

export class PaginationDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 10 })
  totalPages: number;

  @ApiProperty({ example: true })
  hasNextPage: boolean;

  @ApiProperty({ example: false })
  hasPrevPage: boolean;
}

export class WarehouseListResponseDto {
  @ApiProperty({ type: [WarehouseDetailsDto] })
  data: WarehouseDetailsDto[];

  @ApiProperty({ type: MapsDataDto })
  mapsData: MapsDataDto;

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}
