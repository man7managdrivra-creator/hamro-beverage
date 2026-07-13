import { z } from "zod";

export const productFormSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  slug: z.string().min(2, "Slug is required"),
  sku: z.string().optional().or(z.literal("")),
  barcode: z.string().optional().or(z.literal("")),
  brandId: z.string().uuid().optional().or(z.literal("")),
  categoryId: z.string().uuid("Select a category"),
  description: z.string().optional().or(z.literal("")),
  tastingNotes: z.string().optional().or(z.literal("")),
  countryOfOrigin: z.string().optional().or(z.literal("")),
  bottleSizeMl: z.coerce.number().int().positive().optional(),
  abvPercentage: z.coerce.number().min(0).max(100).optional(),
  mrp: z.coerce.number().nonnegative("MRP must be 0 or more"),
  sellingPrice: z.coerce.number().nonnegative("Selling price must be 0 or more"),
  costPrice: z.coerce.number().nonnegative().optional(),
  isPremium: z.boolean().default(false),
  isLimited: z.boolean().default(false),
  status: z.enum(["draft", "published", "unpublished", "hidden", "archived", "out_of_stock"]),
  lowStockThreshold: z.coerce.number().int().nonnegative().default(5),
  allowNegativeStock: z.boolean().default(false),
});
export type ProductFormValues = z.infer<typeof productFormSchema>;
