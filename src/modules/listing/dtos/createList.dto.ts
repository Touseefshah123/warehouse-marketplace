import {
  IsString,
  IsNotEmpty,
  ValidateNested,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

// class LocationDto {
//   @ApiProperty({ example: '123 Main St' })
//   @IsString()
//   @IsNotEmpty()
//   streetAddress: string;

//   @ApiProperty({ example: 'Riyadh' })
//   @IsString()
//   @IsNotEmpty()
//   city: string;

//   @ApiProperty({ example: '12345' })
//   @IsString()
//   @IsNotEmpty()
//   postcode: string;

//   @ApiProperty({ example: 'Saudi Arabia' })
//   @IsString()
//   @IsNotEmpty()
//   country: string;
// }

export class CreateDraftDto {
  @ApiProperty({ example: 'Name of warehouse' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '123 Main St' })
  @IsString()
  @IsNotEmpty()
  streetAddress: string;

  @ApiProperty({ example: 'Riyadh' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 12345 })
  @IsNumber()
  @IsNotEmpty()
  postcode: number;

  @ApiProperty({ example: 'Saudi Arabia' })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({ example: 'Cold storage facility with 24/7 monitoring.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'CCTV, loading docks, forklift support.' })
  @IsString()
  @IsNotEmpty()
  aboutFacility: string;
}
