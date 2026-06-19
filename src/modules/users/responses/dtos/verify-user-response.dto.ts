import { ApiProperty } from '@nestjs/swagger';

export class VerifyUserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  clerkUserId: string;

  @ApiProperty()
  isVerified: boolean;
}
