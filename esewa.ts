import type { PaymentAdapter, PaymentInitiationInput, PaymentInitiationResult, PaymentVerificationInput, PaymentVerificationResult } from "./types";

// TODO(production): This is a placeholder for the real eSewa ePay v2 API.
// 1. Set ESEWA_MERCHANT_ID and ESEWA_SECRET_KEY in your server environment
//    (never NEXT_PUBLIC_*).
// 2. Build the signed form payload per eSewa's integration docs and redirect
//    the customer to their hosted payment page.
// 3. Verify the callback signature server-side in verify() before trusting it.
// Docs: https://developer.esewa.com.np/
export const esewaAdapter: PaymentAdapter = {
  method: "esewa",
  requiresOnlineInitiation: true,
  async initiate(input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    if (!process.env.ESEWA_MERCHANT_ID || !process.env.ESEWA_SECRET_KEY) {
      throw new Error(
        "eSewa is not configured yet. Add ESEWA_MERCHANT_ID and ESEWA_SECRET_KEY, or choose another payment method."
      );
    }
    // Real implementation would sign `input` and return eSewa's hosted URL.
    return { redirectUrl: "https://rc-epay.esewa.com.np/api/epay/main/v2/form", providerReference: `ESEWA-${input.orderId}` };
  },
  async verify(_input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    // Real implementation calls eSewa's status-check endpoint and validates HMAC.
    return { verified: false, rawResponse: { error: "eSewa verification not implemented — add production credentials." } };
  },
};
