import { ApiProperty } from '@nestjs/swagger';
import { BookingStatus } from '../../../../constants/enums/booking-type.enum';
import { BookingDisplayStatus } from '../../../../constants/enums/booking-display-status.enum';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';

export class ActivityTimelineItemDto {
  @ApiProperty({ example: '2026-02-01T00:00:00.000Z', description: 'Event date' })
  date: Date;

  @ApiProperty({ example: 'Booking activated', description: 'Timeline event label' })
  event: string;
}

export class ActivityTimelineResponseDto {
  @ApiProperty({ type: () => [ActivityTimelineItemDto] })
  timeline: ActivityTimelineItemDto[];
}

export class StorageTypeBreakdownDto {
  @ApiProperty({ example: 4800 }) total: number;
  @ApiProperty({ example: 700 }) occupied: number;
  @ApiProperty({ example: 4100 }) available: number;
}

export class SellerDashboardStatsDto {
  @ApiProperty({ example: 336000 }) thisMonthEarnings: number;
  @ApiProperty({ example: 2 }) activeContracts: number;
  @ApiProperty({ example: 4800 }) totalCapacity: number;
  @ApiProperty({ example: 700 }) occupiedCapacity: number;
  @ApiProperty({ example: 4100 }) availableCapacity: number;
  @ApiProperty({ example: 14.58 }) occupationRate: number;
  @ApiProperty({ type: () => StorageTypeBreakdownDto })
  dryAmbient: StorageTypeBreakdownDto;
  @ApiProperty({ type: () => StorageTypeBreakdownDto })
  airConditioned: StorageTypeBreakdownDto;
  @ApiProperty({ type: () => StorageTypeBreakdownDto })
  cool: StorageTypeBreakdownDto;
  @ApiProperty({ type: () => StorageTypeBreakdownDto })
  frozen: StorageTypeBreakdownDto;
}

export class SellerBookingRequestsResponseDto {
  @ApiProperty({ type: () => SellerDashboardStatsDto })
  stats: SellerDashboardStatsDto;
  @ApiProperty({ type: () => [SellerBookingRequestDto] })
  bookings: SellerBookingRequestDto[];
}

export class SellerBookingRequestDto {
  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  id: string;

  @ApiProperty({
    example: 'Ahmed Al-Harbi',
    description: 'Full name of the buyer',
  })
  customerName: string;

  @ApiProperty({
    example: 'Riyadh North Facility',
    description: 'Warehouse location',
  })
  location: string;

  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  storageType: PreferredStorageType;

  @ApiProperty({ example: 50, description: 'Number of pallets requested' })
  numberOfPallets: number;

  @ApiProperty({ example: '2026-03-01', description: 'Booking start date' })
  startDate: Date;

  @ApiProperty({ example: '2026-12-31', description: 'Booking end date' })
  endDate: Date;

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.UPCOMING })
  status: BookingStatus;

  @ApiProperty({ example: '2026-02-16T10:00:00.000Z' })
  createdAt: Date;
}

export class SellerBookingActionResponseDto {
  @ApiProperty({ example: 'Booking accepted successfully' })
  message: string;

  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  bookingId: string;
}

// ── Listing Booking Contracts ────────────────────────────────────────────────

export class ListingBookingStatsDto {
  @ApiProperty({ example: 3, description: 'PAID bookings waiting for seller approval' })
  pendingRequests: number;

  @ApiProperty({ example: 12, description: 'IN_PROGRESS bookings (active contracts)' })
  activeContracts: number;

  @ApiProperty({ example: 2, description: 'Active contracts ending within 30 days' })
  expiringSoon: number;

  @ApiProperty({ example: 142500, description: 'Total monthly revenue from active contracts (SAR)' })
  monthlyRevenue: number;
}

export class ListingBookingItemDto {
  @ApiProperty({ example: 'c50fb434-f3a5-4a31-a4aa-a88048c8fb0d' })
  id: string;

  @ApiProperty({ example: 'Gulf Retail Co.', description: 'Business name or buyer full name' })
  customer: string;

  @ApiProperty({ enum: PreferredStorageType, example: PreferredStorageType.DRY_AMBIENT })
  storageType: PreferredStorageType;

  @ApiProperty({ example: 120 })
  numberOfPallets: number;

  @ApiProperty({ example: '2026-01-01' })
  startDate: Date;

  @ApiProperty({ example: '2026-03-01' })
  endDate: Date;

  @ApiProperty({ example: 2, description: 'Contract duration in months' })
  durationMonths: number;

  @ApiProperty({ example: 7200, description: 'Monthly revenue for this booking (SAR)' })
  monthlyRevenue: number;

  @ApiProperty({ enum: BookingStatus, example: BookingStatus.IN_PROGRESS })
  status: BookingStatus;

  @ApiProperty({
    enum: BookingDisplayStatus,
    example: BookingDisplayStatus.ACTIVE,
    description: 'ACTIVE or ENDING_SOON based on endDate',
  })
  displayStatus: BookingDisplayStatus;
}

export class ListingBookingResponseDto {
  @ApiProperty({ type: () => ListingBookingStatsDto })
  stats: ListingBookingStatsDto;

  @ApiProperty({ example: 9 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ type: () => [ListingBookingItemDto] })
  bookings: ListingBookingItemDto[];
}

// ── Listing Booking Detail ───────────────────────────────────────────────────

export class ContractOverviewDto {
  @ApiProperty({ example: '2026-02-01' }) startDate: Date;
  @ApiProperty({ example: '2026-05-01' }) endDate: Date;
  @ApiProperty({ example: 3, description: 'Duration in months' }) durationMonths: number;
  @ApiProperty({ example: 5, description: 'Long-term discount applied (%)' }) longTermDiscountApplied: number;
}

export class CapacityUtilizationDto {
  @ApiProperty({ example: 500, description: 'Total warehouse pallet capacity' }) totalWarehouseCapacity: number;
  @ApiProperty({ example: 40, description: 'Pallets allocated to this customer' }) allocated: number;
  @ApiProperty({ example: 38, description: 'Pallets currently in use' }) currentlyUsed: number;
  @ApiProperty({ example: 2, description: 'Pallets still available within this booking' }) availableWithinBooking: number;
}

export class BookingDetailSummaryDto {
  @ApiProperty({ enum: PreferredStorageType, example: PreferredStorageType.DRY_AMBIENT }) storageType: PreferredStorageType;
  @ApiProperty({ enum: BookingDisplayStatus, example: BookingDisplayStatus.ENDING_SOON }) displayStatus: BookingDisplayStatus;
}

export class QuickStatsDto {
  @ApiProperty({ example: 40, description: 'Allocated pallets' }) capacity: number;
  @ApiProperty({ example: 7200, description: 'Monthly cost (SAR)' }) monthlyCost: number;
  @ApiProperty({ example: '2026-02-01' }) startDate: Date;
  @ApiProperty({ example: '2026-05-01' }) endDate: Date;
  @ApiProperty({ example: 3, description: 'Contract duration in months' }) contractDuration: number;
  @ApiProperty({ example: 95, description: 'Utilization percentage' }) utilization: number;
}

export class ListingBookingDetailResponseDto {
  @ApiProperty({ type: () => ContractOverviewDto }) contractOverview: ContractOverviewDto;
  @ApiProperty({ type: () => CapacityUtilizationDto }) capacityUtilization: CapacityUtilizationDto;
  @ApiProperty({ type: () => BookingDetailSummaryDto }) summary: BookingDetailSummaryDto;
  @ApiProperty({ type: () => QuickStatsDto }) quickStats: QuickStatsDto;
}
