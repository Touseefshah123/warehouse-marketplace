import { IsEnum, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SellerTeamRole } from '../../../constants/enums/team-role.enum';

export class UpdateSellerTeamMemberRoleDto {
  @ApiProperty({ example: 'uuid-of-team-member' })
  @IsUUID()
  teamMemberId: string;

  @ApiProperty({ enum: SellerTeamRole, example: SellerTeamRole.ADMIN })
  @IsEnum(SellerTeamRole)
  role: SellerTeamRole;
}
