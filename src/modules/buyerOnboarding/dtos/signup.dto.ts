import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IndividualType } from '../../../constants/enums/individual-type.enum';

export class SignupDto {
  @ApiProperty({ example: 'John', default: 'John' })
  @IsString()
  fName: string;

  @ApiProperty({ example: 'Doe', default: 'Doe' })
  @IsString()
  lName: string;

  @ApiProperty({
    example: 'john.doe@example.com',
    default: 'john.doe@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    minLength: 8,
    example: 'StrongPass123',
    default: 'StrongPass123',
  })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: true, default: true })
  @IsBoolean()
  termsAccepted: boolean;

  @ApiProperty({
    enum: IndividualType,
    example: IndividualType.SAUDI_CITIZEN,
    default: IndividualType.SAUDI_CITIZEN,
  })
  @IsEnum(IndividualType)
  type: IndividualType;

  @ApiPropertyOptional({ example: '1234567890' })
  @IsOptional()
  @IsString()
  citizenId?: string;

  @ApiPropertyOptional({
    example: null,
    default: null,
    nullable: true,
    description:
      'Verifier user id (UUID). Keep null during signup unless verifier user already exists.',
  })
  @IsOptional()
  @IsString()
  verifiedById?: string;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;
}
