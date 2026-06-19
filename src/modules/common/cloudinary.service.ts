import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cloudinary from '../../config/cloudinary.config';
import { Readable } from 'stream';
import { AppException } from '../.././exceptions/app.exception';
@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly defaultFolder: string;
  private readonly defaultResourceType: 'image' | 'video' | 'raw' | 'auto';

  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
    });
    this.defaultFolder =
      this.configService.get<string>('CLOUDINARY_UPLOAD_FOLDER') ?? 'uploads';
    this.defaultResourceType =
      this.configService.get<'image' | 'video' | 'raw' | 'auto'>(
        'CLOUDINARY_UPLOAD_RESOURCE_TYPE',
      ) ?? 'auto';
  }

  async uploadFile(
    file: Express.Multer.File,
    folder?: string,
    resourceType?: 'image' | 'video' | 'raw' | 'auto',
  ): Promise<{ url: string; publicId: string }> {
    if (!file)
      throw new AppException(
        'FILE_REQUIRED',
        'File is required',
        HttpStatus.BAD_REQUEST,
      );

    const uploadFolder = folder ?? this.defaultFolder;
    const type = resourceType ?? this.defaultResourceType;

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: uploadFolder, resource_type: type },
        (error, result) => {
          if (error) {
            this.logger.error('Cloudinary upload failed', error);
            return reject(error);
          }
          resolve({
            url: result?.secure_url ?? '',
            publicId: result?.public_id ?? '',
          });
        },
      );

      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  async deleteFile(publicId: string) {
    return cloudinary.uploader.destroy(publicId);
  }

  extractPublicId(url: string): string {
    // e.g. https://res.cloudinary.com/<cloud>/image/upload/v1234/folder/filename.png
    //                                                                 ^^^^^^^^^^^^^^^^ → folder/filename
    const parts = url.split('/');
    const uploadIndex = parts.indexOf('upload');
    // skip the version segment (v1234) then rejoin the rest without extension
    const withoutVersion = parts.slice(uploadIndex + 2).join('/');
    return withoutVersion.replace(/\.[^/.]+$/, '');
  }
}
