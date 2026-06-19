import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSellerOperationsResponseDto {
  @ApiProperty({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId: string;

  @ApiPropertyOptional({ example: '3PL' })
  operatorType?: string | null;

  @ApiPropertyOptional({ example: 5 })
  numberOfYearsInOperation?: number | null;

  @ApiPropertyOptional({ example: 2 })
  numberOfFacilities?: number | null;

  @ApiProperty({ example: '2026-02-14T12:00:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ example: 'seller' })
  onbaordingType: string;

  @ApiProperty({ example: 3 })
  onboardingStep: number;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;
}

export class UpdateSellerStorageTypesResponseDto {
  @ApiProperty({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId: string;

  @ApiProperty({ example: 'COOL', description: 'Storage type offered by the seller' })
  storageType: string;

  @ApiPropertyOptional({ example: '2026-02-14T12:00:00.000Z' })
  updatedAt?: Date | null;
}

export class UpdateSellerServicesResponseDto {
  @ApiProperty({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId: string;

  @ApiProperty({ type: [String], example: ['NAME'] })
  services: string[];

  @ApiPropertyOptional({ example: '2026-02-14T12:00:00.000Z' })
  updatedAt?: Date | null;
}

export class UpdateSellerOperationCapabilitiesResponseDto {
  @ApiProperty({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId: string;

  @ApiPropertyOptional({ example: '3PL' })
  operatorType?: string | null;

  @ApiPropertyOptional({ example: 5 })
  numberOfYearsInOperation?: number | null;

  @ApiPropertyOptional({ example: 2 })
  numberOfFacilities?: number | null;

  @ApiProperty({ type: [String], example: ['DRY', 'AC', 'COOL', 'FROZEN'] })
  storageTypes: string[];

  @ApiProperty({ type: [String], example: ['NAME'] })
  services: string[];

  @ApiProperty({ example: 'seller' })
  onbaordingType: string;

  @ApiProperty({ example: 4 })
  onboardingStep: number;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;
}

export class VerifySellerResponseDto {
  @ApiProperty({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId: string;

  @ApiPropertyOptional({ type: Object, nullable: true })
  iqama?: unknown | null;

  @ApiPropertyOptional({ type: Object, nullable: true })
  visa?: unknown | null;

  @ApiPropertyOptional({
    example: '/uploads/verification/commercial-registration.pdf',
    nullable: true,
  })
  commercialRegistrationImageUrl?: string | null;

  @ApiPropertyOptional({
    example: '/uploads/verification/insurance.pdf',
    nullable: true,
  })
  insuranceCertificationImageUrl?: string | null;

  @ApiProperty({ example: true })
  isProfileComplete: boolean;

  @ApiProperty({ example: 'seller' })
  onbaordingType: string;

  @ApiProperty({ example: 6 })
  onboardingStep: number;
}

export class InviteSellerTeamMembersResponseDto {
  @ApiProperty({ example: '5a324880-f4ac-43c9-998d-38dff4e39db7' })
  businessId: string;

  @ApiProperty({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId: string;

  @ApiProperty({ example: 1 })
  invitedCount: number;

  @ApiProperty({ example: 0 })
  skippedCount: number;

  @ApiProperty({ type: [Object] })
  members: unknown[];

  @ApiProperty({ example: 'seller' })
  onbaordingType: string;

  @ApiProperty({ example: 5 })
  onboardingStep: number;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;
}
