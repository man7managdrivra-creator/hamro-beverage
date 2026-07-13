import type { PaymentAdapter, PaymentInitiationInput, PaymentInitiationResult, PaymentVerificationInput, PaymentVerificationResult } from "./types";

// TODO(production): Placeholder for Khalti's ePayment API (KPG-2).
// 1. Set KHALTI_PUBLIC_KEY and KHALTI_SECRET_KEY server-side.
// 2. Call POST https://khalti.com/api/v2/epayment/initiate/ with order details
//    and redirect the customer to the returned `payment_url`.
// 3. On return, call the lookup endpoint server-side to confirm status before
//    marking the order paid.
// Docs: https://docs.khalti.com/
export const khaltiAdapter: PaymentAdapter = {
  method: "khalti",
  requiresOnlineInitiation: true,
  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    if (!process.env.KHALTI_SECRET_KEY) {
      throw new Error("Khalti is not configured yet. Add KHALTI_SECRET_KEY, or choose another payment method.");
    }
    return { redirectUrl: "https://khalti.com/api/v2/epayment/initiate/", providerReference: `KHALTI-${input.orderId}` };
  },
  async verify(_input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    return { verified: false, rawResponse: { error: "Khalti verification not implemented — add production credentials." } };
  },
};
