import { ApiProperty } from '@nestjs/swagger';

export class UploadListingImagesDto {
  @ApiProperty({
    type: 'array',
    items: { type: 'string', format: 'binary' },
  })
  images: any[];
}
