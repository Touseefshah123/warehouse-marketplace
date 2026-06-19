import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpsertSellerBusinessResponseDto {
  @ApiProperty({ example: '5a324880-f4ac-43c9-998d-38dff4e39db7' })
  businessId: string;

  @ApiProperty({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId: string;

  @ApiPropertyOptional({ example: 'ACME Logistics LLC' })
  legalName?: string | null;

  @ApiPropertyOptional({ example: 'LLC' })
  type?: string | null;

  @ApiPropertyOptional({ example: 'Saudi Arabia' })
  country?: string | null;

  @ApiPropertyOptional({ example: 'CR-1234567890' })
  registrationNumber?: string | null;

  @ApiPropertyOptional({ example: 'VAT-123456789012345' })
  vatNumber?: string | null;

  @ApiPropertyOptional({
    example: '123 King Fahd Road, Riyadh',
    nullable: true,
  })
  registeredAddress?: string | null;

  @ApiProperty({ example: '2026-02-14T12:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ example: 'seller' })
  onbaordingType: string;

  @ApiProperty({ example: 2 })
  onboardingStep: number;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;
}
