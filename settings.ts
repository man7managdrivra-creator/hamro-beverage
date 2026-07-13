import { z } from "zod";

export const storeSettingsSchema = z.object({
  storeName: z.string().min(2),
  storeIsOpen: z.boolean(),
  maintenanceMode: z.boolean(),
  holidayClosureMode: z.boolean(),
  minimumOrderAmount: z.coerce.number().nonnegative(),
  codServiceCharge: z.coerce.number().nonnegative(),
  freeDeliveryThreshold: z.coerce.number().nonnegative(),
  deliveryOpenTime: z.string(),
  deliveryCloseTime: z.string(),
  prepaidOnlyAfter: z.string(),
  contactPhone: z.string().optional().or(z.literal("")),
  whatsappNumber: z.string().optional().or(z.literal("")),
  supportEmail: z.string().email().optional().or(z.literal("")),
  emergencyNumber: z.string().optional().or(z.literal("")),
  responsibleDrinkingMessage: z.string().optional().or(z.literal("")),
  announcementEnabled: z.boolean(),
  announcementText: z.string().optional().or(z.literal("")),
});
export type StoreSettingsFormValues = z.infer<typeof storeSettingsSchema>;

export const deliveryZoneSchema = z.object({
  name: z.string().min(2),
  deliveryFee: z.coerce.number().nonnegative(),
  codFee: z.coerce.number().nonnegative(),
  minimumOrder: z.coerce.number().nonnegative(),
  freeDeliveryThreshold: z.coerce.number().nonnegative(),
  estimatedDeliveryMinutes: z.coerce.number().int().positive(),
  isOpen: z.boolean(),
  lateNightAllowed: z.boolean(),
  prepaidOnlyAfter: z.string().optional().or(z.literal("")),
  maxOrdersPerDay: z.coerce.number().int().positive().optional(),
  isActive: z.boolean(),
});
export type DeliveryZoneFormValues = z.infer<typeof deliveryZoneSchema>;
