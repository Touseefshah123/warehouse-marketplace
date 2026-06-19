import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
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
  password: string;

  @ApiProperty({ example: true, default: true })
  @IsBoolean()
  termsAccepted: boolean;

  @ApiPropertyOptional({
    enum: IndividualType,
    example: IndividualType.SAUDI_CITIZEN,
    nullable: true,
    description:
      'Optional at signup. If omitted, it must be provided during verification.',
  })
  @IsOptional()
  @IsEnum(IndividualType)
  legalStatus?: IndividualType;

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

  @ApiPropertyOptional({
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    description: 'Required when signing up as a team member',
  })
  @IsOptional()
  @IsUUID()
  teamMemberId?: string;

  @ApiPropertyOptional({
    example: 'buyer_team_member',
    description: 'Required when signing up as a team member. From Clerk invite publicMetadata.flxInviteType',
    enum: ['buyer_team_member', 'seller_team_member'],
  })
  @IsOptional()
  @IsIn(['buyer_team_member', 'seller_team_member'])
  inviteType?: 'buyer_team_member' | 'seller_team_member';
}
