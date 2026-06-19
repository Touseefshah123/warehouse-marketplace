import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../constants/enums/user-role.enum';
import { IndividualType } from '../../../constants/enums/individual-type.enum';

export class UserStatusResponseDto {
  @ApiProperty({ example: 'user_2abc123' })
  clerkUserId: string;

  @ApiProperty({ example: 'John' })
  fName: string;

  @ApiProperty({ example: 'Doe' })
  lName: string;

  @ApiProperty({ example: 'john@example.com' })
  email: string;

  @ApiProperty({ enum: UserRole, example: UserRole.BUYER })
  role: UserRole;

  @ApiPropertyOptional({
    enum: IndividualType,
    example: IndividualType.SAUDI_CITIZEN,
    nullable: true,
  })
  type?: IndividualType | null;

  @ApiPropertyOptional({ example: true, nullable: true })
  isVerified: boolean | null;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;

  @ApiProperty({ example: 2 })
  onboardingStep: number;

  @ApiPropertyOptional({ example: 'individual', nullable: true })
  onboardingType: string | null;
}
