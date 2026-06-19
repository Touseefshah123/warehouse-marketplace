import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class SellerTeamMemberDto {
  @ApiProperty() id: string;
  @ApiPropertyOptional({ nullable: true }) userId: string | null;
  @ApiProperty() email: string;
}

export class InviteSellerTeamMembersResponseDto {
  @ApiProperty() sellerId: string;
  @ApiProperty() businessId: string;
  @ApiProperty() invitedCount: number;
  @ApiProperty({ type: [SellerTeamMemberDto] }) members: SellerTeamMemberDto[];
  @ApiPropertyOptional({ nullable: true }) onbaordingType?: string | null;
  @ApiProperty() onboardingStep: number;
  @ApiProperty() isProfileComplete: boolean;
}
