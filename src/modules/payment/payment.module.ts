import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingPaymentEntity } from '../.././entities/payments/booking-payment.entity';
import { FlxChargesEntity } from '../../entities/payments/flx-charges.entity';
import { PaymentController } from './payment.controller';
import { PaymentService } from './services/payment.service';
import { FlxChargesService } from './services/flx-charges.service';
import { BuyerFinanceService } from './services/buyer-finance.service';
import { SellerFinanceService } from './services/seller-finance.service';
import { InvoiceService } from './services/invoice.service';
import { UserModule } from '../users/user.module';
import { PaginationService } from '../common/pagination.service';
import { DateService } from '../common/date.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([BookingPaymentEntity, FlxChargesEntity]),
    UserModule,
  ],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    FlxChargesService,
    BuyerFinanceService,
    SellerFinanceService,
    InvoiceService,
    PaginationService,
    DateService,
  ],
  exports: [
    PaymentService,
    FlxChargesService,
    SellerFinanceService,
    InvoiceService,
  ],
})
export class PaymentModule {}
