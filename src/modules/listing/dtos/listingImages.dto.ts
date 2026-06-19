import {
  IsString,
  IsUUID,
  IsEnum,
  IsBoolean,
  IsInt,
  IsDateString,
  IsOptional,
  ValidateNested,
  IsArray,
} from 'class-validator';

import { Type } from 'class-transformer';

import { PreferredStorageType } from '../../../constants/enums/preferred-storage.enum';
import { PalletTypes } from '../../../constants/enums/pallet-types.enum';
import { PalletUnits } from '../../../constants/enums/pallet-units.enum';

class ListingImageDto {
  @IsString()
  imageUrl: string;
}

export class CreateListingWithImagesDto {
  // ===== Listing Fields =====
  @IsUUID()
  sellerId: string;

  @IsString()
  location: string;

  @IsString()
  description: string;

  @IsString()
  aboutFacility: string;

  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @IsEnum(PreferredStorageType)
  storageType: PreferredStorageType;

  @IsEnum(PalletUnits)
  palletUnit: PalletUnits;

  @IsEnum(PalletTypes)
  palletType: PalletTypes;

  @IsInt()
  maxPalletHeight: number;

  @IsBoolean()
  allowedGeneralGoods: boolean;

  @IsBoolean()
  allowedHazardousMaterial: boolean;

  @IsInt()
  totalPaletteCapacity: number;

  @IsInt()
  availablePaletteCapacity: number;

  @IsInt()
  minimumBookingQuantity: number;

  @IsInt()
  minimumDurationInNumberOfDays: number;

  @IsDateString()
  availabilityStartDate: Date;

  @IsDateString()
  availabilityEndDate: Date;

  @IsInt()
  pricePerPalletePerMonth: number;

  @IsInt()
  basePrice: number;

  @IsOptional()
  @IsInt()
  volumeDiscounts?: number;

  @IsInt()
  minimumVolume: number;

  @IsInt()
  longTermDiscounts: number;

  @IsInt()
  minimumDuration: number;

  @IsOptional()
  @IsInt()
  inboundHandlingFee?: number;

  @IsOptional()
  @IsInt()
  outboundHandlingFee?: number;

  @IsString()
  transportType: string;

  @IsString()
  transportCoverageArea: string;

  @IsInt()
  transportPricing: number;

  @IsInt()
  transportFee: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ListingImageDto)
  images?: ListingImageDto[];
}
