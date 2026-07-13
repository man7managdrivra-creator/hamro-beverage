import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types/database";

export interface ProductFilters {
  categorySlug?: string;
  search?: string;
  brandIds?: string[];
  minPrice?: number;
  maxPrice?: number;
  premiumOnly?: boolean;
  limitedOnly?: boolean;
  inStockOnly?: boolean;
  discountedOnly?: boolean;
  sort?: "price_asc" | "price_desc" | "newest" | "best_selling" | "discounted";
  page?: number;
  pageSize?: number;
}

export interface ProductListResult {
  products: Product[];
  total: number;
}

const HOME_DELIVERY_LOCATION_NAME = "Home Delivery Stock";

export async function getPublishedProducts(filters: ProductFilters = {}): Promise<ProductListResult> {
  const supabase = await createClient();
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? 24;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("products")
    .select("*, brand:brands(*), category:categories(*), product_images(*)", { count: "exact" })
    .eq("status", "published")
    .eq("is_archived", false);

  if (filters.categorySlug) {
    const { data: category } = await supabase.from("categories").select("id").eq("slug", filters.categorySlug).maybeSingle();
    if (category) query = query.eq("category_id", category.id);
  }
  if (filters.search) {
    query = query.ilike("name", `%${filters.search}%`);
  }
  if (filters.brandIds?.length) {
    query = query.in("brand_id", filters.brandIds);
  }
  if (filters.minPrice != null) query = query.gte("selling_price", filters.minPrice);
  if (filters.maxPrice != null) query = query.lte("selling_price", filters.maxPrice);
  if (filters.premiumOnly) query = query.eq("is_premium", true);
  if (filters.limitedOnly) query = query.eq("is_limited", true);

  switch (filters.sort) {
    case "price_asc":
      query = query.order("selling_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("selling_price", { ascending: false });
      break;
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  query = query.range(from, to);

  const { data, count } = await query;
  let products = (data ?? []) as Product[];

  if (filters.discountedOnly) {
    products = products.filter((p) => p.selling_price < p.mrp);
  }

  return { products, total: count ?? products.length };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, brand:brands(*), category:categories(*), product_images(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data as Product | null;
}

export async function getRelatedProducts(categoryId: string | null, excludeId: string, limit = 6): Promise<Product[]> {
  if (!categoryId) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, brand:brands(*), product_images(*)")
    .eq("category_id", categoryId)
    .eq("status", "published")
    .neq("id", excludeId)
    .limit(limit);
  return (data ?? []) as Product[];
}

export async function getAvailableQuantity(productId: string): Promise<number> {
  const supabase = await createClient();
  const { data: location } = await supabase
    .from("inventory_locations")
    .select("id")
    .eq("name", HOME_DELIVERY_LOCATION_NAME)
    .maybeSingle();
  if (!location) return 0;

  const { data } = await supabase
    .from("inventory_levels")
    .select("quantity, reserved_quantity")
    .eq("product_id", productId)
    .eq("location_id", location.id)
    .maybeSingle();

  if (!data) return 0;
  return Math.max(0, data.quantity - data.reserved_quantity);
}

export async function searchProducts(term: string, limit = 20): Promise<Product[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, brand:brands(*), product_images(*)")
    .eq("status", "published")
    .ilike("name", `%${term}%`)
    .limit(limit);
  return (data ?? []) as Product[];
}
