import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AppException } from '../../.././exceptions/app.exception';
import { Repository } from 'typeorm';
import { UserEntity } from '../../../entities/users/user.entity';
import { SellerEntity } from '../../../entities/seller/seller.entity';
import { SellerStorageTypesEntity } from '../../../entities/seller/seller-storage-types.entity';
import { SellerServicesEntity } from '../../../entities/seller/seller-services.entity';
import { BusinessEntity } from '../../../entities/business/business.entity';

import { CreateBusinessInfoDto } from '../dtos/businessinfo.dto';
import { UpdateSellerOperationsDto } from '../dtos/update-seller-operations.dto';
import { UpdateSellerStorageTypesDto } from '../dtos/update-seller-storage-types.dto';
import { UpdateSellerServicesDto } from '../dtos/update-seller-services.dto';

import { UserOnboardingService } from '../../common/user-onBoarding.service';

import { UserService } from '../../users/user.service';
import { TransactionService } from '../../common/transaction-manager.service';
import { SellerSteps } from '../../../constants/enums/onboarding-steps.enum';
import {
  SellerOperations,
  SellerBusiness,
  SellerServices,
  SellerStorage,
} from '../types/interfaces/seller.interface';
@Injectable()
export class SellerService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(SellerEntity)
    private readonly sellerRepository: Repository<SellerEntity>,
    private userOnBoardingService: UserOnboardingService,

    private readonly userService: UserService,
    private readonly tx: TransactionService,
  ) {}

  async upsertSellerBusiness(
    userId: string,
    dto: CreateBusinessInfoDto,
  ): Promise<SellerBusiness> {
    const seller = await this.userService.getUnvarifiedSeller(userId);

    if (seller.owner?.isProfileComplete) {
      throw new AppException(
        'PROFILE_ALREADY_COMPLETE',
        'Profile is already complete',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.tx.run(async (manager) => {
      const sellerRepo = manager.getRepository(SellerEntity);
      const businessRepo = manager.getRepository(BusinessEntity);

      const savedBusiness = await businessRepo.save(
        businessRepo.create({
          legalName: dto.legalName,
          type: dto.type,
          country: dto.country,
          registrationNumber: dto.registrationNumber,
          vatNumber: dto.vatNumber,
          websiteUrl: dto.registeredAddress ?? null,
          buyerId: null,
        }),
      );

      if (seller.businessId !== savedBusiness.id) {
        seller.businessId = savedBusiness.id;
        await sellerRepo.save(seller);
      }
      const updatedUser =
        await this.userOnBoardingService.advanceSellerOnboarding(seller.owner, {
          expectedStep: SellerSteps.BUSINESS_INFO,
        });

      return {
        businessId: savedBusiness.id,
        sellerId: seller.id,
        legalName: savedBusiness.legalName,
        type: savedBusiness.type,
        country: savedBusiness.country,
        registrationNumber: savedBusiness.registrationNumber,
        vatNumber: savedBusiness.vatNumber,
        registeredAddress: savedBusiness.websiteUrl,
        updatedAt: savedBusiness.updatedAt,
        onbaordingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
        isProfileComplete: updatedUser.isProfileComplete,
      };
    });
  }

  async updateSellerOperations(
    userId: string,
    dto: UpdateSellerOperationsDto,
  ): Promise<SellerOperations> {
    const seller = await this.userService.getUnvarifiedSeller(userId);

    if (seller.owner?.isProfileComplete) {
      throw new AppException(
        'PROFILE_ALREADY_COMPLETE',
        'Profile is already complete',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.tx.run(async (manager) => {
      const sellerRepo = manager.getRepository(SellerEntity);

      if (dto.operatorType !== undefined) {
        seller.operatorType = dto.operatorType;
      }
      if (dto.numberOfYearsInOperation !== undefined) {
        seller.numberOfYearsInOperation = dto.numberOfYearsInOperation;
      }
      if (dto.numberOfFacilities !== undefined) {
        seller.numberOfFacilities = dto.numberOfFacilities;
      }

      const saved = await sellerRepo.save(seller);
      const updatedUser =
        await this.userOnBoardingService.advanceSellerOnboarding(seller.owner, {
          expectedStep: SellerSteps.SELLER_INFO,
        });

      return {
        sellerId: saved.id,
        operatorType: saved.operatorType,
        numberOfYearsInOperation: saved.numberOfYearsInOperation,
        numberOfFacilities: saved.numberOfFacilities,
        updatedAt: saved.updatedAt,
        onbaordingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
        isProfileComplete: updatedUser.isProfileComplete,
      };
    });
  }

  // async updateSellerStorageTypes(
  //   userId: string,
  //   dto: UpdateSellerStorageTypesDto,
  // ): Promise<SellerStorage> {
  //   const seller = await this.userService.getUnvarifiedSeller(userId);
  //   const sellerId = seller.id;

  //   return this.tx.run(async (manager) => {
  //     const storageRepo = manager.getRepository(SellerStorageTypesEntity);
  //     const existing = await storageRepo.findOneBy({ sellerId });
  //     if (existing) {
  //       throw new AppException(
  //         'STORAGE_TYPE_ALREADY_EXISTS',
  //         'Seller storage type already exists',
  //         HttpStatus.CONFLICT,
  //       );
  //     }
  //     const created = await storageRepo.save(
  //       storageRepo.create({ sellerId, storageTypeOffered: dto.storageType }),
  //     );

  //     return {
  //       sellerId,
  //       storageType: created.storageTypeOffered,
  //       updatedAt: created.updatedAt ?? null,
  //     };
  //   });
  // }

  // async updateSellerServices(
  //   userId: string,
  //   dto: UpdateSellerServicesDto,
  // ): Promise<SellerServices> {
  //   const seller = await this.userService.getUnvarifiedSeller(userId);
  //   const sellerId = seller.id;

  //   return this.tx.run(async (manager) => {
  //     const servicesRepo = manager.getRepository(SellerServicesEntity);
  //     const existing = await servicesRepo.findOne({ where: { sellerId } });
  //     if (existing) {
  //       throw new AppException(
  //         'SERVICES_ALREADY_EXIST',
  //         'Seller services already exist',
  //         HttpStatus.CONFLICT,
  //       );
  //     }
  //     const created = await servicesRepo.save(
  //       dto.services.map((service) => ({
  //         sellerId,
  //         service,
  //       })),
  //     );

  //     return {
  //       sellerId,
  //       services: created.map((r) => r.service),
  //       updatedAt: created[0]?.updatedAt ?? null,
  //     };
  //   });
}
