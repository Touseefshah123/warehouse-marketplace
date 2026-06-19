import {
  IsBoolean,
  IsDateString,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateShipmentFromBookingDto {
  @IsString()
  bookingId: string;

  @IsNumber()
  numberOfPallets: number;

  @IsBoolean()
  requiresInboundHandling: boolean;

  @IsOptional()
  @IsDateString()
  expectedInboundDate?: string;

  @IsOptional()
  @IsNumber()
  inboundHandlingFee?: number | null;

  @IsBoolean()
  requiresOutboundHandling: boolean;

  @IsOptional()
  @IsDateString()
  expectedOutboundDate?: string;

  @IsOptional()
  @IsNumber()
  outboundHandlingFee?: number | null;
}
