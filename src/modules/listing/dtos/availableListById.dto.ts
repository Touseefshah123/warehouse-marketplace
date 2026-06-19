import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { AvailableListingsDto } from './availableList.dto';

export class AvailableListingsByIdDto extends AvailableListingsDto {
  @ApiPropertyOptional({
    example: 'uuid-of-listing',
    description: 'Filter by a specific listing ID',
  })
  @IsOptional()
  @IsUUID()
  listingId?: string;
}
