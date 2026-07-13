import type { PaymentAdapter, PaymentInitiationInput, PaymentInitiationResult, PaymentVerificationInput, PaymentVerificationResult } from "./types";

// Cash on Delivery — no online initiation. "Verification" happens when the
// rider marks cash collected on delivery (handled in the rider action route).
export const codAdapter: PaymentAdapter = {
  method: "cod",
  requiresOnlineInitiation: false,
  async initiate(_input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    return { providerReference: "COD", instructions: { title: "Pay on delivery", details: ["Please keep the exact amount ready for the rider."] } };
  },
  async verify(_input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    return { verified: true, rawResponse: {} };
  },
};
