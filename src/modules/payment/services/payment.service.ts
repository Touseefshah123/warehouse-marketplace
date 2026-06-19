import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { BookingPaymentEntity } from '../../../entities/payments/booking-payment.entity';
import { PaymentStatus } from '../../../constants/enums/paymentStatus.enum';
import {
  SavePaymentData,
  SavePaymentResult,
} from '../interfaces/save-payment.interface';

@Injectable()
export class PaymentService {
  async savePayment(
    manager: EntityManager,
    data: SavePaymentData,
  ): Promise<SavePaymentResult> {
    const payment = manager.create(BookingPaymentEntity, {
      invoiceId: data.invoiceId,
      cardholderName: data.cardholderName,
      cardNumber: data.cardNumber,
      expiryDate: data.expiryDate,
      billingName: data.billingName,
      billingAddress: data.billingAddress,
      country: data.country,
      city: data.city,
      postalCode: data.postalCode,
      amount: data.amount,
      currency: data.currency ?? 'SAR',
      paymentStatus: PaymentStatus.PAID,
      paidAt: new Date(),
    });

    const saved = await manager.save(payment);

    return {
      id: saved.id,
      invoiceId: saved.invoiceId,
      amount: saved.amount,
      currency: saved.currency,
      paymentStatus: saved.paymentStatus,
    };
  }
}
