import { Injectable, HttpStatus } from '@nestjs/common';
import { Repository } from 'typeorm';

import { UserEntity } from '../../entities/users/user.entity';
import { IqamaHolderEntity } from '../../entities/users/iqama-holder.entity';
import { VisaHolderEntity } from '../../entities/users/visa-holder.entity';

import { CitizenHolderEntity } from '../../entities/users/citzen-holder.entity';
import { FileService } from './files.service';
import { cloudinaryConfig } from '../../config/cloudinary.config';
import { AppException } from '../.././exceptions/app.exception';
type VerifyIdentityDto = {
  iqamaId?: string;
  passportNumber?: string;
  visaNumber?: string;
  citizenId?: string;
};

@Injectable()
export class VerificationUserService {
  constructor(private readonly fileService: FileService) {}

  async verifySaudiCitizen(
    citizenRepo: Repository<CitizenHolderEntity>,
    user: UserEntity,
    imageUrl: string,
    citizenId?: string,
  ) {
    const existing = await citizenRepo.findOneBy({ userId: user.id });
    if (existing)
      if (existing)
        throw new AppException(
          'VERIFICATION_ALREADY_EXISTS',
          'Verification already exists',
          HttpStatus.CONFLICT,
        );

    const resolvedCitizenId = citizenId?.trim();
    if (!resolvedCitizenId) {
      throw new AppException(
        'CITIZEN_ID_REQUIRED',
        'citizenId is required for SAUDI_CITIZEN',
        HttpStatus.BAD_REQUEST,
      );
    }

    const existingId = await citizenRepo.findOneBy({
      citizenId: resolvedCitizenId,
    });

    if (existingId) {
      throw new AppException(
        'CITIZEN_ID_ALREADY_EXISTS',
        'Citizen ID already exists',
        HttpStatus.CONFLICT,
      );
    }

    return citizenRepo.save({
      citizenId: resolvedCitizenId,
      userId: user.id,
      citizenCardImageUrl: imageUrl,
    });
  }

  async verifyIqamaHolder(
    iqamaRepo: Repository<IqamaHolderEntity>,
    user: UserEntity,
    dto: VerifyIdentityDto,
    imageUrl: string,
  ) {
    const iqamaId = dto.iqamaId?.trim();

    if (!iqamaId) {
      throw new AppException(
        'IQAMA_ID_REQUIRED',
        'iqamaId is required',
        HttpStatus.BAD_REQUEST,
      );
    }

    const existing = await iqamaRepo.findOne({
      where: [{ userId: user.id }, { iqamaId }],
    });

    if (existing) {
      if (existing.userId === user.id) {
        throw new AppException(
          'VERIFICATION_ALREADY_EXISTS',
          'Verification already exists',
          HttpStatus.CONFLICT,
        );
      }

      throw new AppException(
        'IQAMA_ID_ALREADY_EXISTS',
        'Iqama ID already exists',
        HttpStatus.CONFLICT,
      );
    }

    return iqamaRepo.save({
      iqamaId,
      userId: user.id,
      iqamaImageUrl: imageUrl,
    });
  }

  async verifyBusinessVisa(
    visaRepo: Repository<VisaHolderEntity>,
    user: UserEntity,
    dto: VerifyIdentityDto,
    imageUrl: string,
    visaImageFile: Express.Multer.File | null,
  ) {
    const passportNumber = dto.passportNumber?.trim();
    const visaNumber = dto.visaNumber?.trim();

    if (!passportNumber || !visaNumber) {
      throw new AppException(
        'PASSPORT_VISA_REQUIRED',
        'passportNumber and visaNumber are required',
        HttpStatus.BAD_REQUEST,
      );
    }

    const existing = await visaRepo.findOneBy({ userId: user.id });

    if (existing) {
      throw new AppException(
        'VISA_ALREADY_VERIFIED',
        'Visa already verified',
        HttpStatus.CONFLICT,
      );
    }

    const visaImageUrl = visaImageFile
      ? (
          await this.fileService.uploadFile(
            visaImageFile,
            cloudinaryConfig.verificationFolder,
          )
        ).url
      : null;

    return visaRepo.save({
      passportNumber,
      visaNumber: Number(visaNumber),
      userId: user.id,
      passportImageUrl: imageUrl,
      visaImageUrl,
    });
  }
}
