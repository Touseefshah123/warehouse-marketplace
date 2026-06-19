import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BuyerTypes } from '../../../../constants/enums/buyer-types.enum';
import { PreferredStorageType } from '../../../../constants/enums/preferred-storage.enum';

export class BuyerResponseDto {
  @ApiProperty({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  id: string;

  @ApiProperty({ enum: BuyerTypes, example: BuyerTypes.INDIVIDUAL })
  type: BuyerTypes;

  @ApiProperty({ example: 'f4baf2c8-8198-4b47-a7fa-8bbec4f3731e' })
  ownerId: string;

  @ApiPropertyOptional({ example: 20, nullable: true })
  preferredSearchRange?: number | null;

  @ApiPropertyOptional({ example: 'Riyadh', nullable: true })
  preferredCity?: string | null;

  @ApiProperty({ example: '2026-02-14T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-02-14T12:00:00.000Z' })
  updatedAt: Date;
}

export class CreateBuyerPreferencesResponseDto {
  @ApiProperty({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId: string;

  @ApiPropertyOptional({ example: 20, nullable: true })
  preferredSearchRange?: number | null;

  @ApiPropertyOptional({ example: 'Riyadh', nullable: true })
  preferredCity?: string | null;

  @ApiPropertyOptional({
    enum: PreferredStorageType,
    example: PreferredStorageType.DRY_AMBIENT,
    nullable: true,
  })
  preferredStorageType?: PreferredStorageType | null;

  @ApiProperty({ example: 'business' })
  onbaordingType: string;

  @ApiProperty({ example: 4 })
  onboardingStep: number;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;
}
