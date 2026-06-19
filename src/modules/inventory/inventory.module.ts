import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BookingEntity } from '../../entities/bookings/booking.entity';

import { PaginationService } from '../common/pagination.service';
import { TransactionService } from '../common/transaction-manager.service';
import { UserModule } from '../users/user.module';
import { InventoryService } from './services/inventory.service';
import { BusinessInventoryService } from './services/business-inventory.service';
import { InventoryAnalyticsService } from './services/inventory-analytics.service';
import { InventoryController } from './inventory.controller';
import { InventoryMetaEntity } from '../../entities/inventory/inventory.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([BookingEntity, InventoryMetaEntity]),
    UserModule,
  ],
  controllers: [InventoryController],
  providers: [InventoryService, BusinessInventoryService, InventoryAnalyticsService, PaginationService, TransactionService],
  exports: [InventoryService],
})
export class InventoryModule {}
