import { ISellerListing } from './listing.interfaces';

export interface ISellerListingResponse {
  data: ISellerListing[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    activeListings: number;
    draftListings: number;
    fullyBookedListings: number;
    totalAvailableCapacity: number;
  };
}
export interface utilizationResponse {
  id: string;
  sellerId: string;
  dryAmbientStorage?: number;
  airConditionedStorage?: number;
  coolStorage?: number;
  frozenStorage?: number;
  dryAmbientTotal: number;
  dryAmbientPercentage: number;
  airConditionedTotal: number;
  airConditionedPercentage: number;
  coolTotal: number;
  coolPercentage: number;
  frozenTotal: number;
  frozenPercentage: number;
}

export interface financeResponse extends utilizationResponse {
  thisMonthRevenue: number;
  pendingPayouts: number;
}
export interface ListingReviewResponse {
  id: string;

  listingId: string;
  buyerId: string;

  rating: number;

  description?: string;

  createdAt: Date;
  updatedAt: Date;
}
export interface listRespnse {
  listing: string;
}
