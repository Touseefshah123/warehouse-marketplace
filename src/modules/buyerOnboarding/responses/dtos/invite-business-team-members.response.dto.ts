import { ApiProperty } from '@nestjs/swagger';

class TeamMemberDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  id: string;

  @ApiProperty({
    example: 'd16166c2-5a9e-479a-b5b6-f4a4b57fbe7a',
    nullable: true,
    description: 'null if invited email is not yet registered',
  })
  userId: string | null;

  @ApiProperty({ example: 'member@company.com' })
  email: string;
}

export class InviteBusinessTeamMembersResponseDto {
  @ApiProperty({ example: '4cd9bbf5-6290-4e07-8407-7607a22b6a5b' })
  buyerId: string;

  @ApiProperty({ example: '7c38b22a-c4d1-4d98-a5bb-b112678f5d72' })
  businessId: string;

  @ApiProperty({ example: 1 })
  invitedCount: number;

  @ApiProperty({ type: [TeamMemberDto] })
  members: TeamMemberDto[];

  @ApiProperty({ example: 'business' })
  onbaordingType: string;

  @ApiProperty({ example: 3 })
  onboardingStep: number;

  @ApiProperty({ example: false })
  isProfileComplete: boolean;
}
