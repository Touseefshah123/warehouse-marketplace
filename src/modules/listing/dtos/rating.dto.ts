import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Min, Max } from 'class-validator';

export class CreateListingReviewDto {
  @ApiProperty({
    description: 'Rating score for the listing (1 = worst, 5 = best)',
    minimum: 1,
    maximum: 5,
    example: 4,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiPropertyOptional({
    description: 'Optional written review describing the experience',
    example: 'Great warehouse, very organized and easy to access.',
  })
  @IsString()
  @IsOptional()
  description?: string;
}
