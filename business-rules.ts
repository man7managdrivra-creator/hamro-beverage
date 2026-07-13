import type { DeliveryZone } from "@/types/database";

export interface CartPricingInput {
  subtotal: number;
  zone: DeliveryZone;
  paymentMethod: string;
  now?: Date;
}

export interface CartPricingResult {
  deliveryFee: number;
  codFee: number;
  meetsMinimumOrder: boolean;
  amountToMinimumOrder: number;
  qualifiesForFreeDelivery: boolean;
  amountToFreeDelivery: number;
  codAllowedNow: boolean;
  zoneOpen: boolean;
}

/**
 * Single source of truth for delivery-fee / COD-fee / minimum-order math,
 * shared between the storefront cart, the checkout page, and admin previews.
 * All the numbers it depends on come from the `delivery_zones` row — which is
 * fully editable in Admin — never hard-coded here.
 */
export function calculateCartPricing({ subtotal, zone, paymentMethod, now = new Date() }: CartPricingInput): CartPricingResult {
  const meetsMinimumOrder = subtotal >= zone.minimum_order;
  const amountToMinimumOrder = Math.max(0, zone.minimum_order - subtotal);

  const qualifiesForFreeDelivery = subtotal >= zone.free_delivery_threshold;
  const amountToFreeDelivery = Math.max(0, zone.free_delivery_threshold - subtotal);

  const deliveryFee = qualifiesForFreeDelivery ? 0 : zone.delivery_fee;

  let codAllowedNow = true;
  if (zone.prepaid_only_after) {
    const [h, m] = zone.prepaid_only_after.split(":").map(Number);
    const cutoff = new Date(now);
    cutoff.setHours(h, m, 0, 0);
    if (now >= cutoff) codAllowedNow = false;
  }

  const codFee = paymentMethod === "cod" ? zone.cod_fee : 0;

  return {
    deliveryFee,
    codFee,
    meetsMinimumOrder,
    amountToMinimumOrder,
    qualifiesForFreeDelivery,
    amountToFreeDelivery,
    codAllowedNow,
    zoneOpen: zone.is_open,
  };
}

export function calculateOrderTotal(subtotal: number, discount: number, deliveryFee: number, codFee: number): number {
  return Math.max(0, subtotal - discount) + deliveryFee + codFee;
}

/** "Only X left" style copy — never shows exact figures below zero. */
export function lowStockMessage(available: number, threshold: number): string | null {
  if (available <= 0) return "Out of stock";
  if (available <= threshold) return `Only ${available} left`;
  return null;
}
