import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SignupResponseDto {
  @ApiProperty({ example: 'f4baf2c8-8198-4b47-a7fa-8bbec4f3731e' })
  userId: string;

  @ApiProperty({ example: 'user_39eopNtYgVsoVS5PmlYkDpGN1RU' })
  clerkUserId: string;

  @ApiProperty({ example: 'John' })
  fName: string;

  @ApiProperty({ example: 'Doe' })
  lName: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  email: string;

  @ApiProperty({ example: 'IQAMA_HOLDER' })
  type: string;

  @ApiProperty({ example: 'individual' })
  userType: string;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;

  @ApiProperty({ example: 'individual' })
  onbaordingType: string;

  @ApiProperty({ example: 1 })
  onboardingStep: number;

  @ApiPropertyOptional({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId?: string;

  @ApiPropertyOptional({ example: '5a324880-f4ac-43c9-998d-38dff4e39db7' })
  businessId?: string;

  @ApiPropertyOptional({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId?: string;
}

export class ExistingUserResponseDto {
  @ApiProperty({ example: 'f4baf2c8-8198-4b47-a7fa-8bbec4f3731e' })
  userId: string;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;

  @ApiProperty({ example: 'individual' })
  onboardingType: string;

  @ApiProperty({ example: 1 })
  onboardingStep: number;

  @ApiPropertyOptional({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId?: string;

  @ApiPropertyOptional({ example: 'de3f09b1-3117-4360-8812-c4f57ce3524d' })
  sellerId?: string;
}
