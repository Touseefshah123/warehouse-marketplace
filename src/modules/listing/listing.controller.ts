import {
  Controller,
  Post,
  Put,
  Get,
  Body,
  Param,
  ParseUUIDPipe,
  UploadedFiles,
  UseInterceptors,
  Query,
  Delete,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

import { ListingService } from './services/listing.service';
import { SellerListingService } from './services/seller-listing.service';
import { CreateDraftDto } from './dtos/createList.dto';
import { StorageDetailsDto } from './dtos/update-storage-details.dto';
import { CapacityDto } from './dtos/update-capacity.dto';
import { PricingDto } from './dtos/update-pricing.dto';
import { PaginationDto } from './dtos/listingPagination.dto';
import { AvailableListingsDto } from './dtos/availableList.dto';
import { AvailableListingsByIdDto } from './dtos/availableListById.dto';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { multerOptions } from '../../config/cloudinary.config';
import { UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../../guard';
import { Roles } from '../../decorators/roles.decorator';
import { UserRole } from '../../constants/enums/user-role.enum';
import { TeamRoles } from '../../decorators/team-roles.decorator';
import {
  BuyerTeamRole,
  SellerTeamRole,
} from '../../constants/enums/team-role.enum';
import { CreateWatchlistDto } from './dtos/watchList.dto';
import { WatchListService } from './services/watch-list.service';
import { ListingReviewsService } from './services/listing-reviews.service';
import { CreateOperationPricingDto } from './dtos/createOperation.dto';
import { CreateListingReviewDto } from './dtos/rating.dto';
import {
  ApiCreateDraft,
  ApiUpdateDraft,
  ApiAddStorageDetails,
  ApiAddCapacity,
  ApiAddPricing,
  ApiAddOperations,
  ApiUploadImages,
  ApiPublishListing,
  ApiFindAll,
  ApiFindMyListings,
  ApiFindAvailableList,
  ApiFindAvailableListById,
  ApiGetMyDrafts,
  ApiGetDraft,
  ApiWatchList,
  ApiGetWatchList,
  ApiGetUtilizationSummary,
  ApiCreateReview,
  ApiGetReviews,
  ApiFindMyListing,
  ApiDeleteImages,
} from './responses/listing.swagger';
import { SellerListingQueryDto } from './dtos/sellerQueryList.dto';

@ApiTags('Listings')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@Controller('listings')
export class ListingController {
  constructor(
    private readonly listingService: ListingService,
    private readonly sellerListingService: SellerListingService,
    private readonly WatchListService: WatchListService,
    private readonly listingReviewsService: ListingReviewsService,
  ) {}

  @Post('createList')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiCreateDraft()
  createDraft(@Body() dto: CreateDraftDto, @CurrentUserId() userId: string) {
    return this.listingService.createList(dto, userId);
  }

  @Put(':id')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiUpdateDraft()
  updateDraft(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateDraftDto,
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.updateDraftCreateList(id, dto, userId);
  }

  @Put(':id/storage-details')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiAddStorageDetails()
  addStorageDetails(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: StorageDetailsDto,
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.addStorageDetails(id, dto, userId);
  }

  @Put(':id/capacity')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiAddCapacity()
  addCapacity(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CapacityDto,
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.addCapacity(id, dto, userId);
  }

  @Put(':id/pricing')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiAddPricing()
  addPricing(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PricingDto,
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.addPricing(id, dto, userId);
  }
  @Put(':id/operations')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiAddOperations()
  addOperations(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateOperationPricingDto,
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.addOperations(id, dto, userId);
  }
  @Post(':id/images')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiUploadImages()
  @UseInterceptors(FilesInterceptor('images', 10, multerOptions))
  uploadImages(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.uploadImages(id, files, userId);
  }

  @Delete(':id/images')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiDeleteImages()
  deleteImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('imageId') imageId: string,
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.deleteImage(id, imageId, userId);
  }

  @Put(':id/publish')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiPublishListing()
  publishListing(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
  ) {
    return this.listingService.publishListing(id, userId);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiFindAll()
  findAll(@Query() pagination: PaginationDto) {
    return this.listingService.findAll(pagination);
  }

  @Get('SellerListings')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiFindMyListings()
  findMyListings(
    @CurrentUserId() userId: string,
    @Query() pagination: SellerListingQueryDto,
  ) {
    return this.sellerListingService.getSellerListing(userId, pagination);
  }

  @Get('SellerListings/:listingId')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiFindMyListing()
  findListingById(
    @CurrentUserId() userId: string,
    @Param('listingId') listingId: string,
  ) {
    return this.sellerListingService.getSellerListingById(userId, listingId);
  }

  @Get('publishedListings')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiFindAvailableList()
  findAvailableList(
    @CurrentUserId() userId: string,
    @Query() dto: AvailableListingsDto,
  ) {
    return this.listingService.findWarehouseListings(userId, dto);
  }

  @Get('publishedListingById')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiFindAvailableListById()
  findAvailableListById(
    @CurrentUserId() userId: string,
    @Query() dto: AvailableListingsByIdDto,
  ) {
    return this.listingService.findAvailableList(userId, dto);
  }

  @Get('drafts')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetMyDrafts()
  getMyDrafts(@CurrentUserId() userId: string, @Query() dto: PaginationDto) {
    return this.sellerListingService.getUserDrafts(userId, dto);
  }

  @Get('draft/:id')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetDraft()
  getDraft(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
  ) {
    return this.sellerListingService.getDraftGrouped(id, userId);
  }

  @Post('watchList')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiWatchList()
  watchList(@CurrentUserId() userId: string, @Body() dto: CreateWatchlistDto) {
    return this.WatchListService.createWatchList(userId, dto);
  }

  @Get('watchList')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetWatchList()
  getWatchList(@CurrentUserId() userId: string, @Query() dto: PaginationDto) {
    return this.WatchListService.getWatchList(userId, dto);
  }
  @Get('utilizationSummary')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetUtilizationSummary()
  getListingUtilization(@CurrentUserId() userId: string) {
    return this.sellerListingService.getUtilizationStorage(userId);
  }

  @Post(':id/reviews')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiCreateReview()
  createReview(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateListingReviewDto,
    @CurrentUserId() userId: string,
  ) {
    return this.listingReviewsService.createRating(userId, id, dto);
  }

  @Get(':id/reviews')
  @ApiGetReviews()
  getReviews(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: PaginationDto,
  ) {
    return this.listingReviewsService.getReviews(id, query);
  }
}
