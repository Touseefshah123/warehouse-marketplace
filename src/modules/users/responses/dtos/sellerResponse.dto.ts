import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SellerResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  ownerId: string;

  @ApiPropertyOptional()
  businessId?: string | null;

  @ApiPropertyOptional()
  operatorType?: string | null;

  @ApiPropertyOptional()
  numberOfYearsInOperation?: number | null;

  @ApiPropertyOptional()
  numberOfFacilities?: number | null;

  @ApiPropertyOptional()
  insuranceCertificationImageUrl?: string | null;

  @ApiPropertyOptional()
  commercialRegistrationImageUrl?: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}