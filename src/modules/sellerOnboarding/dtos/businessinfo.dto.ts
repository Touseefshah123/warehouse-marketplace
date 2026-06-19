import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBusinessInfoDto {
  @ApiPropertyOptional({
    example: 'ACME Logistics LLC',
    default: 'ACME Logistics LLC',
  })
  @IsOptional()
  @IsString()
  legalName?: string;

  @ApiPropertyOptional({ example: 'LLC', default: '' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ example: 'Saudi Arabia', default: 'Saudi Arabia' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ example: 'CR-1234567890', default: '' })
  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @ApiPropertyOptional({
    example: 'VAT-123456789012345',
    default: '',
  })
  @IsOptional()
  @IsString()
  vatNumber?: string;

  @ApiPropertyOptional({
    example: 'https://acme-logistics.com',
    default: '',
  })
  @ApiPropertyOptional({ example: '123 King Fahd Road, Riyadh' })
  @IsOptional()
  @IsString()
  registeredAddress?: string;
}
