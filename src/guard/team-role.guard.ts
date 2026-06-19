import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { TEAM_ROLES_KEY } from '../constants/variables';
import {
  BuyerTeamRole,
  SellerTeamRole,
} from '../constants/enums/team-role.enum';
import { UserRole } from '../constants/enums/user-role.enum';
import { SellerTeamMemberEntity } from '../entities/seller/seller-team-member.entity';
import { BusinessTeamMemberEntity } from '../entities/buyer/business-team-member.entity';

@Injectable()
export class TeamRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dataSource: DataSource,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<
      (BuyerTeamRole | SellerTeamRole)[]
    >(TEAM_ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles?.length) return true;

    const request = context.switchToHttp().getRequest();
    const clerkUserId: string = request.userId;
    const userRole: UserRole = request.role;

    if (!clerkUserId)
      throw new UnauthorizedException('Authentication required');

    const requiresBuyer = requiredRoles.some((r) =>
      Object.values(BuyerTeamRole).includes(r as BuyerTeamRole),
    );
    const requiresSeller = requiredRoles.some((r) =>
      Object.values(SellerTeamRole).includes(r as SellerTeamRole),
    );

    if (requiresBuyer && !requiresSeller && userRole === UserRole.SELLER)
      throw new ForbiddenException('Buyer access required');
    if (requiresSeller && !requiresBuyer && userRole === UserRole.BUYER)
      throw new ForbiddenException('Seller access required');

    if (userRole !== UserRole.TEAM) return true;

    const sellerMember = await this.dataSource
      .getRepository(SellerTeamMemberEntity)
      .findOne({
        where: { user: { clerkUserId } },
        relations: ['user'],
      });

    if (sellerMember) {
      if (!requiredRoles.includes(sellerMember.role as SellerTeamRole))
        throw new ForbiddenException(
          `Requires one of roles: ${requiredRoles.join(', ')}`,
        );
      request.teamMember = sellerMember;
      return true;
    }

    const buyerMember = await this.dataSource
      .getRepository(BusinessTeamMemberEntity)
      .findOne({
        where: { user: { clerkUserId } },
        relations: ['user'],
      });

    if (buyerMember) {
      if (!requiredRoles.includes(buyerMember.role as BuyerTeamRole))
        throw new ForbiddenException(
          `Requires one of roles: ${requiredRoles.join(', ')}`,
        );
      request.teamMember = buyerMember;
      return true;
    }

    throw new ForbiddenException('Team member record not found');
  }
}
