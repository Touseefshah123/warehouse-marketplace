import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { BookingService } from './services/booking.service';
import { BuyerBookingService } from './services/buyer-booking.service';
import { PaymentDetailService } from './services/booking-payment.service';
import { SellerBookingService } from './services/seller-booking.service';
import { BookingQueryDto } from './dtos/booking-history-query.dto';
import { ConfirmPaymentDto } from './dtos/confirm-payment.dto';
import { CreateBookingDto } from './dtos/create-booking.dto';
import { UseGuards } from '@nestjs/common';
import { ClerkAuthGuard } from '../../guard';
import { Roles } from '../../decorators/roles.decorator';
import { UserRole } from '../../constants/enums/user-role.enum';
import { TeamRoles } from '../../decorators/team-roles.decorator';
import {
  BuyerTeamRole,
  SellerTeamRole,
} from '../../constants/enums/team-role.enum';
import {
  ApiConfirmPayment,
  ApiCreateBooking,
  ApiGetBuyerBooking,
  ApiGetBuyerBookingList,
  ApiGetAll,
  ApiGetBookingRequests,
  ApiAcceptBooking,
  ApiDeclineBooking,
  ApiGetInventoryDetail,
  ApiGetBookingById,
  ApiGetBuyerBookingDetail,
  ApiGetListingBookings,
  ApiGetListingBookingDetail,
  ApiGetActivityTimeline,
  ApiGetBuyerActivityTimeline,
  ApiDownloadContract,
  ApiDownloadSellerContract,
} from './responses/booking.swagger';

@ApiTags('Booking')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@Controller('booking')
export class BookingController {
  constructor(
    private readonly bookingService: BookingService,
    private readonly buyerBookingService: BuyerBookingService,
    private readonly paymentDetailService: PaymentDetailService,
    private readonly sellerBookingService: SellerBookingService,
  ) {}

  @Post(':id/pay')
  @TeamRoles(BuyerTeamRole.ADMIN)
  @ApiConfirmPayment()
  confirmPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
    @Body() dto: ConfirmPaymentDto,
  ) {
    return this.paymentDetailService.confirmPayment(id, userId, dto);
  }

  @Post()
  @HttpCode(201)
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiCreateBooking()
  create(@Body() dto: CreateBookingDto, @CurrentUserId() userId: string) {
    return this.bookingService.create(dto, userId);
  }

  @Get('buyer_booking_dashboard')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetBuyerBooking()
  getBuyerBookingDashboard(
    @CurrentUserId() userId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.buyerBookingService.getBuyerBookingDashboard(userId, query);
  }
  @Get('buyer_booking')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetBuyerBookingList()
  getBuyerBooking(
    @CurrentUserId() userId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.buyerBookingService.getBuyerBooking(userId, query);
  }

  @Get('all')
  @Roles(UserRole.ADMIN)
  @ApiGetAll()
  getAll(@Query() query: BookingQueryDto) {
    return this.bookingService.getAll(query);
  }

  @Get('seller_dashboard_requests')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetBookingRequests()
  getBookingRequests(
    @CurrentUserId() userId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.sellerBookingService.getBookingRequests(userId, query);
  }

  @Post('seller/requestContract/:bookingId/accept')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiAcceptBooking()
  acceptBooking(
    @CurrentUserId() userId: string,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.sellerBookingService.acceptBooking(userId, bookingId);
  }

  @Post('seller/requestsContract/:bookingId/decline')
  @TeamRoles(SellerTeamRole.ADMIN)
  @ApiDeclineBooking()
  declineBooking(
    @CurrentUserId() userId: string,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
  ) {
    return this.sellerBookingService.declineBooking(userId, bookingId);
  }

  @Get(':id')
  @TeamRoles(BuyerTeamRole.ADMIN)
  @ApiGetBookingById()
  getById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
  ) {
    return this.bookingService.getPaymentBreakdown(id, userId);
  }

  @Get('buyer_booking_detail/:id')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetBuyerBookingDetail()
  getBookingDetail(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
  ) {
    return this.buyerBookingService.getBookingDetail(userId, id);
  }

  @Get('seller/contracts')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetListingBookings()
  getListingBookings(
    @CurrentUserId() userId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.sellerBookingService.getListingBooking(userId, query);
  }

  @Get('seller/contracts/:bookingId/download')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiDownloadSellerContract()
  async downloadSellerContract(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
    @Res() res: Response,
  ) {
    const csv = await this.sellerBookingService.downloadContract(
      userId,
      bookingId,
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="seller-contract-${bookingId}.csv"`,
    );
    res.send(csv);
  }

  @Get('seller/contracts/:bookingId')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetListingBookingDetail()
  getListingBookingDetail(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
  ) {
    return this.sellerBookingService.getListingBookingDetail(userId, bookingId);
  }

  @Get('seller/contracts/:bookingId/activity-timeline')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetActivityTimeline()
  getActivityTimeline(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
  ) {
    return this.sellerBookingService.activityTimeLine(userId, bookingId);
  }

  @Get('buyer/contracts/:bookingId/download')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiDownloadContract()
  async downloadContract(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
    @Res() res: Response,
  ) {
    const csv = await this.buyerBookingService.downloadContract(
      userId,
      bookingId,
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="contract-${bookingId}.csv"`,
    );
    res.send(csv);
  }

  @Get('buyer/contracts/:bookingId/activity-timeline')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetBuyerActivityTimeline()
  getBuyerActivityTimeline(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
  ) {
    return this.buyerBookingService.timeLineActivity(userId, bookingId);
  }
}
