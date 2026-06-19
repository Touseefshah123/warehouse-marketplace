import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import { BadRequestException } from '@nestjs/common';

export const cloudinaryConfig = {
  defaultFolder: process.env.CLOUDINARY_UPLOAD_FOLDER ?? 'uploads',
  verificationFolder:
    process.env.CLOUDINARY_VERIFICATION_FOLDER ?? 'verification',
  defaultResourceType:
    (process.env.CLOUDINARY_UPLOAD_RESOURCE_TYPE as
      | 'image'
      | 'video'
      | 'raw'
      | 'auto') ?? 'auto',
  maxFileSize: parseInt(process.env.CLOUDINARY_MAX_FILE_SIZE ?? '10485760', 10),
  allowedMimeTypes: (
    process.env.CLOUDINARY_ALLOWED_MIME_TYPES ??
    'image/jpeg,image/png,image/webp,image/gif,image/svg+xml,application/pdf'
  ).split(','),
};

const fileFilter = (
  _req: any,
  file: Express.Multer.File,
  cb: (error: Error | null, acceptFile: boolean) => void,
): void => {
  if (cloudinaryConfig.allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new BadRequestException(`File type '${file.mimetype}' is not allowed`) as unknown as Error, false);
  }
};

/** Memory storage so file.buffer is available for Cloudinary streaming upload */
export const multerOptions = {
  storage: multer.memoryStorage(),
  limits: { fileSize: cloudinaryConfig.maxFileSize },
  fileFilter,
};

export default cloudinary;
