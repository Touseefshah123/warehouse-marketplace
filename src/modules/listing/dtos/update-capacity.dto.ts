import {
  IsInt,
  IsDateString,
  IsEnum,
  IsOptional,
  Min,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ReviewPeriod } from '../../../constants/enums/review-period.enum';

@ValidatorConstraint({ name: 'availableNotExceedsTotal' })
class AvailableNotExceedsTotalConstraint
  implements ValidatorConstraintInterface
{
  validate(value: number, args: ValidationArguments) {
    const dto = args.object as CapacityDto;
    return value <= dto.totalPaletteCapacity;
  }
  defaultMessage() {
    return 'Available pallet capacity cannot exceed total pallet capacity';
  }
}

@ValidatorConstraint({ name: 'minQtyNotExceedsAvailable' })
class MinQtyNotExceedsAvailableConstraint
  implements ValidatorConstraintInterface
{
  validate(value: number, args: ValidationArguments) {
    const dto = args.object as CapacityDto;
    return value <= dto.availablePaletteCapacity;
  }
  defaultMessage() {
    return 'Minimum booking quantity cannot exceed available pallet capacity';
  }
}

@ValidatorConstraint({ name: 'endDateAfterStart' })
class EndDateAfterStartConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const dto = args.object as CapacityDto;
    return new Date(value) > new Date(dto.availabilityStartDate as unknown as string);
  }
  defaultMessage() {
    return 'Availability end date must be after start date';
  }
}

@ValidatorConstraint({ name: 'minDurationNotExceedsWindow' })
class MinDurationNotExceedsWindowConstraint implements ValidatorConstraintInterface {
  validate(value: number, args: ValidationArguments) {
    const dto = args.object as CapacityDto;
    if (!dto.availabilityStartDate || !dto.availabilityEndDate) return true;
    const start = new Date(dto.availabilityStartDate as unknown as string);
    const end = new Date(dto.availabilityEndDate as unknown as string);
    const windowDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return value <= windowDays;
  }
  defaultMessage(args: ValidationArguments) {
    const dto = args.object as CapacityDto;
    const start = new Date(dto.availabilityStartDate as unknown as string);
    const end = new Date(dto.availabilityEndDate as unknown as string);
    const windowDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return `minimumDurationInNumberOfDays (${args.value}) cannot exceed the availability window (${windowDays} days)`;
  }
}

export class CapacityDto {
  @ApiProperty({ example: 1200 })
  @IsInt()
  @Min(1)
  totalPaletteCapacity: number;

  @ApiProperty({ example: 900 })
  @IsInt()
  @Min(0)
  @Validate(AvailableNotExceedsTotalConstraint)
  availablePaletteCapacity: number;

  @ApiProperty({ example: 50 })
  @IsInt()
  @Min(1)
  @Validate(MinQtyNotExceedsAvailableConstraint)
  minimumBookingQuantity: number;

  @ApiProperty({ example: 30 })
  @IsInt()
  @Min(1)
  @Validate(MinDurationNotExceedsWindowConstraint)
  minimumDurationInNumberOfDays: number;

  @ApiProperty({ example: '2026-03-01' })
  @IsDateString()
  availabilityStartDate: Date;

  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  @Validate(EndDateAfterStartConstraint)
  availabilityEndDate: Date;

  @ApiPropertyOptional({ enum: ReviewPeriod, example: ReviewPeriod.THREE_MONTHS })
  @IsOptional()
  @IsEnum(ReviewPeriod)
  availabilityReview?: ReviewPeriod;
}
