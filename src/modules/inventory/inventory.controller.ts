import {
  Controller,
  Get,
  Body,
  Patch,
  Query,
  UseGuards,
  Param,
  ParseUUIDPipe,
  Res,
  Put,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { InventoryService } from './services/inventory.service';
import { BusinessInventoryService } from './services/business-inventory.service';
import { InventoryQueryDto } from './dto/inventoryQuery.dto';
import { SellerInventoryQueryDto } from './dto/seller-inventory-query.dto';
import { UpdateInventoryMovementDto } from './dto/inventory.dto';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { ClerkAuthGuard } from '../../guard';
import { TeamRoles } from '../../decorators/team-roles.decorator';
import {
  BuyerTeamRole,
  SellerTeamRole,
} from '../../constants/enums/team-role.enum';
import {
  ApiGetBusinessInventoryOverview,
  ApiGetInventory,
  ApiGetInventoryById,
  ApiGetInventoryMovements,
  ApiDownloadInventoryReport,
  ApiDownloadSellerInventoryReport,
  ApiGetSellerInventory,
  ApiGetSellerInventoryDetails,
  ApiGetSellerInventoryMovements,
  ApiUpdateInventoryMovement,
} from './responses/inventory.swagger';

@ApiTags('Inventory')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@Controller('inventory')
export class InventoryController {
  constructor(
    private readonly inventoryService: InventoryService,
    private readonly businessInventoryService: BusinessInventoryService,
  ) {}

  @Get('business/overview')
  @TeamRoles(BuyerTeamRole.ADMIN)
  @ApiGetBusinessInventoryOverview()
  getBusinessInventoryOverview(@CurrentUserId() userId: string) {
    return this.businessInventoryService.getBusinessInventoryOverview(userId);
  }

  @Get()
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetInventory()
  getInventory(
    @CurrentUserId() userId: string,
    @Query() query: InventoryQueryDto,
  ) {
    return this.inventoryService.getInventory(userId, query);
  }

  @Get('seller_inventory')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetSellerInventory()
  getSellerInventory(
    @CurrentUserId() userId: string,
    @Query() query: SellerInventoryQueryDto,
  ) {
    return this.inventoryService.getSellerInventory(userId, query);
  }

  @Get(':id')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetInventoryById()
  getInventoryById(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUserId() userId: string,
  ) {
    return this.inventoryService.getInventoryById(id, userId);
  }

  @Get('movements/:bookingId')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiGetInventoryMovements()
  getInventoryMovements(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
    @Query() query: InventoryQueryDto,
  ) {
    return this.inventoryService.getInventoryMovements(
      bookingId,
      userId,
      query,
    );
  }

  @Get('report/:bookingId')
  @TeamRoles(BuyerTeamRole.ADMIN, BuyerTeamRole.STANDARD_USER)
  @ApiDownloadInventoryReport()
  async downloadInventoryReport(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
    @Res() res: Response,
  ) {
    const csv = await this.inventoryService.downloadInventoryReport(
      bookingId,
      userId,
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="inventory-report-${bookingId}.csv"`,
    );
    res.send(csv);
  }

  @Get('seller_inventory/movements/:bookingId')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetSellerInventoryMovements()
  getSellerInventoryMovements(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
    @Query() query: InventoryQueryDto,
  ) {
    return this.inventoryService.getSellerInventoryMovements(
      bookingId,
      userId,
      query,
    );
  }

  @Get('seller_inventory/report/:bookingId')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiDownloadSellerInventoryReport()
  async downloadSellerInventoryReport(
    @Param('bookingId', ParseUUIDPipe) bookingId: string,
    @CurrentUserId() userId: string,
    @Res() res: Response,
  ) {
    const csv = await this.inventoryService.downloadSellerInventoryReport(
      bookingId,
      userId,
    );
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="seller-inventory-report-${bookingId}.csv"`,
    );
    res.send(csv);
  }

  @Put('seller_inventory/movements')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiUpdateInventoryMovement()
  updateInventoryMovement(
    @CurrentUserId() userId: string,
    @Body() dto: UpdateInventoryMovementDto,
  ) {
    return this.inventoryService.updateInventoryMovement(userId, dto);
  }

  @Get('seller_inventory/:id')
  @TeamRoles(SellerTeamRole.ADMIN, SellerTeamRole.STANDARD_OPERATOR)
  @ApiGetSellerInventoryDetails()
  async getSellerInventoryDetails(
    @Param('id', ParseUUIDPipe) inventoryId: string,
    @CurrentUserId() userId: string,
  ) {
    return this.inventoryService.getSellerInventoryDetails(inventoryId, userId);
  }
}
