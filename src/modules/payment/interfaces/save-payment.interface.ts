export interface SavePaymentData {
  invoiceId: string;
  cardholderName: string;
  cardNumber: string;
  expiryDate: string;
  billingName: string;
  billingAddress: string;
  country: string;
  city: string;
  postalCode: string;
  amount: number;
  currency?: string;
}

export interface SavePaymentResult {
  id: string;
  invoiceId: string;
  amount: number;
  currency: string;
  paymentStatus: string;
}
