import { createClient } from "@/lib/supabase/server";

export interface DashboardStats {
  todayRevenue: number;
  todayOrders: number;
  onlineSales: number;
  posSales: number;
  cashPayments: number;
  digitalPayments: number;
  pendingOrders: number;
  needingRider: number;
  lowStockCount: number;
  codPendingAmount: number;
  activeOffers: number;
  inventoryValue: number;
  bestSellers: { name: string; quantity: number }[];
  topCategories: { name: string; quantity: number }[];
  salesByDay: { date: string; revenue: number }[];
  recentActivity: { id: string; action: string; entity_type: string; created_at: string }[];
}

const PENDING_STATUSES = ["new_order", "confirmed", "payment_submitted"];
const NEEDS_RIDER_STATUSES = ["packing", "ready_for_pickup"];

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    { data: todayOrders },
    { data: weekOrders },
    { count: pendingOrdersCount },
    { count: needsRiderCount },
    { data: lowStock },
    { count: activeOffersCount },
    { data: orderItemsRecent },
    { data: activity },
    { data: inventoryLevels },
  ] = await Promise.all([
    supabase.from("orders").select("total_amount, source, payment_method").gte("created_at", todayStart.toISOString()),
    supabase.from("orders").select("total_amount, created_at").gte("created_at", sevenDaysAgo.toISOString()),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", PENDING_STATUSES),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", NEEDS_RIDER_STATUSES),
    supabase.from("inventory_levels").select("product_id, quantity, products(low_stock_threshold, name)").lte("quantity", 1000),
    supabase.from("promotions").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("order_items")
      .select("product_name_snapshot, quantity, orders!inner(created_at, status)")
      .gte("orders.created_at", sevenDaysAgo.toISOString()),
    supabase.from("activity_logs").select("id, action, entity_type, created_at").order("created_at", { ascending: false }).limit(8),
    supabase.from("inventory_levels").select("quantity, products(cost_price)"),
  ]);

  const todayRevenue = (todayOrders ?? []).reduce((sum, o) => sum + Number(o.total_amount), 0);
  const onlineSales = (todayOrders ?? []).filter((o) => o.source === "online").length;
  const posSales = (todayOrders ?? []).filter((o) => o.source === "pos").length;
  const cashPayments = (todayOrders ?? []).filter((o) => o.payment_method === "cod").length;
  const digitalPayments = (todayOrders ?? []).length - cashPayments;
  const codPendingAmount = (todayOrders ?? []).filter((o) => o.payment_method === "cod").reduce((sum, o) => sum + Number(o.total_amount), 0);

  const lowStockRows = (lowStock ?? []) as unknown as { product_id: string; quantity: number; products: { low_stock_threshold: number; name: string } | null }[];
  const lowStockCount = lowStockRows.filter((r) => r.products && r.quantity <= r.products.low_stock_threshold).length;

  const inventoryValue = (inventoryLevels as unknown as { quantity: number; products: { cost_price: number } | null }[] | null ?? []).reduce(
    (sum, row) => sum + row.quantity * Number(row.products?.cost_price ?? 0),
    0
  );

  const bestSellerMap = new Map<string, number>();
  for (const item of (orderItemsRecent ?? []) as unknown as { product_name_snapshot: string; quantity: number }[]) {
    bestSellerMap.set(item.product_name_snapshot, (bestSellerMap.get(item.product_name_snapshot) ?? 0) + item.quantity);
  }
  const bestSellers = Array.from(bestSellerMap.entries())
    .map(([name, quantity]) => ({ name, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  const salesByDayMap = new Map<string, number>();
  for (const o of weekOrders ?? []) {
    const day = new Date(o.created_at).toLocaleDateString("en-US", { weekday: "short" });
    salesByDayMap.set(day, (salesByDayMap.get(day) ?? 0) + Number(o.total_amount));
  }
  const salesByDay = Array.from(salesByDayMap.entries()).map(([date, revenue]) => ({ date, revenue }));

  return {
    todayRevenue,
    todayOrders: (todayOrders ?? []).length,
    onlineSales,
    posSales,
    cashPayments,
    digitalPayments,
    pendingOrders: pendingOrdersCount ?? 0,
    needingRider: needsRiderCount ?? 0,
    lowStockCount,
    codPendingAmount,
    activeOffers: activeOffersCount ?? 0,
    inventoryValue,
    bestSellers,
    topCategories: [],
    salesByDay,
    recentActivity: activity ?? [],
  };
}
