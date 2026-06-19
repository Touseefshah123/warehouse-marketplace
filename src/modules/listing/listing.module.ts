import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ListingEntity } from '../../entities/seller/listing.entity';
import { ListingImageEntity } from '../../entities/seller/listing-image.entity';
import { SellerEntity } from '../../entities/seller/seller.entity';
import { WatchlistEntity } from '../../entities/buyer/watch-list.entity';
import { BuyerEntity } from '../../entities/buyer/buyer.entity';
import { ListingReviews } from '../../entities/seller/listing-reviews.entity';

import { ListingController } from './listing.controller';
import { ListingService } from './services/listing.service';
import { SellerListingService } from './services/seller-listing.service';
import { ListingReviewsService } from './services/listing-reviews.service';
import { ListingHelperService } from './services/listing-helper.service';
import { FileService } from '../common/files.service';
import { CloudinaryService } from '../common/cloudinary.service';
import { WatchListService } from './services/watch-list.service';
import { PaginationService } from '../common/pagination.service';
import { TransactionService } from '../common/transaction-manager.service';
import { DateService } from '../common/date.service';
import { GeocodingService } from '../common/geocoding.service';
import { UserModule } from '../users/user.module';
import { PaymentModule } from '../payment/payment.module';
import { BookingEntity } from 'src/entities/bookings/booking.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ListingEntity,
      ListingImageEntity,
      SellerEntity,
      WatchlistEntity,
      BuyerEntity,
      ListingReviews,
      BookingEntity,
    ]),
    UserModule,
    PaymentModule,
  ],
  controllers: [ListingController],
  providers: [
    ListingService,
    SellerListingService,
    ListingHelperService,
    ListingReviewsService,
    FileService,
    CloudinaryService,
    WatchListService,
    PaginationService,
    TransactionService,
    DateService,
    GeocodingService,
  ],
  exports: [ListingService, ListingHelperService, WatchListService],
})
export class ListingModule {}
