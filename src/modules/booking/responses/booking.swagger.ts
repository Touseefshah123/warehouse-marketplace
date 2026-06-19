import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiProduces,
} from '@nestjs/swagger';
import { BookingDetailResponseDto } from './dtos/booking-detail.response.dto';
import { BuyerBookingDetailResponseDto } from './dtos/buyer-booking-detail.response.dto';
import { BookingHistoryResponseDto } from './dtos/create-booking-history.response.dto';
import { ConfirmPaymentDto } from '../dtos/confirm-payment.dto';
import { ConfirmPaymentResponseDto } from './dtos/confirm-payment.response.dto';
import { CreateBookingDto } from '../dtos/create-booking.dto';
import { CreateBookingResponseDto } from './dtos/create-booking.response.dto';
import {
  SellerBookingActionResponseDto,
  SellerBookingRequestsResponseDto,
  ListingBookingResponseDto,
  ListingBookingDetailResponseDto,
  ActivityTimelineResponseDto,
} from './dtos/seller-booking-request.response.dto';
import { InventoryListResponseDto } from './dtos/inventory.response.dto';

export function ApiConfirmPayment() {
  return applyDecorators(
    ApiOperation({
      summary: 'Confirm payment for a booking',
      description:
        'Allows an authenticated buyer to confirm and submit payment details for an existing booking identified by its UUID. Returns the updated payment confirmation record.',
    }),
    ApiParam({ name: 'id', description: 'Booking UUID' }),
    ApiBody({ type: ConfirmPaymentDto }),
    ApiOkResponse({ type: ConfirmPaymentResponseDto }),
  );
}

export function ApiCreateBooking() {
  return applyDecorators(
    ApiOperation({
      summary: 'Create a new booking',
      description:
        'Allows an authenticated buyer to create a new booking for a storage listing. When both inbound and outbound handling are requested with their expected dates, the API creates two separate inventory records in the same transaction.',
    }),
    ApiBody({
      type: CreateBookingDto,
      examples: {
        inboundAndOutbound: {
          summary: 'Create one booking with separate inbound and outbound inventory records',
          value: {
            listingId: 'fa4e11fd-63b7-4cb6-9ceb-15d8b2fddead',
            storageType: 'COOL',
            numberOfPallets: 10,
            startDate: '2026-04-04',
            endDate: '2026-05-01',
            billingFrequency: 'MONTHLY',
            inventoryCategory: 'Electronics',
            skuReferenceNumber: 'SKU-00123',
            isFragile: false,
            batchNumber: 'BATCH-2024-01',
            expiryDate: '2027-01-01',
            specialHandling: 'Handle with care',
            handlingStatus: 'DISPATCHED',
            requiresInboundHandling: true,
            expectedInboundDate: '2026-04-04',
            requiresOutboundHandling: true,
            expectedOutboundDate: '2026-05-01',
            agreedToWarehouseRules: true,
            agreedToCancellationPolicy: true,
            isTemperatureSensitive: false,
          },
        },
      },
    }),
    ApiOkResponse({ type: CreateBookingResponseDto }),
  );
}

export function ApiGetBuyerBookingList() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer bookings with stats',
      description:
        'Retrieves paginated bookings for the authenticated buyer with booking stats including active bookings, pending approval, ending soon, total monthly spend and current month cost.',
    }),
    ApiOkResponse({ type: BookingHistoryResponseDto }),
  );
}

export function ApiGetBuyerBooking() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get booking history for buyer',
      description:
        "Retrieves the paginated booking history for the currently authenticated buyer. Returns a list of all bookings associated with the buyer's account.",
    }),
    ApiOkResponse({ type: BookingHistoryResponseDto }),
  );
}

export function ApiGetAll() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get all bookings (admin only)',
      description:
        'Retrieves a paginated list of all bookings across the platform. This endpoint is restricted to admin users only.',
    }),
    ApiOkResponse({ type: BookingHistoryResponseDto }),
  );
}

export function ApiGetBookingRequests() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get incoming booking requests for seller',
      description:
        "Retrieves a paginated list of booking requests directed at the currently authenticated seller. Returns all pending and historical requests for the seller's listings.",
    }),
    ApiOkResponse({ type: SellerBookingRequestsResponseDto }),
  );
}

export function ApiAcceptBooking() {
  return applyDecorators(
    ApiOperation({
      summary: 'Accept a booking contract request',
      description:
        'Allows an authenticated seller to accept a PAID booking contract request identified by its UUID. Transitions the booking to IN_PROGRESS status.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: SellerBookingActionResponseDto }),
  );
}

export function ApiDeclineBooking() {
  return applyDecorators(
    ApiOperation({
      summary: 'Decline a booking contract request',
      description:
        'Allows an authenticated seller to decline a PAID booking contract request identified by its UUID. Transitions the booking to REJECTED status.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: SellerBookingActionResponseDto }),
  );
}

export function ApiGetInventoryDetail() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer inventory details',
      description:
        'Retrieves the paginated inventory of storage units currently booked by the authenticated buyer. Returns a list of active inventory items associated with paid bookings.',
    }),
    ApiOkResponse({ type: InventoryListResponseDto }),
  );
}

export function ApiGetBookingById() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get booking and payment breakdown by ID',
      description:
        'Retrieves the full details and payment breakdown for a specific booking identified by its UUID. Accessible by authenticated users who are party to the booking.',
    }),
    ApiParam({ name: 'id', description: 'Booking UUID' }),
    ApiOkResponse({ type: BookingDetailResponseDto }),
    ApiNotFoundResponse({ description: 'Booking not found' }),
  );
}

export function ApiGetListingBookings() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller booking contracts',
      description:
        'Retrieves paginated IN_PROGRESS booking contracts across all seller listings, with stats (pending requests, active contracts, expiring soon, monthly revenue).',
    }),
    ApiOkResponse({ type: ListingBookingResponseDto }),
  );
}

export function ApiGetListingBookingDetail() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get booking contract detail',
      description:
        'Retrieves full detail for a specific IN_PROGRESS booking on the seller\'s listing — contract overview, capacity utilization, summary, and quick stats.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: ListingBookingDetailResponseDto }),
    ApiNotFoundResponse({ description: 'Booking not found' }),
  );
}

export function ApiGetActivityTimeline() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get seller booking activity timeline',
      description:
        'Returns ordered timeline events for a booking: Booking activated (startDate), First inbound received (first INBOUND inventory entry), Invoice generated (first invoice).',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: ActivityTimelineResponseDto }),
    ApiNotFoundResponse({ description: 'Booking not found' }),
  );
}

export function ApiGetBuyerActivityTimeline() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer booking activity timeline',
      description:
        'Returns ordered timeline events for the buyer\'s booking: Booking activated, First inbound received, Invoice generated.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiOkResponse({ type: ActivityTimelineResponseDto }),
    ApiNotFoundResponse({ description: 'Booking not found' }),
  );
}

export function ApiDownloadContract() {
  return applyDecorators(
    ApiOperation({
      summary: 'Download booking contract as CSV',
      description:
        'Downloads a CSV file of the full booking contract for the authenticated buyer, including parties, booking terms, pricing breakdown, and billing details.',
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiProduces('text/csv'),
    ApiOkResponse({ schema: { type: 'string', format: 'binary' } }),
    ApiNotFoundResponse({ description: 'Booking not found' }),
  );
}

export function ApiDownloadSellerContract() {
  return applyDecorators(
    ApiOperation({
      summary: 'Download seller booking contract as CSV',
      description:
        "Downloads a CSV file of the full booking contract for a booking on the authenticated seller's listing, including buyer details, warehouse details, booking terms, pricing breakdown, and billing details.",
    }),
    ApiParam({ name: 'bookingId', description: 'Booking UUID' }),
    ApiProduces('text/csv'),
    ApiOkResponse({ schema: { type: 'string', format: 'binary' } }),
    ApiNotFoundResponse({ description: 'Booking not found' }),
  );
}

export function ApiGetBuyerBookingDetail() {
  return applyDecorators(
    ApiOperation({
      summary: 'Get buyer booking detail by ID',
      description:
        'Retrieves buyer-facing booking detail for the authenticated buyer, identified by booking UUID.',
    }),
    ApiParam({ name: 'id', description: 'Booking UUID' }),
    ApiOkResponse({ type: BuyerBookingDetailResponseDto }),
    ApiNotFoundResponse({ description: 'Booking not found' }),
  );
}
