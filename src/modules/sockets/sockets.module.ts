import { Module } from '@nestjs/common';
import { bookingNotifyGateway } from './gateways/bookingNotify.gateway';
@Module({
  providers: [bookingNotifyGateway],
  exports: [bookingNotifyGateway],
})
export class SocketModule {}
