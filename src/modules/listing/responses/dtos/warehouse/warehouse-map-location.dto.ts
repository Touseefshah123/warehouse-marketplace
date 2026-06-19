// warehouse-map-location.dto.ts
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MapLocationDto {
  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  id: string;

  @ApiProperty({ example: 'Riyadh Cold Storage Hub' })
  name: string;

  @ApiProperty({ example: 24.7136 })
  lat: number | undefined;

  @ApiProperty({ example: 46.6753 })
  lng: number | undefined;

  @ApiProperty({ example: '120 SAR/pallet' })
  price: string;

  @ApiPropertyOptional({ example: 'COLD', nullable: true })
  storageType: string | null;
}

export class MapCenterDto {
  @ApiProperty({ example: 24.7136 })
  lat: number | undefined;

  @ApiProperty({ example: 46.6753 })
  lng: number | undefined;
}

export class MapsDataDto {
  @ApiProperty({ type: [MapLocationDto] })
  locations: MapLocationDto[];

  @ApiProperty({ type: MapCenterDto })
  center: MapCenterDto;

  @ApiProperty({ example: 10 })
  zoom: number;
}
