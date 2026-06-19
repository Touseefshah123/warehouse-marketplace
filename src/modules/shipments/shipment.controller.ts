import {
  Post,
  Get,
  ParseEnumPipeOptions,
  UseGuards,
  Controller,
} from '@nestjs/common';
import { AppException } from '../../exceptions/app.exception';
import { TransactionService } from '../common/transaction-manager.service';
import { ClerkAuthGuard } from '../../guard';

import { Roles } from '../../decorators/roles.decorator';
import { UserRole } from '../../constants/enums/user-role.enum';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ShipmentEntity } from '../../entities/shipments/shipment.entity';
import { CurrentUserId } from '../../decorators/current-user-id.decorator';
import { UserService } from '../users/user.service';
import { ShipmentService } from './services/shipment.service';
@ApiTags('Shipments')
@ApiBearerAuth()
@UseGuards(ClerkAuthGuard)
@Controller('ShipmentsController')
export class ShipmentsController {
  constructor(
    private readonly tx: TransactionService,
    private readonly userService: UserService,
    private readonly shipmentServic: ShipmentService,
  ) {}
}
