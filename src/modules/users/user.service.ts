import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { BuyerEntity } from '../../entities/buyer/buyer.entity';
import { SellerEntity } from '../../entities/seller/seller.entity';
import { UserEntity } from '../../entities/users/user.entity';
import { SellerTeamMemberEntity } from '../../entities/seller/seller-team-member.entity';
import { BusinessTeamMemberEntity } from '../../entities/buyer/business-team-member.entity';
import { BusinessEntity } from '../../entities/business/business.entity';
import { RoleCheckResponseDto } from './dtos/roleCheckResponse.dto';
import {
  BuyerResponse,
  SellerResponse,
  IUserStatusResponse,
  PaginationQuery,
  PaginatedUsersResponse,
  IAdminUser,
  verifyUsers,
  IReviewerInfo,
  IUserListingSocketInfo,
  IUserListingSocketInfoRaw,
} from './interfaces/users.interface';
import { PaginationService } from '../common/pagination.service';
import { AppException } from '../.././exceptions/app.exception';
import { UserMapper } from './mapper/user.mapper';
import { UserRole } from '../../constants/enums/user-role.enum';
import { UserVerifyDto } from './dtos/users-verify.dto';
import { PreferredStorageType } from '../../constants/enums/preferred-storage.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(BuyerEntity)
    private readonly buyerRepo: Repository<BuyerEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(SellerEntity)
    private readonly sellerRepo: Repository<SellerEntity>,
    @InjectRepository(SellerTeamMemberEntity)
    private readonly sellerTeamMemberRepo: Repository<SellerTeamMemberEntity>,
    @InjectRepository(BusinessTeamMemberEntity)
    private readonly businessTeamMemberRepo: Repository<BusinessTeamMemberEntity>,
    @InjectRepository(BusinessEntity)
    private readonly businessRepo: Repository<BusinessEntity>,
    private readonly pagiantionService: PaginationService,
  ) {}

  private async verifyAdmin(userId: string): Promise<IAdminUser> {
    if (!userId)
      throw new AppException(
        'AUTHENTICATION_REQUIRED',
        'Authentication required',
        HttpStatus.UNAUTHORIZED,
      );

    const user = await this.userRepository.findOne({
      where: { clerkUserId: userId },
    });

    if (!user)
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );

    if (user.role !== UserRole.ADMIN)
      throw new AppException(
        'FORBIDDEN',
        'You do not have permission to access this resource',
        HttpStatus.FORBIDDEN,
      );

    if (!user.isVerified)
      throw new AppException(
        'ACCOUNT_NOT_VERIFIED',
        'Your account must be verified',
        HttpStatus.FORBIDDEN,
      );

    return {
      clerkUserId: user.clerkUserId,
      role: user.role,
      isVerified: Boolean(user.isVerified),
    };
  }

  private async getSeller(
    userId: string,
    requireVerified: boolean,
  ): Promise<SellerResponse> {
    if (!userId)
      throw new AppException(
        'AUTHENTICATION_REQUIRED',
        'Authentication required',
        HttpStatus.UNAUTHORIZED,
      );

    const seller = await this.sellerRepo.findOne({
      where: { owner: { clerkUserId: userId } },
      relations: ['owner'],
    });

    if (!seller)
      throw new AppException(
        'SELLER_NOT_FOUND',
        'Seller profile not found',
        HttpStatus.NOT_FOUND,
      );

    if (!seller.owner)
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );

    if (requireVerified && !seller.owner.isVerified) {
      throw new AppException(
        'ACCOUNT_NOT_VERIFIED',
        'Your account must be verified',
        HttpStatus.FORBIDDEN,
      );
    }

    return seller;
  }

  private async getBuyer(
    userId: string,
    requireVerified: boolean,
  ): Promise<BuyerResponse> {
    if (!userId)
      throw new AppException(
        'AUTHENTICATION_REQUIRED',
        'Authentication required',
        HttpStatus.UNAUTHORIZED,
      );

    const buyer = await this.buyerRepo.findOne({
      where: { owner: { clerkUserId: userId } },
      relations: ['owner'],
    });

    if (!buyer)
      throw new AppException(
        'BUYER_NOT_FOUND',
        'Buyer profile not found',
        HttpStatus.NOT_FOUND,
      );

    if (!buyer.owner)
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );

    if (requireVerified && !buyer.owner.isVerified) {
      throw new AppException(
        'ACCOUNT_NOT_VERIFIED',
        'Your account must be verified',
        HttpStatus.FORBIDDEN,
      );
    }

    return buyer;
  }
  async getUserRoleByClerkUserId(
    clerkUserId: string,
  ): Promise<RoleCheckResponseDto> {
    if (!clerkUserId)
      throw new AppException(
        'AUTHENTICATION_REQUIRED',
        'Authentication required',
        HttpStatus.UNAUTHORIZED,
      );

    const user = await this.userRepository.findOneBy({ clerkUserId });
    if (!user)
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );

    return { role: user.role };
  }
  getVerifiedSeller(userId: string) {
    return this.getSeller(userId, true);
  }
  getVerifiedAdmin(userId: string) {
    return this.verifyAdmin(userId);
  }
  getUnvarifiedSeller(userId: string) {
    return this.getSeller(userId, false);
  }
  getVerifiedBuyer(userId: string) {
    return this.getBuyer(userId, true);
  }
  getUnvarifiedBuyer(userId: string) {
    return this.getBuyer(userId, false);
  }

  async getSellerContext(userId: string): Promise<SellerResponse> {
    if (!userId)
      throw new AppException(
        'AUTHENTICATION_REQUIRED',
        'Authentication required',
        HttpStatus.UNAUTHORIZED,
      );

    const ownerSeller = await this.sellerRepo.findOne({
      where: { owner: { clerkUserId: userId } },
      relations: ['owner'],
    });

    if (ownerSeller) {
      if (!ownerSeller.owner.isVerified)
        throw new AppException(
          'ACCOUNT_NOT_VERIFIED',
          'Your account must be verified',
          HttpStatus.FORBIDDEN,
        );
      return ownerSeller;
    }

    const teamMember = await this.sellerTeamMemberRepo.findOne({
      where: { user: { clerkUserId: userId } },
      relations: ['user'],
    });

    if (!teamMember)
      throw new AppException(
        'SELLER_NOT_FOUND',
        'Seller profile not found',
        HttpStatus.NOT_FOUND,
      );
    if (!teamMember.user)
      throw new AppException(
        'INVITE_NOT_ACCEPTED',
        'You must accept the team invite first',
        HttpStatus.FORBIDDEN,
      );

    const seller = await this.sellerRepo.findOne({
      where: { businessId: teamMember.businessId },
      relations: ['owner'],
    });

    if (!seller)
      throw new AppException(
        'SELLER_NOT_FOUND',
        'Seller profile not found',
        HttpStatus.NOT_FOUND,
      );

    if (!seller.owner?.isVerified)
      throw new AppException(
        'BUSINESS_NOT_VERIFIED',
        'Business owner must be verified before team access is allowed',
        HttpStatus.FORBIDDEN,
      );

    return seller;
  }

  async getBuyerContext(userId: string): Promise<BuyerResponse> {
    if (!userId)
      throw new AppException(
        'AUTHENTICATION_REQUIRED',
        'Authentication required',
        HttpStatus.UNAUTHORIZED,
      );

    const ownerBuyer = await this.buyerRepo.findOne({
      where: { owner: { clerkUserId: userId } },
      relations: ['owner'],
    });

    if (ownerBuyer) {
      if (!ownerBuyer.owner.isVerified)
        throw new AppException(
          'ACCOUNT_NOT_VERIFIED',
          'Your account must be verified',
          HttpStatus.FORBIDDEN,
        );
      return ownerBuyer;
    }

    const teamMember = await this.businessTeamMemberRepo.findOne({
      where: { user: { clerkUserId: userId } },
      relations: ['user'],
    });

    if (!teamMember)
      throw new AppException(
        'BUYER_NOT_FOUND',
        'Buyer profile not found',
        HttpStatus.NOT_FOUND,
      );

    if (!teamMember.user)
      throw new AppException(
        'INVITE_NOT_ACCEPTED',
        'You must accept the team invite first',
        HttpStatus.FORBIDDEN,
      );

    const business = await this.businessRepo.findOneBy({
      id: teamMember.businessId,
    });

    if (!business)
      throw new AppException(
        'BUYER_NOT_FOUND',
        'Buyer profile not found',
        HttpStatus.NOT_FOUND,
      );

    const buyer = await this.buyerRepo.findOne({
      where: { id: business.buyerId! },
      relations: ['owner'],
    });

    if (!buyer)
      throw new AppException(
        'BUYER_NOT_FOUND',
        'Buyer profile not found',
        HttpStatus.NOT_FOUND,
      );
    if (!buyer.owner?.isVerified) {
      throw new AppException(
        'BUSINESS_NOT_VERIFIED',
        'Business owner must be verified before team access is allowed',
        HttpStatus.FORBIDDEN,
      );
    }
    return buyer;
  }
  async getUserStatus(clerkUserId: string): Promise<IUserStatusResponse> {
    const user = await this.userRepository.findOne({
      where: { clerkUserId },
    });
    if (!user)
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );

    return {
      fName: user.fName,
      lName: user.lName,
      email: user.email,
      role: user.role,
      clerkUserId: user.clerkUserId,
      type: user.type ?? null,
      isVerified: user.isVerified ?? null,
      isProfileComplete: user.isProfileComplete,
      onboardingStep: user.onboardingStep,
      onboardingType: user.onboardingType ?? null,
    };
  }
  async getAllUsersPaginated(
    paginationQuery: PaginationQuery,
    userId: string,
  ): Promise<PaginatedUsersResponse> {
    await this.verifyAdmin(userId);
    const { page, limit, skip } =
      this.pagiantionService.getPagination(paginationQuery);

    const [users, total] = await this.userRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: skip,
      take: limit,
    });

    // map entities → DTOs
    const data = users.map((user) => UserMapper.mapUserToResponse(user));

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  async getReviewerInfo(buyerId: string): Promise<IReviewerInfo> {
    const buyer = await this.buyerRepo.findOne({
      where: { id: buyerId },
      relations: ['owner'],
    });
    return {
      fName: buyer?.owner?.fName ?? '',
      lName: buyer?.owner?.lName ?? '',
      email: buyer?.owner?.email ?? '',
    };
  }

  async verifyUsers(
    clerkUserId: string,
    dto: UserVerifyDto,
  ): Promise<verifyUsers> {
    await this.verifyAdmin(clerkUserId);

    const toUpdatedUser = await this.userRepository.findOneBy({
      clerkUserId: dto.clerkUserId,
    });

    if (!toUpdatedUser) {
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );
    }

    if (toUpdatedUser.isVerified && toUpdatedUser.isProfileComplete) {
      throw new AppException(
        'USER_ALREADY_VERIFIED',
        'User is already verified and profile is complete',
        HttpStatus.CONFLICT,
      );
    }

    await this.userRepository.update(
      { clerkUserId: dto.clerkUserId },
      { isVerified: true },
    );

    return {
      id: toUpdatedUser.id,
      clerkUserId: toUpdatedUser.clerkUserId,
      isVerified: true,
    };
  }
  async getUserByListingId(
    listingId: string,
  ): Promise<IUserListingSocketInfo> {
    const raw = await this.userRepository
      .createQueryBuilder('user')
      .innerJoin('user.sellers', 'seller')
      .innerJoin('seller.listings', 'listing')
      .select([
        'user.clerkUserId AS "clerkUserId"',
        'listing.location AS "location"',
        'listing.storageType AS "storageType"',
      ])
      .where('listing.id = :listingId', { listingId })
      .getRawOne<IUserListingSocketInfoRaw>();

    if (!raw) {
      throw new AppException(
        'SELLER_NOT_FOUND',
        'No seller found for this listing',
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      clerkUserId: raw.clerkUserId,
      location: raw.location,
      storageType: raw.storageType as PreferredStorageType,
    };
  }
}
