import {
  IBooking,
  IDashboardStats,
  IBookingStats,
  IBuyerBooking,
  IListingBookingResponse,
} from './booking.interface';
import { IBookingDetailResponse } from './booking-detail.interface';
export interface IBookingResponse {
  data: IBooking[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } & IDashboardStats;
}

export interface IBookingListResponse {
  data: IBooking[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } & IBookingStats;
}
export interface IBuyerBookingResponse {
  data: IBuyerBooking[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } & IBookingStats;
}
export interface IBookingDetails {
  data: IBookingDetailResponse[];
}

export interface ilistingBookingResponse {
  data: ilistingBookingResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
