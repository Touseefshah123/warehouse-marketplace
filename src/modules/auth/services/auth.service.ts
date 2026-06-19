import { Injectable, HttpStatus, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../../entities/users/user.entity';
import { BuyerEntity } from '../../../entities/buyer/buyer.entity';
import { BusinessEntity } from '../../../entities/business/business.entity';
import { SellerEntity } from '../../../entities/seller/seller.entity';
import { BusinessTeamMemberEntity } from '../../../entities/buyer/business-team-member.entity';
import { SignupDto } from '../dtos/signup.dto';
import { UserRole } from '../../../constants/enums/user-role.enum';
import {
  BuyerTypes,
  UserTypes,
} from '../../../constants/enums/buyer-types.enum';
import { ClerkService } from './clerk.service';
import { LoginDto, LoginResponseDto } from '../dtos/login.dto';
import {
  BaseSignup,
  ExistingUserResponse,
  TeamMemberSignupResponse,
} from '../types/interfaces/signUp.interface';
import { SellerTeamMemberEntity } from '../../../entities/seller/seller-team-member.entity';
import { AppException } from '../../../exceptions/app.exception';
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    private readonly clerkService: ClerkService,
  ) {}

  async signup(
    dto: SignupDto,
    userType: string,
  ): Promise<BaseSignup | ExistingUserResponse | TeamMemberSignupResponse> {
    if (userType === UserTypes.TEAM_MEMBER) {
      return this.signupAsTeamMember(dto);
    }

    const [businessTeamMember, sellerTeamMember] = await Promise.all([
      this.userRepository.manager
        .getRepository(BusinessTeamMemberEntity)
        .findOneBy({ email: dto.email }),
      this.userRepository.manager
        .getRepository(SellerTeamMemberEntity)
        .findOneBy({ email: dto.email }),
    ]);
    if (businessTeamMember?.userId || sellerTeamMember?.userId) {
      throw new AppException(
        'TEAM_MEMBER_EMAIL_EXISTS',
        'This email is already registered as a team member',
        HttpStatus.CONFLICT,
      );
    }
    const existingUser = await this.userRepository.findOne({
      where: { email: dto.email },
      relations: ['buyers', 'sellers'],
    });
    if (existingUser) {
      const response: ExistingUserResponse = {
        clerkUserId: existingUser.clerkUserId,
        userId: existingUser.id,
        role: existingUser.role,
        isProfileComplete: existingUser.isProfileComplete,
        onboardingType: existingUser.onboardingType ?? userType,
        onboardingStep: existingUser.onboardingStep ?? 1,
      };
      const buyer = existingUser.buyers?.[0];
      if (buyer) response.buyerId = buyer.id;
      const seller = existingUser.sellers?.[0];
      if (seller) response.sellerId = seller.id;

      try {
        await this.clerkService.verifyPassword(
          existingUser.clerkUserId,
          dto.password,
        );
      } catch {
        throw new AppException(
          'USER_ALREADY_EXISTS_WRONG_PASSWORD',
          'An account with this email already exists. Please log in with your original password.',
          HttpStatus.UNAUTHORIZED,
        );
      }

      response.token = await this.clerkService.createSession(
        existingUser.clerkUserId,
      );
      throw new AppException(
        'USER_ALREADY_EXISTS',
        'User with this email already exists',
        HttpStatus.CONFLICT,
        response as unknown as Record<string, unknown>,
      );
    }

    const clerkUser = await this.clerkService.createUser({
      email: dto.email,
      password: dto.password,
      publicMetadata: {
        role: userType === UserTypes.SELLER ? UserRole.SELLER : UserRole.BUYER,
        userType,
      },
    });
    const sessionJwt = await this.clerkService.createSession(clerkUser.id);

    try {
      return await this.userRepository.manager.transaction(async (manager) => {
        const savedUser = await manager.save(UserEntity, {
          fName: dto.fName,
          lName: dto.lName,
          email: dto.email,
          clerkUserId: clerkUser.id,
          role:
            userType === UserTypes.SELLER ? UserRole.SELLER : UserRole.BUYER,
          termsAccepted: dto.termsAccepted,
          type: dto.legalStatus ?? null,
          verifiedById: dto.verifiedById ?? null,
          isVerified: dto.isVerified ?? null,
          onboardingType: userType,
          onboardingStep: 1,
        });

        const baseResponse = {
          userId: savedUser.id,
          clerkUserId: savedUser.clerkUserId,
          fName: savedUser.fName,
          lName: savedUser.lName,
          email: savedUser.email,
          role: savedUser.role,

          legalStatus: savedUser.type,
          userType,
          isProfileComplete: savedUser.isProfileComplete,
          onboardingType: savedUser.onboardingType,
          onboardingStep: savedUser.onboardingStep,
          token: sessionJwt,
        };

        if (userType === BuyerTypes.INDIVIDUAL) {
          const savedBuyer = await manager.save(BuyerEntity, {
            ownerId: savedUser.id,
            type: BuyerTypes.INDIVIDUAL,
          });
          return { ...baseResponse, buyerId: savedBuyer.id };
        }

        if (userType === BuyerTypes.BUSINESS) {
          const savedBuyer = await manager.save(BuyerEntity, {
            ownerId: savedUser.id,
            type: BuyerTypes.BUSINESS,
          });
          const savedBusiness = await manager.save(BusinessEntity, {
            buyerId: savedBuyer.id,
          });
          return {
            ...baseResponse,
            buyerId: savedBuyer.id,
            businessId: savedBusiness.id,
          };
        }

        if (userType === UserTypes.SELLER) {
          const savedSeller = await manager.save(SellerEntity, {
            ownerId: savedUser.id,
          });
          return { ...baseResponse, sellerId: savedSeller.id };
        }

        return baseResponse;
      });
    } catch (error) {
      await this.clerkService.deleteUser(clerkUser.id).catch(() => {});
      throw error;
    }
  }

  private async signupAsTeamMember(
    dto: SignupDto,
  ): Promise<TeamMemberSignupResponse> {
    if (!dto.teamMemberId) {
      throw new AppException(
        'TEAM_MEMBER_ID_REQUIRED',
        'teamMemberId is required for team member signup',

        HttpStatus.BAD_REQUEST,
      );
    }

    if (!dto.inviteType) {
      throw new AppException(
        'INVITE_TYPE_REQUIRED',
        'inviteType is required for team member signup',
        HttpStatus.BAD_REQUEST,
      );
    }

    const isBuyerTeam = dto.inviteType === 'buyer_team_member';
    const teamMember = await this.userRepository.manager
      .getRepository(
        isBuyerTeam ? BusinessTeamMemberEntity : SellerTeamMemberEntity,
      )
      .findOneBy({ id: dto.teamMemberId });

    if (!teamMember)
      throw new AppException(
        'INVITATION_NOT_FOUND',
        'Invitation not found',
        HttpStatus.NOT_FOUND,
      );

    if (teamMember.email?.toLowerCase() !== dto.email.trim().toLowerCase()) {
      throw new AppException(
        'EMAIL_MISMATCH',
        'Email does not match the invitation',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (teamMember.userId) {
      throw new AppException(
        'INVITATION_ALREADY_ACCEPTED',
        'Invitation already accepted',
        HttpStatus.CONFLICT,
      );
    }

    const clerkUser = await this.clerkService.createUser({
      email: dto.email,
      password: dto.password,
      publicMetadata: {
        role: UserRole.TEAM,
        userType: UserTypes.TEAM_MEMBER,
        inviteType: dto.inviteType,
      },
    });
    const sessionJwt = await this.clerkService.createSession(clerkUser.id);

    try {
      return await this.userRepository.manager.transaction(async (manager) => {
        const savedUser = await manager.save(UserEntity, {
          fName: dto.fName,
          lName: dto.lName,
          email: dto.email,
          clerkUserId: clerkUser.id,
          role: UserRole.TEAM,
          termsAccepted: dto.termsAccepted,
          type: dto.legalStatus ?? null,
          onboardingType: UserTypes.TEAM_MEMBER,
          onboardingStep: 1,
        });

        await manager
          .getRepository(
            isBuyerTeam ? BusinessTeamMemberEntity : SellerTeamMemberEntity,
          )
          .update(teamMember.id, { userId: savedUser.id });

        return {
          userId: savedUser.id,
          clerkUserId: savedUser.clerkUserId,
          fName: savedUser.fName,
          lName: savedUser.lName,
          email: savedUser.email,
          role: savedUser.role,
          legalStatus: savedUser.type,
          userType: UserTypes.TEAM_MEMBER,
          isProfileComplete: savedUser.isProfileComplete,
          onboardingType: savedUser.onboardingType,
          onboardingStep: savedUser.onboardingStep,
          token: sessionJwt,
          teamMemberId: teamMember.id,
          businessId: teamMember.businessId,
        };
      });
    } catch (error) {
      await this.clerkService.deleteUser(clerkUser.id).catch(() => {});
      throw error;
    }
  }
  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.userRepository.findOneBy({ email: dto.email });
    if (!user) throw new UnauthorizedException('User not found');

    await this.clerkService.verifyPassword(user.clerkUserId, dto.password);
    const sessionJwt = await this.clerkService.createSession(user.clerkUserId);

    return {
      signInToken: sessionJwt,
      clerkUserId: user.clerkUserId,
      role: user.role,
    };
  }
}
