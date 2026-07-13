export type SupportedPaymentMethod = "cod" | "qr_manual" | "esewa" | "khalti" | "fonepay" | "bank_transfer" | "mock";

export interface PaymentInitiationInput {
  orderId: string;
  orderNumber: string;
  amount: number;
  returnUrl: string;
}

export interface PaymentInitiationResult {
  /** If set, the browser should be redirected here (hosted checkout flows). */
  redirectUrl?: string;
  /** If set, render these instructions instead of redirecting (QR / bank transfer). */
  instructions?: { title: string; details: string[]; qrImageUrl?: string };
  providerReference: string;
}

export interface PaymentVerificationInput {
  orderId: string;
  payload: Record<string, unknown>;
}

export interface PaymentVerificationResult {
  verified: boolean;
  transactionReference?: string;
  rawResponse: Record<string, unknown>;
}

/**
 * Every payment method — real or placeholder — implements this interface so
 * the checkout flow and webhook handler never need to know which provider is
 * behind the scenes. Swap PAYMENT_MODE=mock -> live once real credentials are
 * configured in Admin > Payment Settings (server-side only).
 */
export interface PaymentAdapter {
  method: SupportedPaymentMethod;
  requiresOnlineInitiation: boolean;
  initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult>;
  verify(input: PaymentVerificationInput): Promise<PaymentVerificationResult>;
}
