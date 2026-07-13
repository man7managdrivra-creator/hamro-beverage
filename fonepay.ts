import type { PaymentAdapter, PaymentInitiationInput, PaymentInitiationResult, PaymentVerificationInput, PaymentVerificationResult } from "./types";

// TODO(production): Placeholder for Fonepay's dynamic QR API.
// 1. Set FONEPAY_MERCHANT_CODE and FONEPAY_SECRET_KEY server-side.
// 2. Generate a dynamic QR per order and poll / receive a webhook on payment.
// Docs: request Fonepay merchant integration docs from your acquiring bank.
export const fonepayAdapter: PaymentAdapter = {
  method: "fonepay",
  requiresOnlineInitiation: true,
  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    if (!process.env.FONEPAY_MERCHANT_CODE) {
      throw new Error("Fonepay is not configured yet. Add FONEPAY_MERCHANT_CODE, or choose another payment method.");
    }
    return {
      providerReference: `FONEPAY-${input.orderId}`,
      instructions: { title: "Scan to pay with Fonepay", details: ["Open any Fonepay-enabled banking app and scan the QR code."] },
    };
  },
  async verify(_input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    return { verified: false, rawResponse: { error: "Fonepay verification not implemented — add production credentials." } };
  },
};
