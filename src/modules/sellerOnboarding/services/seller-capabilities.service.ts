import { Injectable, HttpStatus } from '@nestjs/common';
import { AppException } from '../../../exceptions/app.exception';

import { SellerStorageTypesEntity } from '../../../entities/seller/seller-storage-types.entity';
import { SellerServicesEntity } from '../../../entities/seller/seller-services.entity';
import { UpdateSellerOperationCapabilitiesDto } from '../dtos/update-seller-operation-capabilities.dto';

import { UserOnboardingService } from '../../common/user-onBoarding.service';

import { SellerCapabilities } from '../types/interfaces/seller.interface';
import { UserService } from '../../users/user.service';
import { TransactionService } from '../../common/transaction-manager.service';
import { SellerSteps } from '../../../constants/enums/onboarding-steps.enum';
@Injectable()
export class SellerCapabiltiesService {
  constructor(
    private userOnBoardingService: UserOnboardingService,

    private readonly userService: UserService,
    private readonly tx: TransactionService,
  ) {}

  async updateSellerOperationCapabilities(
    userId: string,
    dto: UpdateSellerOperationCapabilitiesDto,
  ): Promise<SellerCapabilities> {
    const seller = await this.userService.getUnvarifiedSeller(userId);

    if (seller.owner?.isProfileComplete) {
      throw new AppException(
        'PROFILE_ALREADY_COMPLETE',
        'Profile is already complete',
        HttpStatus.BAD_REQUEST,
      );
    }

    const sellerId = seller.id;

    return this.tx.run(async (manager) => {
      const storageRepo = manager.getRepository(SellerStorageTypesEntity);
      const servicesRepo = manager.getRepository(SellerServicesEntity);

      let savedStorageTypes: string[] = [];
      if (dto.storageTypes?.length) {
        const existingStorage = await storageRepo.findBy({ sellerId });
        const existingSet = new Set(
          existingStorage.map((s) => s.storageTypeOffered),
        );

        const data = dto.storageTypes
          .filter((t) => !existingSet.has(t))
          .map((t) => storageRepo.create({ sellerId, storageTypeOffered: t }));

        if (data.length) {
          await storageRepo.save(data);
        }

        savedStorageTypes = dto.storageTypes;
      }
      let savedServices: string[] = [];
      if (dto.services?.length) {
        const existingServices = await servicesRepo.findBy({ sellerId });
        const existingSet = new Set(existingServices.map((s) => s.service));

        const toInsert = dto.services
          .filter((s) => !existingSet.has(s))
          .map((s) => servicesRepo.create({ sellerId, service: s }));

        if (toInsert.length) {
          await servicesRepo.save(toInsert);
        }

        savedServices = dto.services;
      }
      const updatedUser =
        await this.userOnBoardingService.advanceSellerOnboarding(seller.owner, {
          expectedStep: SellerSteps.STORAGE_CAPABILITIES,
        });
      return {
        sellerId,
        operatorType: seller.operatorType,
        numberOfYearsInOperation: seller.numberOfYearsInOperation,
        numberOfFacilities: seller.numberOfFacilities,
        storageTypes: savedStorageTypes,
        services: savedServices,
        onbaordingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
        isProfileComplete: updatedUser.isProfileComplete,
      };
    });
  }
}
