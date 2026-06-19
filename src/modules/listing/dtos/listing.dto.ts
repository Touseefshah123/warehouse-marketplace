import {
  IsString,
  IsEnum,
  IsBoolean,
  IsInt,
  IsDateString,
  IsOptional,
  Min,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { PalletTypes } from '../../../constants/enums/pallet-types.enum';
import { PalletUnits } from '../../../constants/enums/pallet-units.enum';
import { ReviewPeriod } from '../../../constants/enums/review-period.enum';

@ValidatorConstraint({ name: 'startDateNotInPast' })
class StartDateNotInPastConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [year, month, day] = value.split('T')[0].split('-').map(Number);
    const input = new Date(year, month - 1, day);
    return input >= today;
  }
  defaultMessage() {
    return 'startDate cannot be in the past';
  }
}

export class CreateListingDto {
  @ApiProperty({ example: 'Riyadh' })
  @IsString()
  location: string;

  @ApiProperty({ example: 'Cold storage facility with 24/7 monitoring.' })
  @IsString()
  description: string;

  @ApiProperty({ example: 'CCTV, loading docks, forklift support.' })
  @IsString()
  aboutFacility: string;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiProperty({ enum: PreferredStorageType, example: PreferredStorageType.COOL })
  @IsEnum(PreferredStorageType)
  storageType: PreferredStorageType;

  @ApiProperty({ enum: PalletUnits, example: PalletUnits.CUBIC_METER })
  @IsEnum(PalletUnits)
  palletUnit: PalletUnits;

  @ApiProperty({ enum: PalletTypes, example: PalletTypes.EURO })
  @IsEnum(PalletTypes)
  palletType: PalletTypes;

  @ApiProperty({ example: 180 })
  @IsInt()
  @Min(1)
  maxPalletHeight: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  allowedGeneralGoods: boolean;

  @ApiProperty({ example: false })
  @IsBoolean()
  allowedHazardousMaterial: boolean;

  @ApiProperty({ example: 1200 })
  @IsInt()
  totalPaletteCapacity: number;

  @ApiProperty({ example: 900 })
  @IsInt()
  availablePaletteCapacity: number;

  @ApiProperty({ example: 50 })
  @IsInt()
  minimumBookingQuantity: number;

  @ApiProperty({ example: 30 })
  @IsInt()
  minimumDurationInNumberOfDays: number;

  @ApiProperty({ example: '2026-03-01' })
  @IsDateString()
  @Validate(StartDateNotInPastConstraint)
  availabilityStartDate: Date;

  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  availabilityEndDate: Date;

  @ApiPropertyOptional({ enum: ReviewPeriod, example: ReviewPeriod.THREE_MONTHS })
  @IsOptional()
  @IsEnum(ReviewPeriod)
  availabilityReview?: ReviewPeriod;

  @ApiProperty({ example: 120 })
  @IsInt()
  pricePerPalletePerMonth: number;

  @ApiProperty({ example: 10000 })
  @IsInt()
  basePrice: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsInt()
  volumeDiscounts?: number;

  @ApiProperty({ example: 100 })
  @IsInt()
  minimumVolume: number;

  @ApiProperty({ example: 15 })
  @IsInt()
  longTermDiscounts: number;

  @ApiProperty({ example: 90 })
  @IsInt()
  minimumDuration: number;

  @ApiPropertyOptional({ example: 25 })
  @IsOptional()
  @IsInt()
  inboundHandlingFee?: number;

  @ApiPropertyOptional({ example: 25 })
  @IsOptional()
  @IsInt()
  outboundHandlingFee?: number;

  @ApiProperty({ example: 'Truck' })
  @IsString()
  transportType: string;

  @ApiProperty({ example: 'Riyadh Region' })
  @IsString()
  transportCoverageArea: string;

  @ApiProperty({ example: 50 })
  @IsInt()
  transportPricing: number;

  @ApiProperty({ example: 200 })
  @IsInt()
  transportFee: number;
}
