import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBusinessInfoResponseDto {
  @ApiProperty({ example: '7c38b22a-c4d1-4d98-a5bb-b112678f5d72' })
  businessId: string;

  @ApiProperty({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId: string;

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

  @ApiPropertyOptional({ example: 'https://acme-logistics.com' })
  websiteUrl?: string | null;

  @ApiProperty({ example: '2026-02-14T12:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ example: 'business' })
  onbaordingType: string;

  @ApiProperty({ example: 2 })
  onboardingStep: number;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;
}
