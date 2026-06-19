import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IndividualType } from '../../../constants/enums/individual-type.enum';

export class VerifySellerFormDataDto {
  @ApiProperty({
    enum: IndividualType,
    example: IndividualType.SAUDI_CITIZEN,
    description: 'Required legal status used to determine verification flow.',
  })
  legalStatus: IndividualType;

  @ApiPropertyOptional({
    type: String,
    example: '1234567890',
    default: '1234567890',
    description: 'Required when user type is IQAMA_HOLDER.',
  })
  iqamaId?: string;

  @ApiPropertyOptional({
    type: String,
    example: 'P123456789',
    default: 'P123456789',
    description: 'Required when user type is BUSINESS_VISA.',
  })
  passportNumber?: string;

  @ApiPropertyOptional({
    type: String,
    example: '1234567890',
    default: '1234567890',
    description: 'Required when user type is SAUDI_CITIZEN.',
  })
  citizenId?: string;

  @ApiPropertyOptional({
    type: String,
    example: '112233445',
    default: '112233445',
    description: 'Required when user type is BUSINESS_VISA.',
  })
  visaNumber?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'Required identity document image.',
  })
  iqamaImage: any;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional commercial registration document.',
  })
  commercialRegistration?: any;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional insurance certification document.',
  })
  insuranceCertification?: any;

  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'Optional visa image for BUSINESS_VISA verification.',
  })
  visaImage?: any;
}
