import { IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { BuyerTeamRole } from '../../../constants/enums/team-role.enum';

export class UpdateBuyerTeamMemberRoleDto {
  @ApiProperty({ example: 'uuid-of-team-member' })
  @IsUUID()
  teamMemberId: string;

  @ApiProperty({ enum: BuyerTeamRole, example: BuyerTeamRole.ADMIN })
  @IsEnum(BuyerTeamRole)
  role: BuyerTeamRole;
}
