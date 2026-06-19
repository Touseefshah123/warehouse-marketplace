import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiConsumes,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  GroupedDraftListingResponseDto,
  ListingResponseDto,
} from './dtos/listingResponse.response.dto';
import { UploadListingImagesDto } from '../dtos/upload-listing-images.dto';
import {
  UploadListingImagesResponseDto,
  PaginatedListingResponseDto,
  AvailableListingsResponseDto,
} from '../dtos/listing.response.dto';
import {
  WatchlistResponseDto,
  WatchlistListResponseDto,
} from '../dtos/watchListResponse.dto';
import { SellerListingResponseDto } from './dtos/sellerListing.response.dto';
import { UtilizationStorageResponseDto } from './dtos/utilizationStorage.response.dto';
import { SellerListingDetailsDto } from './dtos/sellerListingDetails.response.dto';

export function ApiCreateDraft() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new listing draft',
      description:
        'Allows an authenticated seller to create a new storage listing draft with basic details. Returns the newly created draft listing record.',
    }),
    ApiOkResponse({ type: ListingResponseDto }),
  );
}

export function ApiUpdateDraft() {
  return applyDecorators(
    ApiOperation({
      summary: 'Update an existing listing draft',
      description:
        'Allows an authenticated seller to update the basic details of an existing draft listing identified by its UUID. Returns the updated listing record.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({ type: ListingResponseDto }),
  );
}

export function ApiAddStorageDetails() {
  return applyDecorators(
    ApiOperation({
      summary: 'Add storage details to a listing',
      description:
        'Allows an authenticated seller to add or update storage-specific details for a draft listing identified by its UUID. Returns the updated listing record.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({ type: ListingResponseDto }),
  );
}

export function ApiAddCapacity() {
  return applyDecorators(
    ApiOperation({
      summary: 'Add capacity information to a listing',
      description:
        'Allows an authenticated seller to add or update capacity details for a draft listing identified by its UUID. Returns the updated listing record.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({ type: ListingResponseDto }),
  );
}

export function ApiAddPricing() {
  return applyDecorators(
    ApiOperation({
      summary: 'Add pricing details to a listing',
      description:
        'Allows an authenticated seller to add or update pricing information for a draft listing identified by its UUID. Returns the updated listing record.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({ type: ListingResponseDto }),
  );
}

export function ApiAddOperations() {
  return applyDecorators(
    ApiOperation({
      summary: 'Add operations details to a listing',
      description:
        'Allows an authenticated seller to add or update operations information (handling fees, transport type, coverage area, pricing) for a draft listing identified by its UUID. Returns the updated listing record.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({ type: ListingResponseDto }),
  );
}

export function ApiUploadImages() {
  return applyDecorators(
    ApiOperation({
      summary: 'Upload images for a listing',
      description:
        'Allows an authenticated seller to upload up to 10 images for a listing identified by its UUID. Accepts multipart/form-data and returns the updated listing with image URLs.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiConsumes('multipart/form-data'),
    ApiBody({ type: UploadListingImagesDto }),
    ApiOkResponse({ type: UploadListingImagesResponseDto }),
  );
}

export function ApiDeleteImages() {
  return applyDecorators(
    ApiOperation({
      summary: 'Delete an image from a listing',
      description:
        'Allows an authenticated seller admin to delete a specific image from a listing using the listing UUID and image ID. Returns the updated list of remaining images.',
    }),

    ApiParam({
      name: 'id',
      type: String,
      format: 'uuid',
      description: 'Listing UUID',
      example: 'e759305c-bc95-4b94-bc1d-71478fae64dd',
    }),

    ApiQuery({
      name: 'imageId',
      type: String,
      required: true,
      description: 'Image UUID to delete',
      example: 'b2f4e8a1-8d44-4b4a-a9e7-22d5f62bcd11',
    }),

    ApiOkResponse({
      description:
        'Image deleted successfully. Returns remaining listing images.',
      schema: {
        example: [
          {
            id: '4a12d9b8-7d44-42ab-a2d1-8e6d221f1111',
            imageUrl:
              'https://res.cloudinary.com/demo/image/upload/v123456/listing1.jpg',
          },
          {
            id: '5b23e0c9-8e55-43bc-b3e2-9f7e332f2222',
            imageUrl:
              'https://res.cloudinary.com/demo/image/upload/v123456/listing2.jpg',
          },
        ],
      },
    }),

    ApiNotFoundResponse({
      description: 'Image not found for this listing.',
    }),

    ApiUnauthorizedResponse({
      description: 'Unauthorized request.',
    }),

    ApiForbiddenResponse({
      description: 'User does not have permission to delete images.',
    }),
  );
}

export function ApiPublishListing() {
  return applyDecorators(
    ApiOperation({
      summary: 'Publish a listing draft',
      description:
        'Allows an authenticated seller to publish a completed draft listing identified by its UUID, making it publicly visible to buyers. Returns the updated listing record with published status.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({ type: ListingResponseDto }),
  );
}

export function ApiFindAll() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all listings (admin only)',
      description:
        'Retrieves a paginated list of all listings across the platform regardless of status. This endpoint is restricted to admin users only.',
    }),
    ApiOkResponse({ type: PaginatedListingResponseDto }),
  );
}

export function ApiFindMyListings() {
  return applyDecorators(
    ApiOperation({
      summary: "Get current seller's listings",
      description:
        'Retrieves a paginated list of all listings belonging to the currently authenticated seller. Returns listings in all statuses including drafts and published.',
    }),
    ApiOkResponse({ type: SellerListingResponseDto }),
  );
}

export function ApiFindMyListing() {
  return applyDecorators(
    ApiOperation({
      summary: "Get a specific seller's listing",
      description:
        'Retrieves the details of a specific listing belonging to the currently authenticated seller.',
    }),
    ApiOkResponse({ type: SellerListingDetailsDto }),
  );
}

export function ApiFindAvailableList() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all available published listings',
      description:
        'Retrieves a filtered and paginated list of published listings available for booking. Accessible by authenticated buyers to browse storage options.',
    }),
    ApiOkResponse({ type: AvailableListingsResponseDto }),
  );
}

export function ApiFindAvailableListById() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get a published listing by ID',
      description:
        'Retrieves the details of a specific published listing by its identifier. Accessible by authenticated buyers to view a single storage listing before booking.',
    }),
    ApiOkResponse({ type: AvailableListingsResponseDto }),
  );
}

export function ApiGetMyDrafts() {
  return applyDecorators(
    ApiOperation({
      summary: "Get current seller's draft listings",
      description:
        'Retrieves a paginated list of all draft listings created by the currently authenticated seller. Returns only listings that have not yet been published.',
    }),
    ApiOkResponse({ type: [ListingResponseDto] }),
  );
}

export function ApiGetDraft() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get a single draft listing by ID',
      description:
        'Retrieves the full details of a specific draft listing identified by its UUID. Only accessible by the seller who owns the draft.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({ type: GroupedDraftListingResponseDto }),
  );
}

export function ApiWatchList() {
  return applyDecorators(
    ApiOperation({
      summary: 'Add a listing to watchlist',
      description:
        "Adds a listing to the authenticated buyer's watchlist. Captures the current price per pallet and availability at the time of saving for later comparison.",
    }),
    ApiOkResponse({ type: WatchlistResponseDto }),
  );
}

export function ApiGetWatchList() {
  return applyDecorators(
    ApiOperation({
      summary: "Get buyer's watchlist",
      description:
        'Retrieves the paginated watchlist for the authenticated buyer. ' +
        'Returns per-listing details (current price, availability, storage type) along with aggregate stats: ' +
        'total saved listings, number of price drops since saved, and new availability alerts (listings that were unavailable when saved but now have capacity).',
    }),
    ApiOkResponse({
      description:
        'Paginated watchlist with stats. ' +
        '`stats.priceDrops` = listings whose current price is lower than `priceAtSave`. ' +
        '`stats.newAvailabilityAlerts` = listings that had no capacity when saved but now have available pallets.',
      type: WatchlistListResponseDto,
    }),
  );
}

export function ApiGetUtilizationSummary() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get storage utilization summary',
      description:
        'Returns the utilization breakdown (used capacity, total capacity, and utilization percentage) for each storage type (dry, cold, frozen) belonging to the currently authenticated seller.',
    }),
    ApiOkResponse({ type: UtilizationStorageResponseDto }),
  );
}

export function ApiCreateReview() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a review for a listing',
      description:
        'Allows an authenticated buyer to submit a rating (1–5) and optional description for a listing. Only buyers can create reviews.',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({
      schema: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          listingId: { type: 'string', format: 'uuid' },
          buyerId: { type: 'string', format: 'uuid' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          description: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
    }),
  );
}

export function ApiGetReviews() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get reviews for a listing',
      description:
        'Returns paginated reviews for a listing including reviewer name, email, rating, and description. Also returns the average rating for the listing. Accessible by all authenticated users (buyers, sellers, team members).',
    }),
    ApiParam({ name: 'id', description: 'Listing UUID' }),
    ApiOkResponse({
      schema: {
        type: 'object',
        properties: {
          listingId: { type: 'string', format: 'uuid' },
          averageRating: { type: 'number', nullable: true, example: 4.25 },
          total: { type: 'integer' },
          page: { type: 'integer' },
          limit: { type: 'integer' },
          totalPages: { type: 'integer' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', format: 'uuid' },
                listingId: { type: 'string', format: 'uuid' },
                rating: { type: 'integer' },
                description: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                reviewer: {
                  type: 'object',
                  properties: {
                    fName: { type: 'string' },
                    lName: { type: 'string' },
                    email: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    }),
  );
}
