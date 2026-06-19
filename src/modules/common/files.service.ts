import { Injectable, HttpStatus } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BusinessEntity } from '../../entities/business/business.entity';
import { SellerEntity } from '../../entities/seller/seller.entity';
import { CloudinaryService } from './cloudinary.service';
import { AppException } from '../.././exceptions/app.exception';
@Injectable()
export class FileService {
  constructor(private readonly cloudinaryService: CloudinaryService) {}

  /**
   * Generate public upload URL
   */
  async uploadFile(
    file: Express.Multer.File,
    folder?: string,
    resourceType?: 'image' | 'raw',
  ) {
    if (!file)
      throw new AppException(
        'FILE_REQUIRED',
        'File is required',
        HttpStatus.BAD_REQUEST,
      );

    const url = await this.cloudinaryService.uploadFile(
      file,
      folder,
      resourceType,
    );
    return url;
  }

  async deleteFile(url: string): Promise<void> {
    const publicId = this.cloudinaryService.extractPublicId(url);
    await this.cloudinaryService.deleteFile(publicId);
  }

  /**
   * Attach trade license for a business buyer
   */
  async attachTradeLicence(
    businessRepo: Repository<BusinessEntity>,
    buyerId: string,
    tradeLicenceFile: Express.Multer.File | null,
  ) {
    if (!tradeLicenceFile) return null;

    const business = await businessRepo.findOneBy({ buyerId });
    if (!business)
      throw new AppException(
        'BUSINESS_NOT_FOUND',
        'Business not found',
        HttpStatus.NOT_FOUND,
      );

    const uploadResult =
      await this.cloudinaryService.uploadFile(tradeLicenceFile);

    business.tradeLicenceImage = uploadResult.url;

    return businessRepo.save(business);
  }

  /**
   * Attach seller documents (commercial registration / insurance)
   */
  async attachSellerDocuments(
    seller: SellerEntity,
    files: {
      commercialRegistration?: Express.Multer.File[];
      insuranceCertification?: Express.Multer.File[];
    },
  ) {
    const commercial = files.commercialRegistration?.[0];
    const insurance = files.insuranceCertification?.[0];

    await Promise.all([
      commercial && commercial.buffer?.length
        ? this.cloudinaryService.uploadFile(commercial).then((r) => {
            seller.commercialRegistrationImageUrl = r.url;
          })
        : Promise.resolve(),
      insurance && insurance.buffer?.length
        ? this.cloudinaryService.uploadFile(insurance).then((r) => {
            seller.insuranceCertificationImageUrl = r.url;
          })
        : Promise.resolve(),
    ]);
  }
}
