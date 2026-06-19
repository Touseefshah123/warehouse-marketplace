import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { UserEntity } from '../../../entities/users/user.entity';
import { BuyerEntity } from '../../../entities/buyer/buyer.entity';

import { BusinessEntity } from '../../../entities/business/business.entity';
import { BusinessTeamMemberEntity } from '../../../entities/buyer/business-team-member.entity';
import { SellerEntity } from '../../../entities/seller/seller.entity';
import { InviteBusinessTeamMembersDto } from '../dtos/invite-business-team-members.dto';
import { UpdateBuyerTeamMemberRoleDto } from '../dtos/update-team-member-role.dto';
import { BuyerTypes } from '../../../constants/enums/buyer-types.enum';
import { BuyerTeamRole } from '../../../constants/enums/team-role.enum';

import { UserOnboardingService } from '../../common/user-onBoarding.service';

import { IInviteTeamMembersResponse } from '../types/interfaces/buyer.interface';
import { UserService } from '../../users/user.service';
import { TransactionService } from '../../common/transaction-manager.service';
import { BuyerBusinessSteps } from '../../../constants/enums/onboarding-steps.enum';
import { ClerkService } from '../../auth/services/clerk.service';
import { AppException } from '../../../exceptions/app.exception';
@Injectable()
export class BuyerTeamMemberService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(BuyerEntity)
    private readonly buyerRepository: Repository<BuyerEntity>,
    @InjectRepository(BusinessEntity)
    private readonly businessRepository: Repository<BusinessEntity>,
    @InjectRepository(SellerEntity)
    private readonly sellerRepository: Repository<SellerEntity>,
    @InjectRepository(BusinessTeamMemberEntity)
    private readonly teamRepo: Repository<BusinessTeamMemberEntity>,

    private readonly userOnBoardingService: UserOnboardingService,
    private readonly userService: UserService,
    private readonly tx: TransactionService,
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

  private async skipInvitation(buyer: BuyerEntity, businessId: string) {
    const updatedUser = await this.userOnBoardingService.advanceBuyerOnboarding(
      buyer.owner!,
      BuyerTypes.BUSINESS,
      { expectedStep: BuyerBusinessSteps.INVITE_TEAM },
    );

    return {
      buyerId: buyer.id,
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
    dto: InviteBusinessTeamMembersDto,
  ): Promise<IInviteTeamMembersResponse> {
    const buyer = await this.userService.getUnvarifiedBuyer(userId);

    if (buyer.owner?.isProfileComplete) {
      throw new AppException(
        'PROFILE_ALREADY_COMPLETE',
        'Profile is already complete',
        HttpStatus.BAD_REQUEST,
      );
    }

    const currentStep = buyer.owner?.onboardingStep ?? 1;
    if (currentStep < BuyerBusinessSteps.INVITE_TEAM) {
      throw new AppException(
        'STEP_NOT_COMPLETE',
        `Complete step ${currentStep} before proceeding to step ${BuyerBusinessSteps.INVITE_TEAM}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    const business = await this.businessRepository.findOneBy({
      buyerId: buyer.id,
    });
    if (!business)
      throw new AppException(
        'BUSINESS_NOT_FOUND',
        'Business not found',
        HttpStatus.NOT_FOUND,
      );

    if (dto.skipped) {
      return this.skipInvitation(buyer, business.id);
    }

    const emails = [
      ...new Set(
        dto.emails!.map((e) => e.trim().toLowerCase()).filter((e) => e.length),
      ),
    ];

    const [existingCount, alreadyInvited, invitedByOthers, existingUsers] =
      await Promise.all([
        this.teamRepo.countBy({ businessId: business.id }),
        this.teamRepo.find({
          where: { businessId: business.id, email: In(emails) },
          select: ['email'],
        }),
        this.teamRepo.find({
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
        'MEMBER_IN_ANOTHER_BUSINESS',
        `${invitedByOthers[0].email} is already a team member of another business`,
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

    const result = await this.tx.run(async (manager) => {
      const teamRepo = manager.getRepository(BusinessTeamMemberEntity);

      const saved = await teamRepo.save(
        emails.map((email) => ({
          businessId: business.id,
          userId: userMap.get(email)?.id ?? null,
          email,
        })),
      );

      const invited = saved.map((s) => ({
        id: s.id,
        userId: s.userId,
        email: s.email!,
      }));

      return {
        buyerId: buyer.id,
        businessId: business.id,
        invitedCount: invited.length,
        members: invited,
        onbaordingType: buyer.owner!.onboardingType,
        onboardingStep: buyer.owner!.onboardingStep,
        isProfileComplete: buyer.owner!.isProfileComplete,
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
              flxInviteType: 'buyer_team_member',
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
        await this.userOnBoardingService.advanceBuyerOnboarding(
          buyer.owner!,
          BuyerTypes.BUSINESS,
          { expectedStep: BuyerBusinessSteps.INVITE_TEAM },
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
      await this.teamRepo.delete(result.members.map((m) => m.id));
      throw error;
    }
  }

  async updateTeamMemberRole(
    userId: string,
    dto: UpdateBuyerTeamMemberRoleDto,
  ): Promise<{ id: string; email: string | null; role: BuyerTeamRole }> {
    const buyer = await this.userService.getVerifiedBuyer(userId);

    const business = await this.businessRepository.findOneBy({
      buyerId: buyer.id,
    });

    if (!business)
      throw new AppException(
        'BUSINESS_NOT_FOUND',
        'Business not found',
        HttpStatus.NOT_FOUND,
      );

    const member = await this.teamRepo.findOneBy({ id: dto.teamMemberId });

    if (!member)
      throw new AppException(
        'TEAM_MEMBER_NOT_FOUND',
        'Team member not found',
        HttpStatus.NOT_FOUND,
      );

    if (member.businessId !== business.id)
      throw new AppException(
        'TEAM_MEMBER_ACCESS_DENIED',
        'Team member does not belong to your business',
        HttpStatus.FORBIDDEN,
      );

    if (dto.role === BuyerTeamRole.ADMIN) {
      await this.teamRepo.update(
        { businessId: business.id },
        { role: BuyerTeamRole.STANDARD_USER },
      );
    }

    await this.teamRepo.update(dto.teamMemberId, { role: dto.role });

    return { id: member.id, email: member.email, role: dto.role };
  }
}
