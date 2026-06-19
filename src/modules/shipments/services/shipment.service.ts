import { ShipmentEntity } from '../../../entities/shipments/shipment.entity';
import { EntityManager, In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Injectable } from '@nestjs/common';
import {
  BookingShipmentSummary,
  SimpleShipmentResponse,
} from '../interfaces/shipment.interface';
import { CreateShipmentFromBookingDto } from '../dto/create-shipment.dto';
import { ShipmentStatus } from '../../../constants/enums/shipment.enum';
import { ShipmentType } from '../../../constants/enums/shipment.enum';
import { ShipmentMapper } from '../mapper/shipment.mapper';
@Injectable()
export class ShipmentService {
  constructor(
    @InjectRepository(ShipmentEntity)
    private readonly shipmentRep: Repository<ShipmentEntity>,
  ) {}

  async createShipments(
    dto: CreateShipmentFromBookingDto,
    manager: EntityManager,
  ): Promise<SimpleShipmentResponse[]> {
    const created: ShipmentEntity[] = [];

    if (dto.requiresInboundHandling && dto.expectedInboundDate) {
      const feePerPallet = Number(dto.inboundHandlingFee ?? 0);
      const inbound = manager.create(ShipmentEntity, {
        bookingId: dto.bookingId,
        type: ShipmentType.INBOUND,
        pallets: dto.numberOfPallets,
        requestedDate: new Date(dto.expectedInboundDate),
        handlingFeePerPallet: feePerPallet,
        totalHandlingFee: feePerPallet * dto.numberOfPallets,
        status: ShipmentStatus.REQUESTED,
      });
      created.push(await manager.save(inbound));
    }

    // Outbound shipment
    if (dto.requiresOutboundHandling && dto.expectedOutboundDate) {
      const feePerPallet = Number(dto.outboundHandlingFee ?? 0);
      const outbound = manager.create(ShipmentEntity, {
        bookingId: dto.bookingId,
        type: ShipmentType.OUTBOUND,
        pallets: dto.numberOfPallets,
        requestedDate: new Date(dto.expectedOutboundDate),
        handlingFeePerPallet: feePerPallet,
        totalHandlingFee: feePerPallet * dto.numberOfPallets,
        status: ShipmentStatus.REQUESTED,
      });
      created.push(await manager.save(outbound));
    }

    return ShipmentMapper.ShipmentResponses(created);
  }

  buildBookingShipmentSummary(
    shipments: SimpleShipmentResponse[],
  ): BookingShipmentSummary {
    return ShipmentMapper.BookingShipment(shipments);
  }

  async getBookingShipmentSummary(
    bookingId: string,
  ): Promise<BookingShipmentSummary> {
    const shipments = await this.shipmentRep.find({
      where: {
        bookingId,
        type: In([ShipmentType.INBOUND, ShipmentType.OUTBOUND]),
      },
    });

    return ShipmentMapper.BookingShipment(shipments);
  }
}
