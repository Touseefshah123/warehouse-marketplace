import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { cloudinaryConfig } from '../../../config/cloudinary.config';
import { UserEntity } from '../../../entities/users/user.entity';

import { IqamaHolderEntity } from '../../../entities/users/iqama-holder.entity';
import { VisaHolderEntity } from '../../../entities/users/visa-holder.entity';
import { BusinessEntity } from '../../../entities/business/business.entity';

import { VerifyUserDto } from '../dtos/verify-user.dto';

import { IndividualType } from '../../../constants/enums/individual-type.enum';
import { BuyerTypes } from '../../../constants/enums/buyer-types.enum';
import {
  BuyerIndividualSteps,
  BuyerBusinessSteps,
} from '../../../constants/enums/onboarding-steps.enum';

import { CitizenHolderEntity } from '../../../entities/users/citzen-holder.entity';
import { VerificationUserService } from '../../common/verifcation-users.service';
import { FileService } from '../../common/files.service';
import { UserOnboardingService } from '../../common/user-onBoarding.service';

import { VerifyUser } from '../types/interfaces/buyer.interface';
import { UserService } from '../../users/user.service';
import { TransactionService } from '../../common/transaction-manager.service';
import { AppException } from '../../../exceptions/app.exception';
@Injectable()
export class VerifyBuyerService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly verificationUserService: VerificationUserService,
    private readonly fileService: FileService,
    private readonly userOnBoardingService: UserOnboardingService,
    private readonly userService: UserService,
    private readonly tx: TransactionService,
  ) {}

  async verifyUser(
    userId: string,
    dto: VerifyUserDto,
    file: Express.Multer.File,
    tradeLicenceFile: Express.Multer.File | null,
    visaImageFile: Express.Multer.File | null = null,
  ): Promise<VerifyUser> {
    const buyer = await this.userService.getUnvarifiedBuyer(userId);

    if (!buyer.owner)
      throw new AppException(
        'USER_NOT_FOUND',
        'User not found',
        HttpStatus.NOT_FOUND,
      );
    if (buyer.owner.isVerified)
      throw new AppException(
        'USER_ALREADY_VERIFIED',
        'User verification already completed',
        HttpStatus.BAD_REQUEST,
      );
    const user = buyer.owner;
    const flow = buyer.type;

    return this.tx.run(async (manager) => {
      const businessRepo = manager.getRepository(BusinessEntity);
      const userRepo = manager.getRepository(UserEntity);
      const legalStatus = dto.legalStatus ?? user.type;

      if (!legalStatus) {
        throw new AppException(
          'LEGAL_STATUS_REQUIRED',
          'legalStatus is required for verification',
          HttpStatus.BAD_REQUEST,
        );
      }

      user.type = legalStatus;
      await userRepo.save(user);

      const [{ url: imageUrl }] = await Promise.all([
        this.fileService.uploadFile(file, cloudinaryConfig.verificationFolder),
        flow === BuyerTypes.BUSINESS
          ? this.fileService.attachTradeLicence(
              businessRepo,
              buyer.id,
              tradeLicenceFile,
            )
          : Promise.resolve(null),
      ]);

      if (legalStatus === IndividualType.SAUDI_CITIZEN) {
        const citizenRepo = manager.getRepository(CitizenHolderEntity);
        await this.verificationUserService.verifySaudiCitizen(
          citizenRepo,
          user,
          imageUrl,
          dto.citizenId,
        );
      } else if (legalStatus === IndividualType.BUSINESS_VISA) {
        const visaRepo = manager.getRepository(VisaHolderEntity);
        await this.verificationUserService.verifyBusinessVisa(
          visaRepo,
          user,
          dto,
          imageUrl,
          visaImageFile,
        );
      } else {
        const iqamaRepo = manager.getRepository(IqamaHolderEntity);
        await this.verificationUserService.verifyIqamaHolder(
          iqamaRepo,
          user,
          dto,
          imageUrl,
        );
      }

      const expectedStep =
        flow === BuyerTypes.INDIVIDUAL
          ? BuyerIndividualSteps.VERIFY_IDENTITY
          : BuyerBusinessSteps.VERIFY_IDENTITY;

      const updatedUser =
        await this.userOnBoardingService.advanceBuyerOnboarding(user, flow, {
          complete: true,
          repo: userRepo,
          expectedStep,
        });

      return {
        buyerId: buyer.id,
        isProfileComplete: updatedUser.isProfileComplete,
        onboardingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
      };
    });
  }
}
