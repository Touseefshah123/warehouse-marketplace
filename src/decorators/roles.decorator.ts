import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../constants/enums/user-role.enum';
import { ROLES_KEY } from '../constants/variables';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
