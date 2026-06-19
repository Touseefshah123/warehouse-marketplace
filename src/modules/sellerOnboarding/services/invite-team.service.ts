import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserEntity } from '../../../entities/users/user.entity';
import { SellerEntity } from '../../../entities/seller/seller.entity';

import { SellerTeamMemberEntity } from '../../../entities/seller/seller-team-member.entity';

import { BuyerEntity } from '../../../entities/buyer/buyer.entity';

import { InviteSellerTeamMembersDto } from '../dtos/invite-seller-team-members.dto';
import { UpdateSellerTeamMemberRoleDto } from '../dtos/update-team-member-role.dto';

import { UserOnboardingService } from '../../common/user-onBoarding.service';

import { IInviteSellerTeamMembersResponse } from '../types/interfaces/seller.interface';
import { UserService } from '../../users/user.service';
import { SellerSteps } from '../../../constants/enums/onboarding-steps.enum';
import { TransactionService } from '../../common/transaction-manager.service';
import { ClerkService } from '../../auth/services/clerk.service';
import { AppException } from '../../../exceptions/app.exception';
import { SellerTeamRole } from '../../../constants/enums/team-role.enum';
@Injectable()
export class InviteTeamService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(SellerEntity)
    private readonly sellerRepository: Repository<SellerEntity>,
    @InjectRepository(BuyerEntity)
    private readonly buyerRepository: Repository<BuyerEntity>,
    @InjectRepository(SellerTeamMemberEntity)
    private readonly sellerTeamMemberRepository: Repository<SellerTeamMemberEntity>,

    private userOnBoardingService: UserOnboardingService,
    private readonly userService: UserService,
    private readonly tX: TransactionService,
    private readonly clerkService: ClerkService,
  ) {}

  private describeClerkInviteError(error: unknown) {
    if (!error) return 'Failed to create invitation';
    if (typeof error === 'string') return error;

    const err = error as any;

    if (typeof err?.getResponse === 'function') {
      const resp = err.getResponse();
      const msg = (resp as any)?.message;
      if (typeof msg === 'string') return msg;
      if (Array.isArray(msg)) return msg.join(', ');
    }

    const msg = err?.response?.message;
    if (typeof msg === 'string') return msg;
    if (Array.isArray(msg)) return msg.join(', ');

    if (typeof err?.message === 'string') return err.message;

    return 'Failed to create invitation';
  }

  private async skipInvitation(seller: SellerEntity, businessId: string) {
    const updatedUser =
      await this.userOnBoardingService.advanceSellerOnboarding(seller.owner!, {
        expectedStep: SellerSteps.INVITE_TEAM,
      });

    return {
      sellerId: seller.id,
      businessId,
      invitedCount: 0,
      members: [],
      onbaordingType: updatedUser.onboardingType,
      onboardingStep: updatedUser.onboardingStep,
      isProfileComplete: updatedUser.isProfileComplete,
    };
  }

  async inviteTeamMembers(
    userId: string,
    dto: InviteSellerTeamMembersDto,
  ): Promise<IInviteSellerTeamMembersResponse> {
    const seller = await this.userService.getUnvarifiedSeller(userId);

    if (seller.owner?.isProfileComplete) {
      throw new AppException(
        'PROFILE_ALREADY_COMPLETE',
        'Profile is already complete',
        HttpStatus.BAD_REQUEST,
      );
    }

    const currentStep = seller.owner?.onboardingStep ?? 1;
    if (currentStep < SellerSteps.INVITE_TEAM) {
      throw new AppException(
        'STEP_NOT_COMPLETE',
        `Complete step ${currentStep} before proceeding to step ${SellerSteps.INVITE_TEAM}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    if (!seller.businessId)
      throw new AppException(
        'SELLER_NO_BUSINESS',
        'Seller has no associated business',
        HttpStatus.BAD_REQUEST,
      );

    const businessId = seller.businessId;

    if (dto.skipped) {
      return this.skipInvitation(seller, businessId);
    }

    const emails = [
      ...new Set(
        dto.emails!.map((e) => e.trim().toLowerCase()).filter((e) => e.length),
      ),
    ];

    const [existingCount, alreadyInvited, invitedByOthers, existingUsers] =
      await Promise.all([
        this.sellerTeamMemberRepository.countBy({ businessId }),
        this.sellerTeamMemberRepository.find({
          where: { businessId, email: In(emails) },
          select: ['email'],
        }),
        this.sellerTeamMemberRepository.find({
          where: { email: In(emails) },
          select: ['email'],
        }),
        this.userRepository.find({
          where: { email: In(emails) },
          select: ['id', 'email'],
        }),
      ]);

    if (existingCount + emails.length > 2) {
      throw new AppException(
        'TEAM_MEMBER_LIMIT_REACHED',
        'Team member limit reached. Cannot invite more than 2 members',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (alreadyInvited.length > 0) {
      throw new AppException(
        'MEMBER_ALREADY_INVITED',
        `${alreadyInvited[0].email} is already invited to your team`,
        HttpStatus.CONFLICT,
      );
    }

    if (invitedByOthers.length > 0) {
      throw new AppException(
        'MEMBER_IN_ANOTHER_SELLER',
        `${invitedByOthers[0].email} is already a team member of another seller`,
        HttpStatus.CONFLICT,
      );
    }

    const userMap = new Map(existingUsers.map((u) => [u.email, u]));
    const registeredIds = existingUsers.map((u) => u.id);

    if (registeredIds.length > 0) {
      const [buyerConflicts, sellerConflicts] = await Promise.all([
        this.buyerRepository.find({
          where: { ownerId: In(registeredIds) },
          select: ['ownerId'],
        }),
        this.sellerRepository.find({
          where: { ownerId: In(registeredIds) },
          select: ['ownerId'],
        }),
      ]);

      if (buyerConflicts.length > 0) {
        const email = existingUsers.find(
          (u) => u.id === buyerConflicts[0].ownerId,
        )?.email;
        throw new AppException(
          'MEMBER_HAS_BUYER_ACCOUNT',
          `${email} already has a buyer account and cannot be a team member`,
          HttpStatus.CONFLICT,
        );
      }
      if (sellerConflicts.length > 0) {
        const email = existingUsers.find(
          (u) => u.id === sellerConflicts[0].ownerId,
        )?.email;
        throw new AppException(
          'MEMBER_HAS_SELLER_ACCOUNT',
          `${email} already has a seller account and cannot be a team member`,
          HttpStatus.CONFLICT,
        );
      }
    }

    const result = await this.tX.run(async (manager) => {
      const sellerTeam = manager.getRepository(SellerTeamMemberEntity);
      const saved = await sellerTeam.save(
        emails.map((email) => ({
          businessId,
          userId: userMap.get(email)?.id ?? null,
          email,
        })),
      );

      const members = saved.map((s) => ({
        id: s.id,
        userId: s.userId,
        email: s.email!,
      }));

      return {
        sellerId: seller.id,
        businessId,
        invitedCount: members.length,
        members,
        onbaordingType: seller.owner!.onboardingType,
        onboardingStep: seller.owner!.onboardingStep,
        isProfileComplete: seller.owner!.isProfileComplete,
      };
    });

    const createdInvitationIds: string[] = [];
    try {
      const { redirectUrl, expiresInDays, notify } =
        this.clerkService.getInvitationDefaults();

      const settled = await Promise.allSettled(
        result.members.map((member) =>
          this.clerkService.createInvitation({
            emailAddress: member.email,
            redirectUrl,
            expiresInDays,
            notify,
            publicMetadata: {
              flxInviteType: 'seller_team_member',
              teamMemberId: member.id,
              businessId: result.businessId,
            },
          }),
        ),
      );

      const failures: { email: string; reason: string }[] = [];
      settled.forEach((s, idx) => {
        const member = result.members[idx];
        if (s.status === 'fulfilled') {
          if ((s.value as any)?.id)
            createdInvitationIds.push((s.value as any).id);
          return;
        }
        failures.push({
          email: member.email,
          reason: this.describeClerkInviteError(s.reason),
        });
      });

      if (failures.length) {
        throw new AppException(
          'CLERK_INVITATION_PARTIAL_FAILURE',
          'Failed to send all invitations',
          HttpStatus.BAD_REQUEST,
          { failures } as unknown as Record<string, unknown>,
        );
      }

      const updatedUser =
        await this.userOnBoardingService.advanceSellerOnboarding(
          seller.owner!,
          { expectedStep: SellerSteps.INVITE_TEAM },
        );

      return {
        ...result,
        onbaordingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
        isProfileComplete: updatedUser.isProfileComplete,
      };
    } catch (error) {
      await Promise.allSettled(
        createdInvitationIds.map((id) =>
          this.clerkService.revokeInvitation(id),
        ),
      );
      await this.sellerTeamMemberRepository.delete(
        result.members.map((m) => m.id),
      );
      throw error;
    }
  }

  async updateTeamMemberRole(
    userId: string,
    dto: UpdateSellerTeamMemberRoleDto,
  ): Promise<{ id: string; email: string | null; role: SellerTeamRole }> {
    const seller = await this.userService.getVerifiedSeller(userId);

    const member = await this.sellerTeamMemberRepository.findOne({
      where: { id: dto.teamMemberId },
      relations: ['business'],
    });

    if (!member)
      throw new AppException(
        'TEAM_MEMBER_NOT_FOUND',
        'Team member not found',
        HttpStatus.NOT_FOUND,
      );

    if (member.business?.id !== seller.businessId)
      throw new AppException(
        'TEAM_MEMBER_ACCESS_DENIED',
        'Team member does not belong to your business',
        HttpStatus.FORBIDDEN,
      );

    if (dto.role === SellerTeamRole.ADMIN) {
      await this.sellerTeamMemberRepository.update(
        { businessId: seller.businessId! },
        { role: SellerTeamRole.STANDARD_OPERATOR },
      );
    }

    await this.sellerTeamMemberRepository.update(dto.teamMemberId, {
      role: dto.role,
    });

    return { id: member.id, email: member.email, role: dto.role };
  }
}
