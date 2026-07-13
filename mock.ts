import type { PaymentAdapter, PaymentInitiationInput, PaymentInitiationResult, PaymentVerificationInput, PaymentVerificationResult } from "./types";

// Local-development stand-in for any online provider. Always "succeeds" so
// the full order flow (payment -> webhook -> status update) can be exercised
// without merchant credentials.
export const mockAdapter: PaymentAdapter = {
  method: "mock",
  requiresOnlineInitiation: true,
  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    return {
      redirectUrl: `${input.returnUrl}?mock=1&orderId=${input.orderId}&status=success`,
      providerReference: `MOCK-${input.orderId.slice(0, 8)}`,
    };
  },
  async verify(_input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    return { verified: true, transactionReference: `MOCK-VERIFIED-${Date.now()}`, rawResponse: { mock: true } };
  },
};
