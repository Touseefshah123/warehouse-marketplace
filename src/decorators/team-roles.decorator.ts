import { SetMetadata } from '@nestjs/common';
import { BuyerTeamRole, SellerTeamRole } from '../constants/enums/team-role.enum';
import { TEAM_ROLES_KEY } from '../constants/variables';

export const TeamRoles = (...roles: (BuyerTeamRole | SellerTeamRole)[]) =>
  SetMetadata(TEAM_ROLES_KEY, roles);
