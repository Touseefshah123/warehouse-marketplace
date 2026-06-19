import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingEntity } from '../../../entities/bookings/booking.entity';
import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { UserService } from '../../users/user.service';
import {
  IBusinessInventoryOverview,
  IBusinessInventoryBooking,
  IInventoryByGroup,
} from '../interfaces/inventory.interface';

const ACTIVE_BOOKING_STATUSES = [BookingStatus.IN_PROGRESS];
const INCLUDED_STATUSES = [BookingStatus.IN_PROGRESS, BookingStatus.COMPLETED];

@Injectable()
export class BusinessInventoryService {
  constructor(
    @InjectRepository(BookingEntity)
    private readonly bookingRepo: Repository<BookingEntity>,
    private readonly userService: UserService,
  ) {}

  async getBusinessInventoryOverview(
    userId: string,
  ): Promise<IBusinessInventoryOverview> {
    const buyer = await this.userService.getBuyerContext(userId);

    const bookings = await this.bookingRepo.find({
      where: { buyerId: buyer.id },
      relations: ['listing'],
      select: {
        id: true,
        storageType: true,
        numberOfPallets: true,
        startDate: true,
        endDate: true,
        status: true,
        listing: {
          location: true,
        },
      },
      order: { startDate: 'DESC' },
    });

    const bookingRows: IBusinessInventoryBooking[] = bookings.map((b) => ({
      id: b.id,
      warehouse: b.listing?.location ?? '',
      location: b.listing?.location ?? '',
      storageType: b.storageType,
      pallets: b.numberOfPallets,
      startDate: b.startDate,
      endDate: b.endDate,
      status: ACTIVE_BOOKING_STATUSES.includes(b.status)
        ? 'Active'
        : 'Inactive',
    }));

    const activeBookings = bookings.filter((b) =>
      ACTIVE_BOOKING_STATUSES.includes(b.status),
    );

    const locationMap = new Map<string, number>();
    for (const b of activeBookings) {
      const loc = b.listing?.location ?? 'Unknown';
      locationMap.set(loc, (locationMap.get(loc) ?? 0) + b.numberOfPallets);
    }
    const totalLocationPallets = [...locationMap.values()].reduce(
      (sum, p) => sum + p,
      0,
    );
    const inventoryByLocation: IInventoryByGroup[] = [
      ...locationMap.entries(),
    ].map(([label, pallets]) => ({
      label,
      pallets,
      percentage:
        totalLocationPallets > 0
          ? Math.round((pallets / totalLocationPallets) * 100)
          : 0,
    }));

    const typeMap = new Map<string, number>();
    for (const b of activeBookings) {
      const type = b.storageType as string;
      typeMap.set(type, (typeMap.get(type) ?? 0) + b.numberOfPallets);
    }
    const totalTypePallets = [...typeMap.values()].reduce(
      (sum, p) => sum + p,
      0,
    );
    const inventoryByStorageType: IInventoryByGroup[] = [
      ...typeMap.entries(),
    ].map(([label, pallets]) => ({
      label,
      pallets,
      percentage:
        totalTypePallets > 0
          ? Math.round((pallets / totalTypePallets) * 100)
          : 0,
    }));

    return {
      bookings: bookingRows,
      inventoryByLocation,
      inventoryByStorageType,
    };
  }
}
