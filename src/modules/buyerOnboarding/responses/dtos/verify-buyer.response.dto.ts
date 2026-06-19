import { ApiProperty } from '@nestjs/swagger';

export class VerifyBuyerResponseDto {
  @ApiProperty({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId: string;

  @ApiProperty({ example: true })
  isProfileComplete: boolean;

  @ApiProperty({ example: 'individual' })
  onbaordingType: string;

  @ApiProperty({ example: 5 })
  onboardingStep: number;
}
