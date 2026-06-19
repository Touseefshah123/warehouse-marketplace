import { EntityManager, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import { InventoryMetaEntity } from '../../../entities/inventory/inventory.entity';
import {
  CreateInventoryDto,
  UpdateInventoryMovementDto,
} from '../dto/inventory.dto';
import { InventoryQueryDto } from '../dto/inventoryQuery.dto';
import { SellerInventoryQueryDto } from '../dto/seller-inventory-query.dto';
import { InventoryResponseDto } from '../interfaces/inventory.interface';
import {
  IInventoryDetail,
  IInventoryMovementsResponse,
} from '../interfaces/inventory-detail.interface';
import { AppException } from '../../../exceptions/app.exception';
import { HttpStatus } from '@nestjs/common';
import { UserService } from '../../../modules/users/user.service';
import { TransactionService } from '../../../modules/common/transaction-manager.service';
import { PaginationService } from '../../../modules/common/pagination.service';
import {
  HandlingType,
  InventoryStatus,
} from '../../../constants/enums/services.enum';

import { BookingStatus } from '../../../constants/enums/booking-type.enum';
import { BuyerTypes } from '../../../constants/enums/buyer-types.enum';
import { InventoryAnalyticsService } from './inventory-analytics.service';
import { start } from 'repl';
@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(InventoryMetaEntity)
    private readonly inventoryRepo: Repository<InventoryMetaEntity>,

    private readonly userService: UserService,
    private readonly tx: TransactionService,
    private readonly paginationService: PaginationService,
    private readonly inventoryAnalytics: InventoryAnalyticsService,
  ) {}
  private normalizeDate(date: Date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  private getInventoryDates(endingSoonDays = 30) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const soonDate = new Date(today);
    soonDate.setDate(today.getDate() + endingSoonDays);
    return { today, tomorrow, soonDate };
  }

  private resolveExpiryStatus(
    expiryDate: Date | null,
    today: Date,
    soonDate: Date,
  ): InventoryStatus {
    if (!expiryDate) {
      return InventoryStatus.NORMAL;
    }

    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    if (expiry < today) {
      return InventoryStatus.EXPIRED;
    }

    if (expiry <= soonDate) {
      return InventoryStatus.EXPIRING;
    }

    return InventoryStatus.NORMAL;
  }

  private async generateReferenceNumber(
    handlingType: HandlingType,
    manager: EntityManager,
  ): Promise<string> {
    const prefix = handlingType === HandlingType.INBOUND ? 'IN' : 'OUT';
    const year = new Date().getFullYear();
    const count = await manager.count(InventoryMetaEntity, {
      where: { handlingType },
    });
    const seq = String(count + 1).padStart(3, '0');
    return `${prefix}-${year}-${seq}`;
  }

  async createInventory(
    dto: CreateInventoryDto,
    manager: EntityManager,
  ): Promise<InventoryMetaEntity> {
    const referenceNumber = await this.generateReferenceNumber(
      dto.handlingType,
      manager,
    );
    return manager.save(InventoryMetaEntity, {
      bookingId: dto.bookingId,
      inventoryCategory: dto.inventoryCategory ?? null,
      skuReferenceNumber: dto.skuReferenceNumber ?? null,
      referenceNumber,
      quantity: dto.quantity ?? null,
      batchNumber: dto.batchNumber ?? null,
      expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
      specialHandling: dto.specialHandling ?? null,
      handlingStatus: dto.handlingStatus ?? null,
      handlingType: dto.handlingType,
    });
  }

  /* api */

  async getInventory(
    userId: string,
    query: InventoryQueryDto,
  ): Promise<InventoryResponseDto> {
    const buyer = await this.userService.getBuyerContext(userId);
    const { today, soonDate } = this.getInventoryDates();
    const { page, limit, skip } = this.paginationService.getPagination(query);
    const { startDate } = query;
    const baseQb = this.inventoryRepo
      .createQueryBuilder('inventory')
      .leftJoinAndSelect('inventory.booking', 'booking')
      .leftJoinAndSelect('booking.listing', 'listing')
      .where('booking.buyerId = :buyerId', { buyerId: buyer.id })
      .andWhere('booking.status = :inProgress', {
        inProgress: BookingStatus.IN_PROGRESS,
      });
    if (startDate) {
      const normalized = this.normalizeDate(startDate);

      baseQb.andWhere('inventory."createdAt" >= :startDate', {
        startDate: normalized,
      });
    }
    const [total, unitsRow, warehousesRow, expiringBatchesRow, result] =
      await Promise.all([
        baseQb.clone().getCount(),
        baseQb
          .clone()
          .select('COALESCE(SUM(booking.numberOfPallets), 0)', 'sum')
          .getRawOne<{ sum: string }>(),
        baseQb
          .clone()
          .select('COUNT(DISTINCT listing.location)', 'cnt')
          .getRawOne<{ cnt: string }>(),
        baseQb
          .clone()
          .select('COUNT(DISTINCT inventory."batchNumber")', 'cnt')
          .andWhere('inventory."batchNumber" IS NOT NULL')
          .andWhere('inventory."expiryDate" IS NOT NULL')
          .andWhere('inventory."expiryDate" >= :today', { today })
          .andWhere('inventory."expiryDate" <= :soonDate', { soonDate })
          .getRawOne<{ cnt: string }>(),
        baseQb
          .clone()
          .orderBy('inventory.expiryDate', 'ASC', 'NULLS LAST')
          .addOrderBy('booking.endDate', 'ASC')
          .skip(skip)
          .take(limit)
          .getRawAndEntities(),
      ]);

    const totalUnitsStored = Number(unitsRow?.sum ?? 0);
    const totalWarehouses = Number(warehousesRow?.cnt ?? 0);
    const expiringBatchesCount = Number(expiringBatchesRow?.cnt ?? 0);

    const items = result.entities.map((inventory) => ({
      id: inventory.id,
      bookingId: inventory.bookingId,
      handlingType: inventory.handlingType,
      sku: inventory.skuReferenceNumber ?? '',
      category: inventory.inventoryCategory ?? '',
      warehouse: inventory.booking?.listing?.location ?? '',
      storageType: inventory.booking?.storageType,
      quantity: inventory.quantity ?? inventory.booking?.numberOfPallets ?? 0,
      expiry: (inventory.expiryDate ?? 'NOT_APPLICABLE') as
        | Date
        | 'NOT_APPLICABLE',
      status: this.resolveExpiryStatus(inventory.expiryDate, today, soonDate),
    }));

    return {
      total,
      totalUnitsStored,
      totalWarehouses,
      expiringBatchesCount,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }

  /* api */

  async getInventoryById(
    inventoryId: string,
    userId: string,
  ): Promise<IInventoryDetail> {
    const buyer = await this.userService.getBuyerContext(userId);

    const inventory = await this.inventoryRepo.findOne({
      where: { id: inventoryId },
      relations: ['booking', 'booking.listing'],
    });

    if (!inventory || inventory.booking?.buyerId !== buyer.id) {
      throw new AppException(
        'INVENTORY_NOT_FOUND',
        'Inventory not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const listing = inventory.booking?.listing;

    return {
      id: inventory.id,
      bookingId: inventory.bookingId,
      storageInfo: {
        warehouseLocation: listing?.location ?? '',
        storageType: inventory.booking?.storageType ?? null,
        zone: inventory.zone,
        rackPosition: inventory.rackPosition,
      },
      batchCompliance: {
        batchNumber: inventory.batchNumber,
        expiryDate: inventory.expiryDate ?? 'NOT_APPLICABLE',
        specialHandling: inventory.specialHandling,
        lastInventoryUpdate: inventory.lastInventoryUpdate,
      },
      summary: {
        sku: inventory.skuReferenceNumber,
        warehouse: listing?.name ?? '',
        storageType: inventory.booking?.storageType ?? null,
        status: inventory.status,
      },
      quickStats: {
        quantity: inventory.quantity,
        batchNumber: inventory.batchNumber,
        expiryDate: inventory.expiryDate ?? 'NOT_APPLICABLE',
      },
    };
  }

  /* api */

  async getInventoryMovements(
    bookingId: string,
    userId: string,
    query: InventoryQueryDto,
  ): Promise<IInventoryMovementsResponse> {
    const buyer = await this.userService.getBuyerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);

    const ownerCheck = await this.inventoryRepo.findOne({
      where: { bookingId },
      relations: ['booking'],
      select: { id: true, booking: { buyerId: true } as any },
    });

    if (!ownerCheck || ownerCheck.booking?.buyerId !== buyer.id) {
      throw new AppException(
        'INVENTORY_NOT_FOUND',
        'Inventory not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const [inventories, total] = await this.inventoryRepo.findAndCount({
      where: { bookingId },
      order: { lastInventoryUpdate: 'ASC' },
      skip,
      take: limit,
    });

    return {
      bookingId,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      movements: inventories.map((inv) => ({
        referenceNumber: inv.referenceNumber,
        date: inv.lastInventoryUpdate,
        type: inv.handlingType,
        quantity: inv.quantity,
        status: inv.handlingStatus,
      })),
    };
  }

  /* api */

  async downloadInventoryReport(
    bookingId: string,
    userId: string,
  ): Promise<string> {
    const buyer = await this.userService.getBuyerContext(userId);

    const inventories = await this.inventoryRepo.find({
      where: { bookingId },
      relations: ['booking', 'booking.listing'],
      order: { lastInventoryUpdate: 'ASC' },
    });

    if (!inventories.length || inventories[0].booking?.buyerId !== buyer.id) {
      throw new AppException(
        'INVENTORY_NOT_FOUND',
        'Inventory not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const headers = [
      'Reference',
      'Date',
      'Type',
      'Quantity',
      'Status',
      'Batch Number',
      'Expiry Date',
      'Special Handling',
      'Warehouse',
    ];

    const rows = inventories.map((inv) => [
      inv.referenceNumber ?? '',
      inv.lastInventoryUpdate?.toISOString().split('T')[0] ?? '',
      inv.handlingType ?? '',
      inv.quantity ?? '',
      inv.handlingStatus ?? '',
      inv.batchNumber ?? '',
      inv.expiryDate
        ? new Date(inv.expiryDate).toISOString().split('T')[0]
        : '',
      inv.specialHandling ?? '',
      inv.booking?.listing?.location ?? '',
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');

    return csv;
  }

  /* api */

  async getSellerInventory(userId: string, query: SellerInventoryQueryDto) {
    const seller = await this.userService.getSellerContext(userId);
    const sellerId = seller.id;
    const { today, tomorrow } = this.getInventoryDates();
    const { page, limit, skip } = this.paginationService.getPagination({
      page: query.page,
      limit: query.limit,
    });

    const baseQb = this.inventoryRepo
      .createQueryBuilder('inv')
      .innerJoin('inv.booking', 'booking')
      .innerJoin('booking.listing', 'listing')
      .where('listing.sellerId = :sellerId', { sellerId })
      .andWhere('booking.status = :status', {
        status: BookingStatus.IN_PROGRESS,
      });

    const itemsQb = baseQb
      .clone()
      .innerJoin('booking.buyer', 'buyer')
      .innerJoin('buyer.owner', 'owner')
      .leftJoin('buyer.business', 'business')
      .select([
        'inv.id',
        'inv.zone',
        'inv.quantity',
        'inv.lastInventoryUpdate',
        'inv.handlingStatus',
        'booking.id',
        'booking.storageType',
        'booking.numberOfPallets',
        'booking.status',
        'buyer.type',
        'owner.fName',
        'owner.lName',
        'business.legalName',
      ])
      .orderBy('inv.lastInventoryUpdate', 'DESC')
      .skip(skip)
      .take(limit);

    const [stats, items, total] = await Promise.all([
      this.inventoryAnalytics.getSellerInventoryStats(
        baseQb.clone(),
        today,
        tomorrow,
      ),
      itemsQb.getMany(),
      baseQb.clone().getCount(),
    ]);

    const mappedItems = items.map((inv) => {
      const buyer = inv.booking?.buyer;
      const customer =
        buyer?.type === BuyerTypes.BUSINESS
          ? (buyer?.business?.legalName ?? 'Unknown')
          : [buyer?.owner?.fName, buyer?.owner?.lName]
              .filter(Boolean)
              .join(' ') || 'Unknown';
      return {
        id: inv.id,
        customer,
        storageType: inv.booking?.storageType ?? null,
        allocated: inv.booking?.numberOfPallets ?? 0,
        used: inv.quantity ?? 0,
        zone: inv.zone ?? '-',
        lastActivity: inv.lastInventoryUpdate,
        status: inv.booking?.status ?? null,
      };
    });

    return {
      stats,
      items: mappedItems,
      pagination: { page, limit, total },
    };
  }

  /* api */

  async downloadSellerInventoryReport(
    bookingId: string,
    userId: string,
  ): Promise<string> {
    const seller = await this.userService.getSellerContext(userId);

    const inventories = await this.inventoryRepo.find({
      where: { bookingId },
      relations: [
        'booking',
        'booking.listing',
        'booking.buyer',
        'booking.buyer.owner',
      ],
      order: { lastInventoryUpdate: 'ASC' },
    });

    if (
      !inventories.length ||
      inventories[0].booking?.listing?.sellerId !== seller.id
    ) {
      throw new AppException(
        'INVENTORY_NOT_FOUND',
        'Inventory not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const headers = [
      'Reference',
      'Booking ID',
      'Warehouse',
      'Customer',
      'Date',
      'Type',
      'Quantity',
      'Status',
      'Batch Number',
      'Expiry Date',
      'Special Handling',
      'Storage Type',
      'Booking Start Date',
      'Booking End Date',
    ];

    const rows = inventories.map((inv) => [
      inv.referenceNumber ?? '',
      inv.bookingId ?? '',
      inv.booking?.listing?.location ?? '',
      [inv.booking?.buyer?.owner?.fName, inv.booking?.buyer?.owner?.lName]
        .filter(Boolean)
        .join(' '),
      inv.lastInventoryUpdate?.toISOString().split('T')[0] ?? '',
      inv.handlingType ?? '',
      inv.quantity ?? '',
      inv.handlingStatus ?? '',
      inv.batchNumber ?? '',
      inv.expiryDate
        ? new Date(inv.expiryDate).toISOString().split('T')[0]
        : '',
      inv.specialHandling ?? '',
      inv.booking?.storageType ?? '',
      inv.booking?.startDate?.toISOString().split('T')[0] ?? '',
      inv.booking?.endDate?.toISOString().split('T')[0] ?? '',
    ]);

    return [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');
  }

  async getSellerInventoryDetails(
    inventoryId: string,
    userId: string,
  ): Promise<IInventoryDetail> {
    const seller = await this.userService.getSellerContext(userId);
    const inventory = await this.inventoryRepo.findOne({
      where: { id: inventoryId },
      relations: ['booking', 'booking.listing'],
    });
    if (!inventory || inventory.booking?.listing?.sellerId !== seller.id) {
      throw new AppException(
        'INVENTORY_NOT_FOUND',
        'Inventory not found',
        HttpStatus.NOT_FOUND,
      );
    }

    return {
      id: inventory.id,
      bookingId: inventory.bookingId,
      storageInfo: {
        warehouseLocation: inventory.booking?.listing?.location ?? '',
        storageType: inventory.booking?.storageType ?? null,
        zone: inventory.zone,
        rackPosition: inventory.rackPosition,
      },
      batchCompliance: {
        batchNumber: inventory.batchNumber,
        expiryDate: inventory.expiryDate ?? 'NOT_APPLICABLE',
        specialHandling: inventory.specialHandling,
        lastInventoryUpdate: inventory.lastInventoryUpdate,
      },
      summary: {
        sku: inventory.skuReferenceNumber,
        warehouse: inventory.booking?.listing?.location ?? '',
        storageType: inventory.booking?.storageType ?? null,
        status: inventory.status,
      },
      quickStats: {
        quantity: inventory.quantity,
        batchNumber: inventory.batchNumber,
        expiryDate: inventory.expiryDate ?? 'NOT_APPLICABLE',
      },
    };
  }

  /* api */

  async getSellerInventoryMovements(
    bookingId: string,
    userId: string,
    query: InventoryQueryDto,
  ): Promise<IInventoryMovementsResponse> {
    const seller = await this.userService.getSellerContext(userId);
    const { page, limit, skip } = this.paginationService.getPagination(query);

    const ownerCheck = await this.inventoryRepo.findOne({
      where: { bookingId },
      relations: { booking: { listing: true } },
    });
    if (!ownerCheck || ownerCheck.booking?.listing?.sellerId !== seller.id) {
      throw new AppException(
        'INVENTORY_NOT_FOUND',
        'Inventory not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const [inventories, total] = await this.inventoryRepo.findAndCount({
      where: { bookingId },
      order: { lastInventoryUpdate: 'ASC' },
      skip,
      take: limit,
    });

    return {
      bookingId,
      movements: inventories.map((inv) => ({
        referenceNumber: inv.referenceNumber,
        date: inv.lastInventoryUpdate,
        type: inv.handlingType,
        quantity: inv.quantity,
        status: inv.handlingStatus,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
  async updateInventoryMovement(
    userId: string,
    dto: UpdateInventoryMovementDto,
  ): Promise<{ inventoryId: string; updated: boolean }> {
    const seller = await this.userService.getSellerContext(userId);
    const inventory = await this.inventoryRepo.findOne({
      where: {
        id: dto.inventoryId,
        booking: { listing: { sellerId: seller.id } },
      },
      relations: { booking: { listing: true } },
      select: { id: true },
    });

    if (!inventory) {
      throw new AppException(
        'INVENTORY_NOT_FOUND',
        'Inventory not found',
        HttpStatus.NOT_FOUND,
      );
    }
    const inventoryData = await this.inventoryRepo.update(
      { id: dto.inventoryId },
      { handlingStatus: dto.handlingStatus },
    );
    return {
      inventoryId: dto.inventoryId,
      updated: inventoryData.affected === 1,
    };
  }
}
