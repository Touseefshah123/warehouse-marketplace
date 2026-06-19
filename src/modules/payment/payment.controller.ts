import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ClerkAuthGuard } from '../../guard';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { Roles } from '../../decorators/roles.decorator';
import { TeamRoles } from '../../decorators/team-roles.decorator';
import { UserRole } from '../../constants/enums/user-role.enum';
import {
  BuyerTeamRole,
  SellerTeamRole,
} from '../../constants/enums/team-role.enum';
import { BookingQueryDto } from '../booking/dtos/booking-history-query.dto';
import { BillingOverviewQueryDto } from './dtos/billing-overview-query.dto';
import { PayInvoiceDto } from './dtos/pay-invoice.dto';
import { BuyerFinanceService } from './services/buyer-finance.service';
import { SellerFinanceService } from './services/seller-finance.service';
import { FlxChargesService } from './services/flx-charges.service';
import { UpdateChargesDto } from './dtos/update-charges.dto';
import {
  ApiGetBuyerFinance,
  ApiGetBuyerInvoiceDetail,
  ApiGetBuyerInvoiceHistory,
  ApiGetSellerFinance,
  ApiGetSellerFinanceOverview,
  ApiGetSellerInvoiceHistory,
  ApiGetBillingOverview,
  ApiPayRecurringInvoice,
  ApiGetSellerFinanceRecord,
} from './responses/payment.swagger';

@ApiTags('Finance')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@Controller('finance')
export class PaymentController {
  constructor(
    private readonly buyerFinanceService: BuyerFinanceService,
    private readonly sellerFinanceService: SellerFinanceService,
    private readonly flxChargesService: FlxChargesService,
  ) {}

  @Get('buyer')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetBuyerFinance()
  getBuyerFinance(
    @CurrentUserId() userId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.buyerFinanceService.getBuyerFinance(userId, query);
  }

  @Post('buyer/invoices/:invoiceId/pay')
  @TeamRoles(BuyerTeamRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiPayRecurringInvoice()
  payRecurringInvoice(
    @CurrentUserId() userId: string,
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string,
    @Body() dto: PayInvoiceDto,
  ) {
    return this.buyerFinanceService.payRecurringInvoice(userId, invoiceId, dto);
  }

  @Get('buyer/invoices/:invoiceId')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetBuyerInvoiceDetail()
  getBuyerInvoiceDetail(
    @CurrentUserId() userId: string,
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string,
  ) {
    return this.buyerFinanceService.getBuyerInvoiceDetail(userId, invoiceId);
  }

  @Get('buyer/invoices/:invoiceId/history')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetBuyerInvoiceHistory()
  getBuyerInvoiceHistory(
    @CurrentUserId() userId: string,
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.buyerFinanceService.buyerInvoiceHistory(
      userId,
      invoiceId,
      query,
    );
  }
  @Get('buyer/invoices/:invoiceId/history')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetSellerInvoiceHistory()
  getSellerInvoiceHistory(
    @CurrentUserId() userId: string,
    @Param('invoiceId', ParseUUIDPipe) invoiceId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.sellerFinanceService.sellerInvoiceHistory(
      userId,
      invoiceId,
      query,
    );
  }

  @Get('seller/overview')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetSellerFinanceOverview()
  getSellerFinanceOverview(@CurrentUserId() userId: string) {
    return this.sellerFinanceService.getFinanceOverview(userId);
  }

  @Get('seller/billing-overview/:bookingId')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetBillingOverview()
  getBillingOverview(
    @CurrentUserId() userId: string,
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @Query() query: BillingOverviewQueryDto,
  ) {
    return this.sellerFinanceService.billingOverview(userId, bookingId, query);
  }

  @Get('seller/records/:periodStart')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetSellerFinanceRecord()
  getSellerFinanceRecord(
    @CurrentUserId() userId: string,
    @Param('periodStart') periodStart: string,
  ) {
    return this.sellerFinanceService.getSellerFinanceRecord(
      userId,
      periodStart,
    );
  }

  @Get('seller')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetSellerFinance()
  getSellerFinance(
    @CurrentUserId() userId: string,
    @Query() query: BookingQueryDto,
  ) {
    return this.sellerFinanceService.getSellerFinance(userId, query);
  }

  @Get('admin/charges')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get current platform commission and fee config' })
  getCharges() {
    return this.flxChargesService.getCharges();
  }

  @Put('admin/charges')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Set platform charges — creates on first call, updates thereafter',
    description:
      'buyerCommissionRate / warehouseCommissionRate are integers (10 = 10%, 30 = 30%). ' +
      'lateFeePerCycle is SAR charged per billing cycle after graceDays. ' +
      'autoCancelAfterMissed: booking cancelled after this many unpaid cycles.',
  })
  upsertCharges(
    @Body() dto: UpdateChargesDto,
    @CurrentUserId() userId: string,
  ) {
    return this.flxChargesService.upsertCharges(dto, userId);
  }
}
