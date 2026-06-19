import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BookingStatus } from '../../../../constants/enums/booking-type.enum';
import { BookingDisplayStatus } from '../../../../constants/enums/booking-display-status.enum';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';

export class BookingHistoryMetaDto {
  @ApiProperty({ example: 25, description: 'Total matching bookings' })
  total: number;

  @ApiProperty({ example: 1, description: 'Current page' })
  page: number;

  @ApiProperty({ example: 10, description: 'Items per page' })
  limit: number;

  @ApiProperty({ example: 3, description: 'Total pages' })
  totalPages: number;

  @ApiProperty({
    example: 3,
    description: 'Distinct warehouses (listings) with active bookings',
  })
  activeWarehouses: number;

  @ApiProperty({
    example: 124,
    description: 'Total pallets across active bookings',
  })
  palletsInStorage: number;

  @ApiProperty({
    example: 2,
    description: 'Total active bookings (PAID + IN_PROGRESS)',
  })
  activeBookings: number;

  @ApiProperty({ example: 1, description: 'Bookings pending approval' })
  pendingApproval: number;

  @ApiProperty({
    example: 1,
    description: 'Active bookings ending within 30 days',
  })
  endingSoon: number;

  @ApiProperty({
    example: 9200,
    description: 'Total monthly spend across active bookings (SAR)',
  })
  totalMonthlySpend: number;
}

export class BookingHistoryItemDto {
  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  id: string;

  @ApiProperty({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId: string;

  @ApiProperty({ example: '6f884f86-a992-44da-b471-597b3c5deb72' })
  listingId: string;

  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  storageType: PreferredStorageType;

  @ApiProperty({ example: 50, description: 'Number of pallets booked' })
  numberOfPallets: number;

  @ApiProperty({ example: '2026-03-01', description: 'Booking start date' })
  startDate: Date;

  @ApiProperty({ example: '2026-12-31', description: 'Booking end date' })
  endDate: Date;

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.UPCOMING })
  status: BookingStatus;

  @ApiProperty({
    enum: BookingDisplayStatus,
    example: BookingDisplayStatus.INACTIVE,
    description:
      'Computed display status: PAID → INACTIVE, IN_PROGRESS ending within 30 days → ENDING_SOON, IN_PROGRESS → ACTIVE',
  })
  displayStatus: BookingDisplayStatus;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  createdAt: Date;

  @ApiPropertyOptional({
    example: 'Riyadh North Facility',
    description: 'Warehouse location from listing',
  })
  warehouseLocation?: string;
  @ApiPropertyOptional({
    example: 'Riyadh North Facility',
    description: 'Warehouse Name from listing',
  })
  warehouseName?: string;

  @ApiPropertyOptional({
    example: 6000,
    description: 'Monthly cost (pallets × price per pallet per month) in SAR',
  })
  monthlyCost?: number;
}

export class BookingHistoryResponseDto {
  @ApiProperty({ type: [BookingHistoryItemDto] })
  data: BookingHistoryItemDto[];

  @ApiProperty({ type: BookingHistoryMetaDto })
  meta: BookingHistoryMetaDto;
}
