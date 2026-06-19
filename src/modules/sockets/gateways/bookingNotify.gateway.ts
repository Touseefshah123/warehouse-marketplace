import {
  WebSocketServer,
  WebSocketGateway,
  MessageBody,
  SubscribeMessage,
  ConnectedSocket,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/booking_Notify',
  cors: { origin: '*' },
})
export class bookingNotifyGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('join_booking_notify')
  joinBookingNotify(
    @MessageBody() clerkUserId: string,
    @ConnectedSocket() socket: Socket,
  ) {
    console.log('>>> joined room:', `user:${clerkUserId}`); // ADDED
    socket.join(`user:${clerkUserId}`);
  }

  emitNewBookingRequest(
    clerkUserId: string,
    booking: {
      id: string;
      customerName: string;
      location: string;
      type: string;
      pallets: number;
      startDate: Date;
      endDate: Date;
    },
  ) {
    this.server
      .to(`user:${clerkUserId}`)
      .emit('new_booking_request', { booking });
  }

  emitDashboards(
    clerkUserId: string,
    data: {
      stats: {
        thisMonthEarnings: number;
        activeContracts: number;
        pendingRequests: number;
        expiringSoon: number;
        totalCapacity: number;
        occupiedCapacity: number;
        availableCapacity: number;
        occupationRate: number;
        capacityByStorageType: Record<
          string,
          { total: number; occupied: number; available: number }
        >;
      };
      finance: {
        thisMonthRevenue: number;
        pendingPayouts: number;
        storageUtilization: {
          storageType: string;
          usedCapacity: number;
          sharePercentage: number;
        }[];
      };
    },
  ) {
    console.log('request recived');
    this.server.to(`user:${clerkUserId}`).emit('dashboard_refresh', data);
    console.log(data);
  }
}
