import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  Equals,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { BillingFrequency } from '../../../constants/enums/payment-method.enum';
import {
  HandlingStatus,
  HandlingType,
} from '../../../constants/enums/services.enum';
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

@ValidatorConstraint({ name: 'endDateAfterStart' })
class EndDateAfterStartConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    return new Date(value) > new Date(dto.startDate);
  }
  defaultMessage() {
    return 'endDate must be after startDate';
  }
}

@ValidatorConstraint({ name: 'inboundWithinRange' })
class InboundWithinRangeConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    const inbound = new Date(value);
    return (
      inbound >= new Date(dto.startDate) && inbound <= new Date(dto.endDate)
    );
  }
  defaultMessage() {
    return 'Expected inbound date must be within booking start and end dates';
  }
}

@ValidatorConstraint({ name: 'outboundWithinRange' })
class OutboundWithinRangeConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    const outbound = new Date(value);
    return (
      outbound >= new Date(dto.startDate) && outbound <= new Date(dto.endDate)
    );
  }
  defaultMessage() {
    return 'Expected outbound date must be within booking start and end dates';
  }
}

@ValidatorConstraint({ name: 'outboundAfterInbound' })
class OutboundAfterInboundConstraint implements ValidatorConstraintInterface {
  validate(value: string, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    if (!dto.expectedInboundDate) return true;
    return new Date(value) > new Date(dto.expectedInboundDate);
  }
  defaultMessage() {
    return 'Expected outbound date must be after expected inbound date';
  }
}

@ValidatorConstraint({ name: 'inboundDateMatchesHandlingFlag' })
class InboundDateMatchesHandlingFlagConstraint implements ValidatorConstraintInterface {
  validate(value: string | undefined, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    if (!dto.requiresInboundHandling) {
      return value === undefined || value === null || value === '';
    }
    return true;
  }
  defaultMessage() {
    return 'Expected inbound date must not be provided when inbound handling is false';
  }
}

@ValidatorConstraint({ name: 'inboundDateRequiredWhenHandlingEnabled' })
class InboundDateRequiredWhenHandlingEnabledConstraint implements ValidatorConstraintInterface {
  validate(value: string | undefined, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    if (!dto.requiresInboundHandling) {
      return true;
    }
    return value !== undefined && value !== null && value !== '';
  }
  defaultMessage() {
    return 'Expected inbound date is required when inbound handling is true';
  }
}

@ValidatorConstraint({ name: 'outboundDateMatchesHandlingFlag' })
class OutboundDateMatchesHandlingFlagConstraint implements ValidatorConstraintInterface {
  validate(value: string | undefined, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    if (!dto.requiresOutboundHandling) {
      return value === undefined || value === null || value === '';
    }
    return true;
  }
  defaultMessage() {
    return 'Expected outbound date must not be provided when outbound handling is false';
  }
}

@ValidatorConstraint({ name: 'outboundDateRequiredWhenHandlingEnabled' })
class OutboundDateRequiredWhenHandlingEnabledConstraint implements ValidatorConstraintInterface {
  validate(value: string | undefined, args: ValidationArguments) {
    const dto = args.object as CreateBookingDto;
    if (!dto.requiresOutboundHandling) {
      return true;
    }
    return value !== undefined && value !== null && value !== '';
  }
  defaultMessage() {
    return 'Expected outbound date is required when outbound handling is true';
  }
}

export class CreateBookingDto {
  @ApiProperty({ example: '72f2c1ce-1234-4abc-8def-0011223344aa' })
  @IsUUID()
  listingId: string;

  @ApiProperty({
    enum: PreferredStorageType,
    example: PreferredStorageType.COOL,
  })
  @IsEnum(PreferredStorageType)
  storageType: PreferredStorageType;

  @ApiProperty({ example: 10, minimum: 1 })
  @IsInt()
  @Min(1)
  numberOfPallets: number;

  @ApiProperty({ example: '2026-03-01' })
  @IsDateString()
  @Validate(StartDateNotInPastConstraint)
  startDate: string;

  @ApiProperty({ example: '2026-06-01' })
  @IsDateString()
  @Validate(EndDateAfterStartConstraint)
  endDate: string;
  @ApiProperty({
    enum: BillingFrequency,
    example: BillingFrequency.MONTHLY,
    description:
      'DAILY / WEEKLY / MONTHLY = recurring billing per cycle. FULL = pay entire booking upfront in one payment.',
  })
  @IsEnum(BillingFrequency)
  billingFrequency: BillingFrequency;

  @ApiProperty({ example: 'Electronics' })
  @IsString()
  inventoryCategory: string;

  @ApiPropertyOptional({ example: 'SKU-00123' })
  @IsOptional()
  @IsString()
  skuReferenceNumber?: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  isFragile: boolean;

  @ApiPropertyOptional({
    example: 50,
    deprecated: true,
    description:
      'Legacy product-unit quantity. Inventory rows created from booking handling now store the booked pallet count from numberOfPallets.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @ApiPropertyOptional({ example: 'BATCH-2024-01' })
  @IsOptional()
  @IsString()
  batchNumber?: string;

  @ApiPropertyOptional({ example: '2027-01-01' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiPropertyOptional({ example: 'Handle with care' })
  @IsOptional()
  @IsString()
  specialHandling?: string;

  @ApiPropertyOptional({
    enum: HandlingStatus,
    description:
      'Optional shared handling status applied to each inventory record created from this booking request.',
  })
  @IsOptional()
  @IsEnum(HandlingStatus)
  handlingStatus?: HandlingStatus;

  @ApiPropertyOptional({
    enum: HandlingType,
    deprecated: true,
    description:
      'Legacy field. Booking creation now derives inventory direction from requiresInboundHandling/requiresOutboundHandling and their expected dates.',
  })
  @IsOptional()
  @IsEnum(HandlingType)
  handlingType?: HandlingType;
  @ApiProperty({ example: false })
  @IsBoolean()
  isTemperatureSensitive: boolean;

  @ApiProperty({ example: false })
  @IsBoolean()
  requiresInboundHandling: boolean;

  @ApiPropertyOptional({
    example: '2026-04-04',
    description:
      'Required when requiresInboundHandling is true. If both inbound and outbound handling are enabled, the API creates a separate inbound inventory record using this date.',
  })
  @IsOptional()
  @Validate(InboundDateRequiredWhenHandlingEnabledConstraint)
  @Validate(InboundDateMatchesHandlingFlagConstraint)
  @IsDateString()
  @Validate(InboundWithinRangeConstraint)
  expectedInboundDate?: string;

  @ApiProperty({ example: false })
  @IsBoolean()
  requiresOutboundHandling: boolean;

  @ApiPropertyOptional({
    example: '2026-05-01',
    description:
      'Required when requiresOutboundHandling is true. If both inbound and outbound handling are enabled, the API creates a separate outbound inventory record using this date.',
  })
  @IsOptional()
  @Validate(OutboundDateRequiredWhenHandlingEnabledConstraint)
  @Validate(OutboundDateMatchesHandlingFlagConstraint)
  @IsDateString()
  @Validate(OutboundWithinRangeConstraint)
  @Validate(OutboundAfterInboundConstraint)
  expectedOutboundDate?: string;

  @ApiProperty({ example: true })
  @Equals(true, { message: 'You must agree to warehouse rules' })
  agreedToWarehouseRules: boolean;

  @ApiProperty({ example: true })
  @Equals(true, { message: 'You must agree to cancellation policy' })
  agreedToCancellationPolicy: boolean;
}
