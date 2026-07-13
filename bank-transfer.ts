import type { PaymentAdapter, PaymentInitiationInput, PaymentInitiationResult, PaymentVerificationInput, PaymentVerificationResult } from "./types";

// Manual bank transfer — customer transfers manually and staff verify the
// deposit against the bank statement before confirming the order in Admin.
export const bankTransferAdapter: PaymentAdapter = {
  method: "bank_transfer",
  requiresOnlineInitiation: false,
  async initiate(_input: PaymentInitiationInput): Promise<PaymentInitiationResult> {
    return {
      providerReference: "BANK-TRANSFER",
      instructions: {
        title: "Bank transfer details",
        details: [
          "Account name: set in Admin > Payment Settings",
          "Account number: set in Admin > Payment Settings",
          "Bank name: set in Admin > Payment Settings",
          "Please use your order number as the transfer remark.",
        ],
      },
    };
  },
  async verify(_input: PaymentVerificationInput): Promise<PaymentVerificationResult> {
    // Bank transfers are verified manually by staff in Admin > Orders.
    return { verified: false, rawResponse: { note: "Manual verification required by staff." } };
  },
};
