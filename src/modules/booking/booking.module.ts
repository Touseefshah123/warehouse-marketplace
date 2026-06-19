import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingController } from './booking.controller';
import { BookingService } from './services/booking.service';
import { BookingEntity } from '../../entities/bookings/booking.entity';
import { BookingPriceBreakdownEntity } from '../../entities/bookings/booking-price-breakdown.entity';
import { BookingBillingPlanEntity } from '../../entities/bookings/booking-billing-plan.entity';

import { PaymentDetailService } from './services/booking-payment.service';
import { FetchBookingAnalyticsService } from './services/booking-analytics.service';
import { BuyerBookingService } from './services/buyer-booking.service';
import { SellerBookingService } from './services/seller-booking.service';
import { BookingAnalyticsService } from './services/seller-booking-analytics.service';
import { BillingService } from './services/billing-plan.service';
import { BookingCronService } from './services/booking-cron.service';
import { PaginationService } from '../common/pagination.service';
import { TransactionService } from '../common/transaction-manager.service';
import { DateService } from '../common/date.service';
import { UserModule } from '../users/user.module';
import { PaymentModule } from '../payment/payment.module';

import { ShipmentModule } from '../shipments/shipment.module';
import { InventoryModule } from '../inventory/inventory.module';
import { ListingModule } from '../listing/listing.module';
import { SocketModule } from '../sockets/sockets.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BookingEntity,
      BookingPriceBreakdownEntity,
      BookingBillingPlanEntity,
    ]),
    UserModule,
    PaymentModule,
    ShipmentModule,
    InventoryModule,
    ListingModule,
    SocketModule,
  ],
  controllers: [BookingController],
  providers: [
    BookingService,
    BuyerBookingService,
    PaymentDetailService,
    FetchBookingAnalyticsService,
    SellerBookingService,
    BookingAnalyticsService,
    BillingService,
    BookingCronService,
    PaginationService,
    TransactionService,
    DateService,
  ],
  exports: [BookingService],
})
export class BookingModule {}
