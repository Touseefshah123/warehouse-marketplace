import { ShipmentEntity } from '../../../entities/shipments/shipment.entity';
import {
  BookingShipmentSummary,
  SimpleShipmentResponse,
} from '../interfaces/shipment.interface';
import { ShipmentType } from '../../../constants/enums/shipment.enum';

export class ShipmentMapper {
  static toSimpleShipmentResponse(
    shipment: ShipmentEntity,
  ): SimpleShipmentResponse {
    return {
      id: shipment.id,
      type: shipment.type,
      pallets: shipment.pallets,
      requestedDate: shipment.requestedDate,
      status: shipment.status,
      handlingFeePerPallet: shipment.handlingFeePerPallet ?? null,
      totalHandlingFee: shipment.totalHandlingFee ?? null,
    };
  }

  static ShipmentResponses(
    shipments: ShipmentEntity[],
  ): SimpleShipmentResponse[] {
    return shipments.map((shipment) => this.toSimpleShipmentResponse(shipment));
  }

  static BookingShipment(
    shipments: Array<{
      type: ShipmentType;
      requestedDate: Date;
    }>,
  ): BookingShipmentSummary {
    const inbound = shipments.find(
      (shipment) => shipment.type === ShipmentType.INBOUND,
    );
    const outbound = shipments.find(
      (shipment) => shipment.type === ShipmentType.OUTBOUND,
    );

    return {
      requiresInboundHandling: Boolean(inbound),
      expectedInboundDate: inbound?.requestedDate,
      requiresOutboundHandling: Boolean(outbound),
      expectedOutboundDate: outbound?.requestedDate,
      inboundReceived: inbound?.requestedDate,
    };
  }
}
