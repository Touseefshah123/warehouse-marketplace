import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class ConfirmPaymentDto {
  // Card
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  cardholderName: string;

  @ApiProperty({ example: '4111111111111111' })
  @IsString()
  cardNumber: string;

  @ApiProperty({ example: '12/27' })
  @IsString()
  expiryDate: string;

  // Billing
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  billingName: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  billingAddress: string;

  @ApiProperty({ example: 'SA' })
  @IsString()
  country: string;

  @ApiProperty({ example: 'Riyadh' })
  @IsString()
  city: string;

  @ApiProperty({ example: '12345' })
  @IsString()
  postalCode: string;

  // Payment
  @ApiProperty({ example: 1500.0 })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({ example: 'SAR', default: 'SAR' })
  @IsOptional()
  @IsString()
  currency?: string;
}
