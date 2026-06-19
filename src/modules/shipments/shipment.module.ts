import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BookingEntity } from '../../entities/bookings/booking.entity';
import { ShipmentEntity } from '../../entities/shipments/shipment.entity';

import { ShipmentsController } from './shipment.controller';
import { ShipmentService } from './services/shipment.service';

import { PaginationService } from '../common/pagination.service';
import { TransactionService } from '../common/transaction-manager.service';
import { UserModule } from '../users/user.module';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([BookingEntity, ShipmentEntity]),
    UserModule,
    PaymentModule,
  ],
  controllers: [ShipmentsController],
  providers: [ShipmentService, PaginationService, TransactionService],
  exports: [ShipmentService],
})
export class ShipmentModule {}
