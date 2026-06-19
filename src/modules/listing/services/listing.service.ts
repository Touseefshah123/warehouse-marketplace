import {
  Injectable,
  HttpStatus,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ListingEntity } from '../../../entities/seller/listing.entity';
import { ListingImageEntity } from '../../../entities/seller/listing-image.entity';
import { FileService } from '../../common/files.service';
import { AppException } from '../../../exceptions/app.exception';
import { CreateDraftDto } from '../dtos/createList.dto';
import { StorageDetailsDto } from '../dtos/update-storage-details.dto';
import { CapacityDto } from '../dtos/update-capacity.dto';
import { PricingDto } from '../dtos/update-pricing.dto';
import { CreateOperationPricingDto } from '../dtos/createOperation.dto';
import { PaginationDto } from '../dtos/listingPagination.dto';
import { AvailableListingsDto } from '../dtos/availableList.dto';
import { AvailableListingsByIdDto } from '../dtos/availableListById.dto';
import { TransactionService } from '../../common/transaction-manager.service';
import {
  IPaginatedListingResponse,
  IUploadListingImagesResponse,
  AvailableListing,
  AvailableListingsResponse,
  ICreateListingResponse,
  IStorageDetailsResponse,
  ICapacityResponse,
  IPricingResponse,
  IOperationsResponse,
  IPublishListingResponse,
  IListingImage,
} from '../types/interfaces/listing.interfaces';
import { ListMapper } from '../mapping/list.mapper';
import { ListingHelperService } from './listing-helper.service';
import {
  WarehouseDetailsOptions,
  WarehouseMapper,
} from '../mapping/warehouse.mapper';
import { WarehouseListResponseDto } from '../dtos/listingDetailsDto/list-response.dto';
import { UserService } from '../../users/user.service';
import { PaginationService } from '../../common/pagination.service';
import { FlxChargesService } from '../../payment/services/flx-charges.service';
import { WatchListService } from './watch-list.service';
import { GeocodingService } from '../../common/geocoding.service';
import { mapWithConcurrency } from '../../../shared/utils/concurrency';

const CLOUDINARY_UPLOAD_CONCURRENCY = 3;

@Injectable()
export class ListingService {
  private readonly logger = new Logger(ListingService.name);

  constructor(
    @InjectRepository(ListingEntity)
    private readonly listingRepo: Repository<ListingEntity>,

    @InjectRepository(ListingImageEntity)
    private readonly imageRepository: Repository<ListingImageEntity>,

    private readonly helper: ListingHelperService,
    private readonly fileService: FileService,
    private readonly userService: UserService,
    private readonly paginationService: PaginationService,
    private readonly tx: TransactionService,
    private readonly flxChargesService: FlxChargesService,
    private readonly watchListService: WatchListService,
    private readonly geocodingService: GeocodingService,
  ) {}
  private async geocodeListingAddress(
    dto: CreateDraftDto,
  ): Promise<Pick<ListingEntity, 'latitude' | 'longitude'>> {
    const result = await this.geocodingService.geocodeAddress({
      street: dto.streetAddress,
      city: dto.city,
      postCode: dto.postcode.toString(),
      country: dto.country,
    });

    if (!result.success || !result.data) {
      throw new AppException(
        'ADDRESS_GEOCODING_FAILED',
        result.error ?? 'Unable to calculate coordinates for this address',
        HttpStatus.BAD_REQUEST,
      );
    }

    return {
      latitude: result.data.latitude,
      longitude: result.data.longitude,
    };
  }
  async createList(
    dto: CreateDraftDto,
    userId: string,
  ): Promise<ICreateListingResponse> {
    const seller = await this.userService.getSellerContext(userId);

    if (!seller.owner?.isProfileComplete) {
      throw new AppException(
        'PROFILE_NOT_COMPLETE',
        'Complete your profile before creating a listing',
        HttpStatus.BAD_REQUEST,
      );
    }

    const coordinates = await this.geocodeListingAddress(dto);
    const location = this.geocodingService.buildAddressString({
      street: dto.streetAddress,
      city: dto.city,
      postCode: dto.postcode.toString(),
      country: dto.country,
    });
    const listing = this.listingRepo.create({
      ...dto,
      postcode: dto.postcode.toString(),
      ...coordinates,
      location,
      sellerId: seller.id,
    }) as ListingEntity;
    const saved = await this.listingRepo.save(listing);
    return {
      id: saved.id,
      sellerId: saved.sellerId,
      //   location: saved.location,
      name: saved.name,
      streetAddress: saved.streetAddress,
      city: saved.city,
      postcode: saved.postcode,
      country: saved.country,
      latitude: saved.latitude,
      longitude: saved.longitude,
      description: saved.description,
      aboutFacility: saved.aboutFacility!,
      isPublished: saved.isPublished,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async updateDraftCreateList(
    listingId: string,
    dto: CreateDraftDto,
    userId: string,
  ): Promise<ICreateListingResponse> {
    const listing = await this.helper.getEditableListing(listingId, userId);
    const coordinates = await this.geocodeListingAddress(dto);
    const location = this.geocodingService.buildAddressString({
      street: dto.streetAddress,
      city: dto.city,
      postCode: dto.postcode.toString(),
      country: dto.country,
    });
    Object.assign(
      listing,
      { ...dto, postcode: dto.postcode.toString() },
      coordinates,
      {
        location,
      },
    );
    const saved = await this.listingRepo.save(listing);
    return {
      id: saved.id,
      sellerId: saved.sellerId,
      //   location: saved.location,
      name: saved.name,
      streetAddress: saved.streetAddress,
      city: saved.city,
      postcode: saved.postcode,
      country: saved.country,
      latitude: saved.latitude,
      longitude: saved.longitude,
      description: saved.description,
      aboutFacility: saved.aboutFacility!,
      isPublished: saved.isPublished,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }

  async addStorageDetails(
    listingId: string,
    dto: StorageDetailsDto,
    userId: string,
  ): Promise<IStorageDetailsResponse> {
    const listing = await this.helper.getEditableListing(listingId, userId);
    Object.assign(listing, dto);
    this.logger.debug(`Storage details updated for listing ${listing.id}`);
    const saved = await this.listingRepo.save(listing);

    return {
      id: saved.id,
      storageType: saved.storageType!,
      palletUnit: saved.palletUnit!,
      palletType: saved.palletType!,
      maxPalletHeight: saved.maxPalletHeight!,
      minimumTemperature: saved.minimumTemperature,
      maximumTemperature: saved.maximumTemperature,
      allowedGeneralGoods: saved.allowedGeneralGoods!,
      allowedHazardousMaterial: saved.allowedHazardousMaterial!,
      updatedAt: saved.updatedAt,
    };
  }

  async addCapacity(
    listingId: string,
    dto: CapacityDto,
    userId: string,
  ): Promise<ICapacityResponse> {
    await this.helper.getEditableListing(listingId, userId);

    const saved = await this.tx.run(async (manager) => {
      const listing = await manager.findOne(ListingEntity, {
        where: { id: listingId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!listing)
        throw new AppException(
          'LISTING_NOT_FOUND',
          'Listing not found',
          HttpStatus.NOT_FOUND,
        );

      if (listing.isPublished) {
        throw new AppException(
          'LISTING_ALREADY_PUBLISHED',
          'Cannot update capacity of a published listing',
          HttpStatus.BAD_REQUEST,
        );
      }
      Object.assign(listing, dto);
      return manager.save(listing);
    });

    return {
      id: saved.id,
      totalPaletteCapacity: saved.totalPaletteCapacity!,
      availablePaletteCapacity: saved.availablePaletteCapacity!,
      minimumBookingQuantity: saved.minimumBookingQuantity!,
      minimumDurationInNumberOfDays: saved.minimumDurationInNumberOfDays!,
      availabilityStartDate: saved.availabilityStartDate!,
      availabilityEndDate: saved.availabilityEndDate!,
      availabilityReview: saved.availabilityReview ?? null,
      updatedAt: saved.updatedAt,
    };
  }

  async addPricing(
    listingId: string,
    dto: PricingDto,
    userId: string,
  ): Promise<IPricingResponse> {
    const listing = await this.helper.getEditableListing(listingId, userId);
    const saved = await this.tx.run(async (manager) => {
      Object.assign(listing, dto);
      listing.basePrice =
        (listing.availablePaletteCapacity ?? 0) * dto.pricePerPalletePerMonth;
      return manager.save(listing);
    });
    return {
      id: saved.id,
      basePrice: saved.basePrice!,
      pricePerPalletePerMonth: saved.pricePerPalletePerMonth!,
      volumeDiscountsPercentage: saved.volumeDiscountsPercentage,
      minimumVolume: saved.minimumVolume!,
      maximumDurationDiscount: saved.maximumDurationDiscount,
      longTermDiscountsPercentage: saved.longTermDiscountsPercentage,
      minimumDuration: saved.minimumDuration!,

      updatedAt: saved.updatedAt,
    };
  }

  async addOperations(
    listingId: string,
    dto: CreateOperationPricingDto,
    userId: string,
  ): Promise<IOperationsResponse> {
    const listing = await this.helper.getEditableListing(listingId, userId);
    const saved = await this.tx.run(async (manager) => {
      Object.assign(listing, dto);
      return manager.save(listing);
    });
    return {
      id: saved.id,
      inboundHandlingFee: saved.inboundHandlingFee,
      outboundHandlingFee: saved.outboundHandlingFee,
      transportType: saved.transportType,
      transportCoverageArea: saved.transportCoverageArea,
      transportPricing: saved.transportPricing,
      transportFee: saved.transportFee,
      updatedAt: saved.updatedAt,
    };
  }

  async uploadImages(
    listingId: string,
    files: Express.Multer.File[],
    userId: string,
  ): Promise<IUploadListingImagesResponse> {
    if (!files?.length) {
      return { listingId, uploadedCount: 0, images: [] };
    }

    await this.helper.getEditableListing(listingId, userId);
    const uploadResults = await mapWithConcurrency(
      files,
      CLOUDINARY_UPLOAD_CONCURRENCY,
      (file) => this.fileService.uploadFile(file),
    );

    return this.tx.run(async (manager) => {
      const images = uploadResults.map(({ url }) =>
        manager.create(ListingImageEntity, { listingId, imageUrl: url }),
      );
      const savedImages = await manager.save(images);
      return ListMapper.toUploadImagesResponse(listingId, savedImages);
    });
  }

  async deleteImage(
    listingId: string,
    imageId: string,
    userId: string,
  ): Promise<IListingImage[]> {
    await this.helper.getEditableListing(listingId, userId);

    const image = await this.imageRepository.findOne({
      where: { id: imageId, listingId },
    });

    if (!image) {
      throw new AppException(
        'IMAGE_NOT_FOUND',
        'Image not found for this listing',
        HttpStatus.NOT_FOUND,
      );
    }

    await this.fileService.deleteFile(image.imageUrl);
    await this.imageRepository.delete(imageId);

    // Fetch and return remaining images
    const remainingImages = await this.imageRepository.find({
      where: { listingId },
      select: ['id', 'imageUrl'],
    });

    return remainingImages.map((img) => ({
      id: img.id,
      imageUrl: img.imageUrl,
    }));
  }

  async findAvailableList(
    userId: string,
    dto: AvailableListingsDto | AvailableListingsByIdDto,
  ): Promise<AvailableListingsResponse> {
    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    const startDate = dto.startDate ? new Date(dto.startDate) : null;
    const endDate = dto.endDate ? new Date(dto.endDate) : null;

    if (startDate && endDate && endDate <= startDate) {
      throw new AppException(
        'INVALID_DATE_RANGE',
        'endDate must be after startDate',
        HttpStatus.BAD_REQUEST,
      );
    }

    const { page, limit, skip } = this.paginationService.getPagination(dto);

    const baseQuery = this.listingRepo
      .createQueryBuilder('listing')
      .where('listing.isPublished = :isPublished', { isPublished: true });

    if (startDate)
      baseQuery.andWhere('listing.availabilityStartDate <= :startDate', {
        startDate,
      });
    if (endDate)
      baseQuery.andWhere('listing.availabilityEndDate >= :endDate', {
        endDate,
      });
    if ('listingId' in dto && dto.listingId)
      baseQuery.andWhere('listing.id = :listingId', {
        listingId: dto.listingId,
      });
    if (dto.location)
      baseQuery.andWhere('listing.location ILIKE :location', {
        location: `%${dto.location}%`,
      });
    if (dto.storageType)
      baseQuery.andWhere('listing.storageType = :storageType', {
        storageType: dto.storageType,
      });

    const [countResult, idRows] = await Promise.all([
      baseQuery
        .clone()
        .select('COUNT(listing.id)', 'count')
        .getRawOne<{ count: string }>(),
      baseQuery
        .clone()
        .select('listing.id', 'id')
        .orderBy('listing.createdAt', 'DESC')
        .skip(skip)
        .take(limit)
        .getRawMany<{ id: string }>(),
    ]);

    const total = Number(countResult?.count ?? 0);
    const listingIds = idRows.map((r) => r.id);

    if (listingIds.length === 0) {
      return {
        data: [],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        startDate: startDate ?? undefined,
        endDate: endDate ?? undefined,
        requestedPallets: dto.pallets ?? null,
      };
    }

    const [listings, bookedMap, commissionCharges, watchlistedIds] =
      await Promise.all([
        this.listingRepo
          .createQueryBuilder('listing')
          .leftJoinAndSelect('listing.images', 'images')
          .where('listing.id IN (:...listingIds)', { listingIds })
          .orderBy('listing.createdAt', 'DESC')
          .getMany(),
        this.helper.getBookedPalletsByListingIds(
          listingIds,
          startDate,
          endDate,
        ),
        this.flxChargesService.getBuyerCommissionCharges(),
        this.watchListService.getWatchlistedListingIds(userId, listingIds),
      ]);

    const data: AvailableListing[] = listings.map((listing) => {
      const booked = bookedMap.get(listing.id) ?? 0;
      const remaining = this.helper.getRemainingPalletCapacity(listing, booked);
      const isAvailable = this.helper.isListingAvailableForPalletRequest(
        listing,
        remaining,
        dto.pallets,
        dto.capacity,
      );
      const palletsPrice = this.flxChargesService.applyBuyerCommission(
        listing.pricePerPalletePerMonth,
        commissionCharges,
      );

      const costDetails = this.helper.listPriceDetails(
        startDate,
        endDate,
        remaining,
        palletsPrice,
        listing.minimumDurationInNumberOfDays,
        {
          volumeDiscountsPercentage: listing.volumeDiscountsPercentage,
          minimumVolume: listing.minimumVolume,
          longTermDiscountsPercentage: listing.longTermDiscountsPercentage,
          minimumDuration: listing.minimumDuration,
        },
      );

      return {
        id: listing.id,
        // location: listing.location,
        name: listing.name,
        streetAddress: listing.streetAddress,
        city: listing.city,
        postcode: listing.postcode,
        country: listing.country,
        latitude: listing.latitude,
        longitude: listing.longitude,
        description: listing.description,
        aboutFacility: listing.aboutFacility,
        storageType: listing.storageType!,
        palletUnit: listing.palletUnit,
        palletType: listing.palletType,
        maxPalletHeight: listing.maxPalletHeight,
        maximumTemperature: listing.maximumTemperature,
        allowedGeneralGoods: listing.allowedGeneralGoods,
        allowedHazardousMaterial: listing.allowedHazardousMaterial,
        totalPaletteCapacity: listing.totalPaletteCapacity!,
        availablePaletteCapacity: listing.availablePaletteCapacity,
        minimumBookingQuantity: listing.minimumBookingQuantity,
        minimumDurationInNumberOfDays: listing.minimumDurationInNumberOfDays,

        remainingPaletteCapacity: remaining,

        pricePerPalletePerMonth: palletsPrice,
        basePrice: parseFloat(
          ((listing.availablePaletteCapacity ?? 0) * palletsPrice).toFixed(2),
        ),
        availabilityStartDate: listing.availabilityStartDate!,
        availabilityEndDate: listing.availabilityEndDate!,
        availabilityReview: listing.availabilityReview ?? null,
        volumeDiscounts: listing.volumeDiscountsPercentage,
        minimumVolume: listing.minimumVolume,
        longTermDiscounts: listing.longTermDiscountsPercentage,
        minimumDuration: listing.minimumDuration,
        inboundHandlingFee: listing.inboundHandlingFee,
        outboundHandlingFee: listing.outboundHandlingFee,
        transportType: listing.transportType,
        transportCoverageArea: listing.transportCoverageArea,
        transportPricing: listing.transportPricing,
        transportFee: listing.transportFee,
        inboundHandling: listing.inboundHandlingFee != null,
        outboundHandling: listing.outboundHandlingFee != null,
        transport: listing.transportType != null,

        isWatchlisted: watchlistedIds.has(listing.id),
        status: isAvailable ? 'available' : 'not available',
        costDetails,
        images: listing.images?.map((img) => ({
          id: img.id,
          imageUrl: img.imageUrl,
        })),
      };
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      startDate: startDate ?? undefined,
      endDate: endDate ?? undefined,
      requestedPallets: dto.pallets ?? null,
    };
  }

  async findWarehouseListings(
    userId: string,
    dto: AvailableListingsDto,
  ): Promise<WarehouseListResponseDto> {
    if (!userId) {
      throw new UnauthorizedException('Authentication required');
    }

    const startDate = dto.startDate ? new Date(dto.startDate) : null;
    const endDate = dto.endDate ? new Date(dto.endDate) : null;

    if (startDate && endDate && endDate <= startDate) {
      throw new AppException(
        'INVALID_DATE_RANGE',
        'endDate must be after startDate',
        HttpStatus.BAD_REQUEST,
      );
    }

    const { page, limit, skip } = this.paginationService.getPagination(dto);

    const baseQuery = this.listingRepo
      .createQueryBuilder('listing')
      .where('listing.isPublished = :isPublished', { isPublished: true });

    if (startDate)
      baseQuery.andWhere('listing.availabilityStartDate <= :startDate', {
        startDate,
      });
    if (endDate)
      baseQuery.andWhere('listing.availabilityEndDate >= :endDate', {
        endDate,
      });
    if (dto.location)
      baseQuery.andWhere('listing.location ILIKE :location', {
        location: `%${dto.location}%`,
      });
    if (dto.storageType)
      baseQuery.andWhere('listing.storageType = :storageType', {
        storageType: dto.storageType,
      });

    const [countResult, idRows] = await Promise.all([
      baseQuery
        .clone()
        .select('COUNT(listing.id)', 'count')
        .getRawOne<{ count: string }>(),
      baseQuery
        .clone()
        .select('listing.id', 'id')
        .orderBy('listing.createdAt', 'DESC')
        .skip(skip)
        .take(limit)
        .getRawMany<{ id: string }>(),
    ]);

    const total = Number(countResult?.count ?? 0);
    const listingIds = idRows.map((r) => r.id);
    const totalPages = Math.ceil(total / limit);

    if (listingIds.length === 0) {
      return {
        data: [],
        mapsData: {
          locations: [],
          center: { lat: 24.7136, lng: 46.6753 },
          zoom: 10,
        },
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      };
    }

    const [listings, bookedMap, commissionCharges, watchlistedIds] =
      await Promise.all([
        this.listingRepo
          .createQueryBuilder('listing')
          .leftJoinAndSelect('listing.images', 'images')
          .where('listing.id IN (:...listingIds)', { listingIds })
          .orderBy('listing.createdAt', 'DESC')
          .getMany(),
        this.helper.getBookedPalletsByListingIds(
          listingIds,
          startDate,
          endDate,
        ),
        this.flxChargesService.getBuyerCommissionCharges(),
        this.watchListService.getWatchlistedListingIds(userId, listingIds),
      ]);

    const detailsByListingId = new Map<string, WarehouseDetailsOptions>();
    const pricesByListingId = new Map<string, number>();

    listings.forEach((listing) => {
      const booked = bookedMap.get(listing.id) ?? 0;
      const remaining = this.helper.getRemainingPalletCapacity(listing, booked);
      const isAvailable = this.helper.isListingAvailableForPalletRequest(
        listing,
        remaining,
        dto.pallets,
        dto.capacity,
      );
      const palletsPrice = this.flxChargesService.applyBuyerCommission(
        listing.pricePerPalletePerMonth,
        commissionCharges,
      );
      const basePrice = parseFloat(
        ((listing.availablePaletteCapacity ?? 0) * palletsPrice).toFixed(2),
      );
      const costDetails =
        this.helper.listPriceDetails(
          startDate,
          endDate,
          remaining,
          palletsPrice,
          listing.minimumDurationInNumberOfDays,
          {
            volumeDiscountsPercentage: listing.volumeDiscountsPercentage,
            minimumVolume: listing.minimumVolume,
            longTermDiscountsPercentage: listing.longTermDiscountsPercentage,
            minimumDuration: listing.minimumDuration,
          },
        ) ?? null;

      pricesByListingId.set(listing.id, palletsPrice);
      detailsByListingId.set(listing.id, {
        isWatchlisted: watchlistedIds.has(listing.id),
        isAvailable,
        remainingPalletCapacity: remaining,
        pricePerPalletPerMonth: palletsPrice,
        basePrice,
        costDetails,
      });
    });

    return WarehouseMapper.toWarehouseListResponse(
      listings,
      detailsByListingId,
      pricesByListingId,
      {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    );
  }

  async publishListing(
    listingId: string,
    userId: string,
  ): Promise<IPublishListingResponse> {
    const listing = await this.helper.getUserListing(listingId, userId);

    const requiredFields = [
      //   'location',
      'name',
      'streetAddress',
      'city',
      'postcode',
      'country',
      'description',
      'aboutFacility',
      'storageType',
      'palletUnit',
      'palletType',
      'maxPalletHeight',
      'totalPaletteCapacity',
      'availablePaletteCapacity',
      'minimumBookingQuantity',
      'minimumDurationInNumberOfDays',
      'availabilityStartDate',
      'availabilityEndDate',
      'basePrice',
      'pricePerPalletePerMonth',

      //   'minimumVolume',
      //   'minimumDuration',
      //   'transportType',
      //   'transportCoverageArea',
      //   'transportPricing',
      //   'transportFee',
    ] as const;

    const missing = requiredFields.filter(
      (field) => listing[field] === null || listing[field] === undefined,
    );

    if (missing.length > 0) {
      throw new AppException(
        'INCOMPLETE_LISTING',
        `Complete all steps before publishing. Missing: ${missing.join(', ')}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    listing.isPublished = true;
    const saved = await this.listingRepo.save(listing);
    return {
      id: saved.id,
      isPublished: saved.isPublished,
      updatedAt: saved.updatedAt,
    };
  }
  async findAll(pagination: PaginationDto): Promise<IPaginatedListingResponse> {
    const { page, limit, skip } =
      this.paginationService.getPagination(pagination);

    const [data, total] = await Promise.all([
      this.listingRepo.find({
        relations: ['images'],
        order: { createdAt: 'DESC' },
        take: limit,
        skip,
      }),
      this.listingRepo.count({ where: {} }),
    ]);

    return ListMapper.toPaginatedListingResponse(data, total, page, limit);
  }
}
