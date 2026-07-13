import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().min(2, "Enter your full name"),
  phone: z.string().regex(/^9\d{9}$/, "Enter a valid 10-digit Nepal mobile number"),
  altPhone: z.string().regex(/^9\d{9}$/, "Enter a valid 10-digit number").optional().or(z.literal("")),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  recipientName: z.string().min(2, "Enter the recipient's name"),
  recipientPhone: z.string().regex(/^9\d{9}$/, "Enter a valid 10-digit Nepal mobile number"),
  zoneId: z.string().uuid("Select a delivery zone"),
  fullAddress: z.string().min(5, "Enter your delivery address"),
  landmark: z.string().optional().or(z.literal("")),
  buildingName: z.string().optional().or(z.literal("")),
  floorApartment: z.string().optional().or(z.literal("")),
  mapLink: z.string().url("Enter a valid map link").optional().or(z.literal("")),
  deliveryInstructions: z.string().max(300).optional().or(z.literal("")),
  preferredDeliveryTime: z.string().optional().or(z.literal("")),
  callBeforeDelivery: z.boolean().default(false),
  ageConfirmed: z.literal(true, {
    errorMap: () => ({ message: "You must confirm you are 18 or older to place this order" }),
  }),
  recipientAgeConfirmed: z.literal(true, {
    errorMap: () => ({ message: "You must confirm the recipient is 18 or older" }),
  }),
  paymentMethod: z.enum(["cod", "qr_manual", "esewa", "khalti", "fonepay", "bank_transfer", "mock"]),
  couponCode: z.string().optional().or(z.literal("")),
  orderNotes: z.string().max(500).optional().or(z.literal("")),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
