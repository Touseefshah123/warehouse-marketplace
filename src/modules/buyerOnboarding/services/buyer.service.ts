import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { UserEntity } from '../../../entities/users/user.entity';
import { BuyerEntity } from '../../../entities/buyer/buyer.entity';
import { BuyerStorageTypePreferencesEntity } from '../../../entities/buyer/buyer-storage-type-preferences.entity';

import { BusinessEntity } from '../../../entities/business/business.entity';

import { BuyerTypes } from '../../../constants/enums/buyer-types.enum';
import { UpdateBuyerPreferencesDto } from '../dtos/update-buyer-preferences.dto';
import { CreateBusinessInfoSDto } from '../dtos/businessinfo.dto';

import { UserOnboardingService } from '../../common/user-onBoarding.service';
import { TransactionService } from '../../common/transaction-manager.service';
import {
  BusinessResponse,
  BuyerPreferences,
} from '../types/interfaces/buyer.interface';
import { UserService } from '../../users/user.service';
import {
  BuyerBusinessSteps,
  BuyerIndividualSteps,
} from '../../../constants/enums/onboarding-steps.enum';
import { AppException } from '../../../exceptions/app.exception';
@Injectable()
export class BuyerService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(BuyerEntity)
    private readonly buyerRepository: Repository<BuyerEntity>,
    private readonly userOnBoardingService: UserOnboardingService,
    private readonly userService: UserService,
    private readonly tx: TransactionService,
  ) {}

  async updateBusinessInfo(
    userId: string,
    dto: CreateBusinessInfoSDto,
  ): Promise<BusinessResponse> {
    const buyer = await this.userService.getUnvarifiedBuyer(userId);
    const buyerId = buyer.id;

    return this.tx.run(async (manager) => {
      const businessRepo = manager.getRepository(BusinessEntity);

      if (!buyer.owner)
        throw new AppException(
          'USER_NOT_FOUND',
          'User not found',
          HttpStatus.NOT_FOUND,
        );

      if (buyer.owner.isProfileComplete) {
        throw new AppException(
          'PROFILE_ALREADY_COMPLETE',
          'Profile is already complete',
          HttpStatus.BAD_REQUEST,
        );
      }

      const business = await businessRepo.findOneBy({ buyerId });
      if (!business) {
        throw new AppException(
          'BUYER_NOT_FOUND',
          'Buyer does not exist',
          HttpStatus.NOT_FOUND,
        );
      }

      if (dto.legalName !== undefined) business.legalName = dto.legalName;
      if (dto.type !== undefined) business.type = dto.type;
      if (dto.country !== undefined) business.country = dto.country;
      if (dto.registrationNumber !== undefined)
        business.registrationNumber = dto.registrationNumber;
      if (dto.vatNumber !== undefined) business.vatNumber = dto.vatNumber;
      if (dto.websiteUrl !== undefined) business.websiteUrl = dto.websiteUrl;

      let saved: BusinessEntity;
      try {
        saved = await businessRepo.save(business);
      } catch (error) {
        const err = error as QueryFailedError & {
          driverError?: { code?: string; detail?: string };
        };
        if (
          err.driverError?.code === '23503' &&
          err.driverError?.detail?.includes('(buyerId)')
        ) {
          throw new AppException(
            'BUYER_NOT_FOUND',
            'Buyer not found',
            HttpStatus.NOT_FOUND,
          );
        }
        throw error;
      }

      const updatedUser =
        await this.userOnBoardingService.advanceBuyerOnboarding(
          buyer.owner,
          BuyerTypes.BUSINESS,
          { expectedStep: BuyerBusinessSteps.BUSINESS_INFO },
        );

      return {
        businessId: saved.id,
        buyerId: saved.buyerId ?? buyerId,
        legalName: saved.legalName,
        type: saved.type,
        country: saved.country,
        registrationNumber: saved.registrationNumber,
        vatNumber: saved.vatNumber,
        websiteUrl: saved.websiteUrl,
        updatedAt: saved.updatedAt,
        onbaordingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
        isProfileComplete: updatedUser.isProfileComplete,
      };
    });
  }

  async createBuyerPreferences(
    userId: string,
    dto: UpdateBuyerPreferencesDto,
  ): Promise<BuyerPreferences> {
    const buyer = await this.userService.getUnvarifiedBuyer(userId);

    if (!buyer.owner)
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );

    if (buyer.owner.isProfileComplete) {
      throw new AppException(
        'PROFILE_ALREADY_COMPLETE',
        'Profile is already complete',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.tx.run(async (manager) => {
      const buyerRepo = manager.getRepository(BuyerEntity);
      const prefsRepo = manager.getRepository(
        BuyerStorageTypePreferencesEntity,
      );

      if (!buyer.owner)
        throw new AppException(
          'USER_NOT_FOUND',
          'User not found',
          HttpStatus.NOT_FOUND,
        );

      if (dto.preferredSearchRange !== undefined)
        buyer.preferredSearchRange = dto.preferredSearchRange;
      if (dto.preferredCity !== undefined)
        buyer.preferredCity = dto.preferredCity;
      const savedBuyer = await buyerRepo.save(buyer);

      let savedPref = await prefsRepo.findOneBy({
        buyerId: buyer.id,
      });

      if (dto.preferredStorageType !== undefined) {
        if (savedPref) {
          savedPref.preferredType = dto.preferredStorageType;
          savedPref = await prefsRepo.save(savedPref);
        } else {
          savedPref = await prefsRepo.save(
            prefsRepo.create({
              buyerId: buyer.id,
              preferredType: dto.preferredStorageType,
            }),
          );
        }
      }

      const preferencesStep =
        buyer.type === BuyerTypes.INDIVIDUAL
          ? BuyerIndividualSteps.PREFERENCES
          : BuyerBusinessSteps.PREFERENCES;

      const updatedUser =
        await this.userOnBoardingService.advanceBuyerOnboarding(
          buyer.owner,
          buyer.type,
          { expectedStep: preferencesStep },
        );

      return {
        buyerId: savedBuyer.id,
        preferredSearchRange: savedBuyer.preferredSearchRange,
        preferredCity: savedBuyer.preferredCity,
        preferredStorageType: savedPref?.preferredType ?? null,
        onbaordingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
        isProfileComplete: updatedUser.isProfileComplete,
      };
    });
  }
}
