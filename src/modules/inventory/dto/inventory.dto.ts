import {
  HandlingStatus,
  HandlingType,
} from '../../../constants/enums/services.enum';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInventoryDto {
  @IsUUID()
  bookingId: string;

  @IsEnum(HandlingType)
  handlingType: HandlingType;

  @IsOptional()
  @IsString()
  inventoryCategory?: string;

  @IsOptional()
  @IsString()
  skuReferenceNumber?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @IsOptional()
  @IsString()
  batchNumber?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @IsOptional()
  @IsString()
  specialHandling?: string;

  @IsOptional()
  @IsEnum(HandlingStatus)
  handlingStatus?: HandlingStatus;
}

export class UpdateInventoryMovementDto {
  @ApiProperty({ example: '9e9274c5-46f3-4788-96df-d9fd20d78193' })
  @IsUUID()
  inventoryId: string;

  @ApiProperty({ enum: HandlingStatus, example: HandlingStatus.RECIEVED })
  @IsEnum(HandlingStatus)
  handlingStatus: HandlingStatus;
}
