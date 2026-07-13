import type { PaymentAdapter, SupportedPaymentMethod } from "./types";
import { codAdapter } from "./cod";
import { mockAdapter } from "./mock";
import { esewaAdapter } from "./esewa";
import { khaltiAdapter } from "./khalti";
import { fonepayAdapter } from "./fonepay";
import { bankTransferAdapter } from "./bank-transfer";

const ADAPTERS: Record<SupportedPaymentMethod, PaymentAdapter> = {
  cod: codAdapter,
  mock: mockAdapter,
  esewa: esewaAdapter,
  khalti: khaltiAdapter,
  fonepay: fonepayAdapter,
  bank_transfer: bankTransferAdapter,
  qr_manual: fonepayAdapter, // generic manual QR reuses the same "show instructions" shape
};

/**
 * Central payment provider factory. In local development, set
 * PAYMENT_MODE=mock to route every online method through the mock adapter so
 * the full checkout -> webhook -> order-status flow can be tested without any
 * merchant credentials.
 */
export function getPaymentAdapter(method: SupportedPaymentMethod): PaymentAdapter {
  if (process.env.PAYMENT_MODE !== "live" && method !== "cod" && method !== "bank_transfer") {
    return mockAdapter;
  }
  return ADAPTERS[method];
}

export * from "./types";
