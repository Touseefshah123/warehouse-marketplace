import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../../../entities/users/user.entity';
import { SellerEntity } from '../../../entities/seller/seller.entity';

import { IqamaHolderEntity } from '../../../entities/users/iqama-holder.entity';
import { VisaHolderEntity } from '../../../entities/users/visa-holder.entity';
import { IndividualType } from '../../../constants/enums/individual-type.enum';
import { VerifySellerDto } from '../dtos/verify-seller.dto';

import { VerificationUserService } from '../../common/verifcation-users.service';
import { CitizenHolderEntity } from '../../../entities/users/citzen-holder.entity';
import { FileService } from '../../common/files.service';
import { UserOnboardingService } from '../../common/user-onBoarding.service';

import { UserService } from '../../users/user.service';
import { SellerSteps } from '../../../constants/enums/onboarding-steps.enum';
import { cloudinaryConfig } from '../../../config/cloudinary.config';
import { SellerVerification } from '../types/interfaces/seller.interface';
import { TransactionService } from '../../common/transaction-manager.service';
import { AppException } from '../../../exceptions/app.exception';
@Injectable()
export class SellerVerifyService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    private readonly verificationUserService: VerificationUserService,
    private readonly fileService: FileService,
    private userOnBoardingService: UserOnboardingService,

    private readonly userService: UserService,
    private readonly tx: TransactionService,
  ) {}

  async verifySeller(
    userId: string,
    dto: VerifySellerDto,
    files: {
      iqamaImage?: Express.Multer.File[];
      commercialRegistration?: Express.Multer.File[];
      insuranceCertification?: Express.Multer.File[];
      visaImage?: Express.Multer.File[];
    },
  ): Promise<SellerVerification> {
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
      const userRepo = manager.getRepository(UserEntity);

      if (!seller.owner) {
        throw new AppException(
          'SELLER_OWNER_NOT_FOUND',
          'Seller owner not found',
          HttpStatus.NOT_FOUND,
        );
      }

      const user = seller.owner;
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

      /* ---------------- FILE VALIDATION ---------------- */

      const iqamaImage = files.iqamaImage?.[0];

      if (!iqamaImage) {
        throw new AppException(
          'IDENTITY_DOCUMENT_REQUIRED',
          'Identity document image is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      const { url: imageUrl } = await this.fileService.uploadFile(
        iqamaImage,
        cloudinaryConfig.verificationFolder,
      );

      /* ---------------- VERIFY USER ---------------- */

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
        const visaImageFile = files.visaImage?.[0] ?? null;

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

      await this.fileService.attachSellerDocuments(seller, files);

      await sellerRepo.save(seller);

      const updatedUser =
        await this.userOnBoardingService.advanceSellerOnboarding(user, {
          complete: true,
          repo: userRepo,
          expectedStep: SellerSteps.VERIFY_IDENTITY,
        });

      return {
        sellerId: seller.id,

        commercialRegistrationImageUrl: seller.commercialRegistrationImageUrl,

        insuranceCertificationImageUrl: seller.insuranceCertificationImageUrl,

        isProfileComplete: updatedUser.isProfileComplete,
        onbaordingType: updatedUser.onboardingType,
        onboardingStep: updatedUser.onboardingStep,
      };
    });
  }
}
