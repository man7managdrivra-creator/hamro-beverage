"use client";

import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { GUEST_CART_STORAGE_KEY } from "@/lib/constants";
import { vibrate } from "@/lib/utils";
import { toast } from "sonner";

export interface CartLine {
  productId: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  unitPrice: number;
  mrp: number;
  quantity: number;
  bottleSizeMl: number | null;
  maxQuantity?: number;
}

interface CartContextValue {
  lines: CartLine[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  addItem: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readGuestCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(lines: CartLine[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(lines));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const supabase = useMemo(() => createClient(), []);

  // Determine session, then hydrate cart from Supabase (logged in) or
  // localStorage (guest).
  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const { data } = await supabase.auth.getSession();
      const uid = data.session?.user.id ?? null;
      if (!mounted) return;
      setUserId(uid);

      if (uid) {
        const { data: cart } = await supabase
          .from("carts")
          .select("id, cart_items(*, products(name, slug, selling_price, mrp, bottle_size_ml, product_images(url, is_primary)))")
          .eq("customer_id", uid)
          .eq("status", "active")
          .maybeSingle();

        // @ts-expect-error — shape depends on hand-maintained partial types
        const items = (cart?.cart_items ?? []) as any[];
        setLines(
          items.map((item) => ({
            productId: item.product_id,
            name: item.products?.name ?? "Product",
            slug: item.products?.slug ?? "",
            imageUrl: item.products?.product_images?.find((i: any) => i.is_primary)?.url ?? null,
            unitPrice: Number(item.unit_price),
            mrp: Number(item.products?.mrp ?? item.unit_price),
            quantity: item.quantity,
            bottleSizeMl: item.products?.bottle_size_ml ?? null,
          }))
        );
      } else {
        setLines(readGuestCart());
      }
      setIsLoading(false);
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, [supabase]);

  // Persist guest cart to localStorage whenever it changes.
  useEffect(() => {
    if (!userId && !isLoading) writeGuestCart(lines);
  }, [lines, userId, isLoading]);

  const persistLoggedInLine = useCallback(
    async (line: CartLine) => {
      if (!userId) return;
      let { data: cart } = await supabase
        .from("carts")
        .select("id")
        .eq("customer_id", userId)
        .eq("status", "active")
        .maybeSingle();

      if (!cart) {
        const { data: newCart } = await supabase
          .from("carts")
          .insert({ customer_id: userId, status: "active" })
          .select("id")
          .single();
        cart = newCart;
      }
      if (!cart) return;

      await supabase.from("cart_items").upsert(
        {
          cart_id: cart.id,
          product_id: line.productId,
          quantity: line.quantity,
          unit_price: line.unitPrice,
        },
        { onConflict: "cart_id,product_id,variant_id" }
      );
    },
    [supabase, userId]
  );

  const addItem: CartContextValue["addItem"] = useCallback(
    (line, quantity = 1) => {
      setLines((prev) => {
        const existing = prev.find((l) => l.productId === line.productId);
        const next = existing
          ? prev.map((l) => (l.productId === line.productId ? { ...l, quantity: l.quantity + quantity } : l))
          : [...prev, { ...line, quantity }];

        const updatedLine = next.find((l) => l.productId === line.productId)!;
        void persistLoggedInLine(updatedLine);
        return next;
      });
      vibrate(12);
      toast.success(`Added ${line.name} to cart`);
    },
    [persistLoggedInLine]
  );

  const updateQuantity: CartContextValue["updateQuantity"] = useCallback(
    (productId, quantity) => {
      setLines((prev) => {
        const next = quantity <= 0 ? prev.filter((l) => l.productId !== productId) : prev.map((l) => (l.productId === productId ? { ...l, quantity } : l));
        const updated = next.find((l) => l.productId === productId);
        if (updated) void persistLoggedInLine(updated);
        else if (userId) void supabase.from("cart_items").delete().eq("product_id", productId);
        return next;
      });
    },
    [persistLoggedInLine, supabase, userId]
  );

  const removeItem: CartContextValue["removeItem"] = useCallback(
    (productId) => {
      updateQuantity(productId, 0);
    },
    [updateQuantity]
  );

  const clearCart = useCallback(() => {
    setLines([]);
    if (userId) {
      void supabase
        .from("carts")
        .update({ status: "converted" })
        .eq("customer_id", userId)
        .eq("status", "active");
    } else {
      writeGuestCart([]);
    }
  }, [supabase, userId]);

  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);

  return (
    <CartContext.Provider value={{ lines, itemCount, subtotal, isLoading, addItem, updateQuantity, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
