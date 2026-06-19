import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../../../../constants/enums/user-role.enum';

export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  clerkUserId: string;

  @ApiProperty()
  fName: string;

  @ApiProperty()
  lName: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiPropertyOptional()
  isVerified?: boolean;

  @ApiPropertyOptional()
  isProfileComplete?: boolean;

  @ApiPropertyOptional()
  onboardingStep?: number;

  @ApiPropertyOptional()
  onboardingType?: string | null;
}
