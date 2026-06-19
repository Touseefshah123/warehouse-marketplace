import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { BookingDisplayStatus } from '../../../constants/enums/booking-display-status.enum';
import { BookingShipmentSummary } from '../../shipments/interfaces/shipment.interface';
import {
  HandlingType,
  HandlingStatus,
} from '../../../constants/enums/services.enum';
import {
  IBookingResponse,
  IBookingListResponse,
  IBuyerBookingResponse,
} from '../interfaces/booking-response.interface';
import { IBookingDetails } from '../interfaces/booking-response.interface';
import {
  IDashboardStats,
  IBookingStats,
  ICreateBookingResponse,
  IBuyerBooking,
  IBookingHandlingInventory,
  IListingBookingDetailResponse,
  IBookingPriceBreakdown,
} from '../interfaces/booking.interface';
import { IBooking } from '../interfaces/booking.interface';
import {
  IBookingDetail,
  IBookingDetailResponse,
} from '../interfaces/booking-detail.interface';
import { BillingCycle } from '../../../constants/enums/billing-cycle.enum';

const ENDING_SOON_DAYS = 30;

export function calcDurationMonths(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return (
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth())
  );
}

export function formatDurationLabel(startDate: Date, endDate: Date): string {
  const start = new Date(startDate);
  const end = new Date(endDate);

  let months =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth());
  let anchor = new Date(start);
  anchor.setMonth(anchor.getMonth() + months);

  if (anchor > end) {
    months -= 1;
    anchor = new Date(start);
    anchor.setMonth(anchor.getMonth() + months);
  }

  const days = Math.round(
    (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
      Date.UTC(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())) /
      (1000 * 60 * 60 * 24),
  );

  const parts: string[] = [];
  if (months > 0) {
    parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
  }
  if (days > 0) {
    parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  }

  return parts.length ? parts.join(' ') : '0 days';
}

export function resolveBookingDisplayStatus(
  endDate: Date,
): BookingDisplayStatus {
  const threshold = new Date();
  threshold.setDate(threshold.getDate() + ENDING_SOON_DAYS);
  return new Date(endDate) <= threshold
    ? BookingDisplayStatus.ENDING_SOON
    : BookingDisplayStatus.ACTIVE;
}

function resolveDisplayStatus(
  status: BookingStatus,
  endDate: Date,
): BookingDisplayStatus {
  if (status === BookingStatus.REJECTED) {
    return BookingDisplayStatus.REJECTED;
  }
  if (status === BookingStatus.IN_PROGRESS) {
    const threshold = new Date();
    threshold.setDate(threshold.getDate() + ENDING_SOON_DAYS);
    return new Date(endDate) <= threshold
      ? BookingDisplayStatus.ENDING_SOON
      : BookingDisplayStatus.ACTIVE;
  }

  return BookingDisplayStatus.INACTIVE;
}

function resolveInventoryMeta(
  inventory?: {
    inventoryCategory?: string | null;
    skuReferenceNumber?: string | null;
  } | null,
) {
  return {
    inventoryCategory: inventory?.inventoryCategory ?? '',
    skuReferenceNumber: inventory?.skuReferenceNumber ?? undefined,
  };
}

function resolveHandlingInventories(
  inventories: Array<{
    handlingType?: HandlingType | null;
    inventoryCategory?: string | null;
    skuReferenceNumber?: string | null;
    quantity?: number | null;
    batchNumber?: string | null;
    expiryDate?: Date | null;
    specialHandling?: string | null;
    handlingStatus?: HandlingStatus | null;
    referenceNumber?: string | null;
    expectedDate?: Date;
  }>,
): IBookingHandlingInventory[] {
  return inventories
    .filter((inventory) => inventory.handlingType)
    .map((inventory) => ({
      handlingType: inventory.handlingType!,
      expectedDate: inventory.expectedDate,
      inventoryCategory: inventory.inventoryCategory ?? null,
      skuReferenceNumber: inventory.skuReferenceNumber ?? null,
      quantity: inventory.quantity ?? null,
      batchNumber: inventory.batchNumber ?? null,
      expiryDate: inventory.expiryDate ?? null,
      specialHandling: inventory.specialHandling ?? null,
      handlingStatus: inventory.handlingStatus ?? null,
      referenceNumber: inventory.referenceNumber ?? null,
    }));
}

export class BookingMapper {
  static toCreateBookingResponse(
    booking: BookingEntity,
    priceBreakdown: IBookingPriceBreakdown,
    inventory?: {
      inventoryCategory?: string | null;
      skuReferenceNumber?: string | null;
    } | null,
    inventories: Array<{
      handlingType?: HandlingType | null;
      inventoryCategory?: string | null;
      skuReferenceNumber?: string | null;
      quantity?: number | null;
      batchNumber?: string | null;
      expiryDate?: Date | null;
      specialHandling?: string | null;
      handlingStatus?: HandlingStatus | null;
      referenceNumber?: string | null;
      expectedDate?: Date;
    }> = [],
  ): ICreateBookingResponse {
    const inventoryMeta = resolveInventoryMeta(inventory);

    return {
      id: booking.id,
      buyerId: booking.buyerId,
      listingId: booking.listingId,
      storageType: booking.storageType,
      numberOfPallets: booking.numberOfPallets,
      startDate: booking.startDate,
      endDate: booking.endDate,
      inventoryCategory: inventoryMeta.inventoryCategory,
      skuReferenceNumber: inventoryMeta.skuReferenceNumber,
      isFragile: booking.isFragile,
      isTemperatureSensitive: booking.isTemperatureSensitive,
      agreedToWarehouseRules: booking.agreedToWarehouseRules,
      agreedToCancellationPolicy: booking.agreedToCancellationPolicy,
      status: booking.status,
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
      priceBreakdown,
      inventories: resolveHandlingInventories(inventories),
    };
  }

  static toBookingDetail(
    booking: BookingEntity,
    shipmentSummary: BookingShipmentSummary,
    inventory?: {
      inventoryCategory?: string | null;
      skuReferenceNumber?: string | null;
    } | null,
    inventories: Array<{
      handlingType?: HandlingType | null;
      inventoryCategory?: string | null;
      skuReferenceNumber?: string | null;
      quantity?: number | null;
      batchNumber?: string | null;
      expiryDate?: Date | null;
      specialHandling?: string | null;
      handlingStatus?: HandlingStatus | null;
      referenceNumber?: string | null;
      expectedDate?: Date;
    }> = [],
  ): IBookingDetail {
    const inventoryMeta = resolveInventoryMeta(inventory);
    const monthlyCost = booking.listing
      ? booking.numberOfPallets * booking.listing.pricePerPalletePerMonth!
      : undefined;

    const breakdown = booking.priceBreakdown;

    return {
      id: booking.id,
      buyerId: booking.buyerId,
      listingId: booking.listingId,
      storageType: booking.storageType,
      numberOfPallets: booking.numberOfPallets,
      startDate: booking.startDate,
      endDate: booking.endDate,
      inventoryCategory: inventoryMeta.inventoryCategory,
      skuReferenceNumber: inventoryMeta.skuReferenceNumber,
      isFragile: booking.isFragile,
      isTemperatureSensitive: booking.isTemperatureSensitive,
      requiresInboundHandling: shipmentSummary.requiresInboundHandling,
      expectedInboundDate: shipmentSummary.expectedInboundDate,
      requiresOutboundHandling: shipmentSummary.requiresOutboundHandling,
      expectedOutboundDate: shipmentSummary.expectedOutboundDate,
      agreedToWarehouseRules: booking.agreedToWarehouseRules,
      agreedToCancellationPolicy: booking.agreedToCancellationPolicy,
      status: booking.status,
      displayStatus: resolveDisplayStatus(booking.status, booking.endDate),
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
      warehouseLocation: booking.listing?.location,
      monthlyCost,
      priceBreakdown: breakdown
        ? {
            ratePerPallet: Number(breakdown.ratePerPallet),
            monthlyCost: Number(breakdown.monthlyCost),
            durationMonths: breakdown.durationMonths,
            durationLabel: formatDurationLabel(
              booking.startDate,
              booking.endDate,
            ),
            handlingFees: Number(breakdown.handlingFees),
            subtotal: Number(breakdown.subtotal),
            dueNow: Number(breakdown.dueNow),
          }
        : undefined,
      inventories: resolveHandlingInventories(inventories),
    };
  }

  static toBookingHistoryItem(
    booking: BookingEntity,
    buyerCommissionRate: number,
  ): IBooking {
    const monthlyCost = booking.listing?.pricePerPalletePerMonth
      ? parseFloat(
          (
            booking.numberOfPallets *
            booking.listing.pricePerPalletePerMonth *
            (1 + buyerCommissionRate / 100)
          ).toFixed(2),
        )
      : undefined;

    return {
      id: booking.id,
      buyerId: booking.buyerId,
      listingId: booking.listingId,
      storageType: booking.storageType,
      numberOfPallets: booking.numberOfPallets,
      startDate: booking.startDate,
      endDate: booking.endDate,
      status: booking.status,
      displayStatus: resolveDisplayStatus(booking.status, booking.endDate),
      createdAt: booking.createdAt,
      warehouseLocation: booking.listing?.location,
      warehouseName: booking.listing?.name,
      monthlyCost,
    };
  }

  static toBookingHistoryResponse(
    rows: BookingEntity[],
    total: number,
    page: number,
    limit: number,
    stats: IDashboardStats,
    buyerCommissionRate: number,
  ): IBookingResponse {
    return {
      data: rows.map((row) =>
        this.toBookingHistoryItem(row, buyerCommissionRate),
      ),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        ...stats,
      },
    };
  }

  static toAdminBookingResponse(
    rows: BookingEntity[],
    total: number,
    page: number,
    limit: number,
    stats: IBookingStats,
  ): IBookingListResponse {
    return {
      data: rows.map((row) => this.toBookingHistoryItem(row, 0)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        ...stats,
      },
    };
  }
  static toBuyerBookingItem(
    booking: BookingEntity,
    buyerCommissionRate: number,
  ): IBuyerBooking {
    // const endingSoonThreshold = new Date();
    // endingSoonThreshold.setDate(endingSoonThreshold.getDate() + 30);

    // const displayStatus =
    //   booking.status === BookingStatus.REJECTED
    //     ? BookingDisplayStatus.REJECTED
    //     : booking.status === BookingStatus.IN_PROGRESS
    //       ? new Date(booking.endDate) <= endingSoonThreshold
    //         ? BookingDisplayStatus.ENDING_SOON
    //         : BookingDisplayStatus.ACTIVE
    //       : BookingDisplayStatus.INACTIVE;
    const displayStatus = resolveDisplayStatus(booking.status, booking.endDate);
    const monthlyCost = booking.listing?.pricePerPalletePerMonth
      ? parseFloat(
          (
            booking.numberOfPallets *
            booking.listing.pricePerPalletePerMonth *
            (1 + buyerCommissionRate / 100)
          ).toFixed(2),
        )
      : undefined;

    return {
      id: booking.id,
      buyerId: booking.buyerId,
      listingId: booking.listingId,
      storageType: booking.storageType,
      warehouseLocation: booking.listing?.location,
      warehouseName: booking.listing?.name,
      numberOfPallets: booking.numberOfPallets,
      startDate: booking.startDate,
      endDate: booking.endDate,
      status: booking.status,
      displayStatus,
      monthlyCost,
      createdAt: booking.createdAt,
    };
  }

  static toBuyerBookingResponse(
    rows: BookingEntity[],
    total: number,
    page: number,
    limit: number,
    stats: IBookingStats,
    buyerCommissionRate: number,
  ): IBuyerBookingResponse {
    return {
      data: rows.map((row) =>
        this.toBuyerBookingItem(row, buyerCommissionRate),
      ),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        ...stats,
      },
    };
  }
  static toBookingDetailItem(booking: BookingEntity): IBookingDetailResponse {
    const capacity = booking.numberOfPallets;
    const inventories = booking.inventory ?? [];
    const receivedInbound = inventories.filter(
      (i) =>
        i.handlingType === HandlingType.INBOUND &&
        i.handlingStatus === HandlingStatus.RECIEVED,
    );
    const currentlyUsed = receivedInbound.reduce(
      (sum, i) => sum + (i.quantity ?? 0),
      0,
    );
    const monthlyCost = booking?.listing?.pricePerPalletePerMonth
      ? booking.numberOfPallets * booking?.listing?.pricePerPalletePerMonth
      : undefined;

    const inboundReceived = receivedInbound[0]?.lastInventoryUpdate ?? null;
    const images = booking.listing?.images?.map((img) => img.imageUrl) ?? [];
    const billingPlan = booking?.billingPlan?.frequency;
    return {
      id: booking.id,
      warehouseName: booking.listing.name,
      warehouseLocation: booking?.listing?.location,
      warehouseImages: images,
      storageType: booking?.storageType,
      status: booking.status,
      startDate: booking.startDate,
      endDate: booking.endDate,
      capacity,
      currentlyUsed,
      allocated: capacity,
      availableWithinBooking: capacity - currentlyUsed, // 0 for now
      monthlyCost: monthlyCost,
      minimumDuration: booking.listing?.minimumDuration ?? 1,
      // activatedOn: booking.activatedOn ?? undefined,
      inboundReceived: inboundReceived,
      invoiceGenerated: undefined,
      billingFrequency: billingPlan,
      paymentMethod: undefined,
      autoRenewal: undefined,
      createdAt: booking.createdAt,
      updatedAt: booking.updatedAt,
    };
  }

  static toBookingDetailsResponse(rows: BookingEntity[]): IBookingDetails {
    return {
      data: rows.map((row) => this.toBookingDetailItem(row)),
    };
  }

  static toListingBookingDetail(
    booking: BookingEntity,
  ): IListingBookingDetailResponse {
    const allocated = booking?.numberOfPallets;
    const totalCapacity = booking.listing?.totalPaletteCapacity ?? 0;
    const currentlyUsed = (booking.inventory ?? []).reduce(
      (sum, i) => sum + (i.quantity ?? 0),
      0,
    );
    const availableWithinBooking = Math.max(0, allocated - currentlyUsed);
    const utilization =
      allocated > 0
        ? Number(((currentlyUsed / allocated) * 100).toFixed(2))
        : 0;
    const monthlyCost =
      allocated * (booking.listing?.pricePerPalletePerMonth ?? 0);
    const discount = booking.listing?.longTermDiscountsPercentage ?? 0;

    const durationMonths = calcDurationMonths(
      booking.startDate,
      booking.endDate,
    );
    const displayStatus = resolveBookingDisplayStatus(booking.endDate);

    return {
      contractOverview: {
        startDate: booking.startDate,
        endDate: booking.endDate,
        durationMonths,
        longTermDiscountApplied: discount,
      },
      capacityUtilization: {
        totalWarehouseCapacity: totalCapacity,
        allocated,
        currentlyUsed,
        availableWithinBooking,
      },
      summary: {
        storageType: booking?.storageType,
        warehouseName: booking?.listing?.name ?? null,
        displayStatus,
      },
      quickStats: {
        capacity: allocated,
        monthlyCost,
        startDate: booking.startDate,
        endDate: booking.endDate,
        contractDuration: durationMonths,
        utilization,
      },
    };
  }
}
