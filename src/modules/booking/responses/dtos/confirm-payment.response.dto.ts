import { ApiProperty } from '@nestjs/swagger';

export class ConfirmPaymentResponseDto {
  @ApiProperty({ example: 'Booking marked as PAID' })
  message: string;

  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID of the created payment record' })
  paymentId: string;
}
