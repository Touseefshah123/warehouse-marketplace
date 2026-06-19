import { ApiProperty } from '@nestjs/swagger';

export class BookingStatsResponseDto {
  @ApiProperty({ example: 2, description: 'Number of active bookings' })
  activeBookings: number;

  @ApiProperty({ example: 1, description: 'Bookings pending approval' })
  pendingApproval: number;

  @ApiProperty({ example: 1, description: 'Active bookings ending within 30 days' })
  endingSoon: number;

  @ApiProperty({ example: 9200, description: 'Total monthly spend across all active bookings (SAR)' })
  totalMonthlySpend: number;
}
