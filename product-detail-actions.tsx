"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Heart, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "./quantity-stepper";
import { useCart } from "@/lib/cart/cart-context";
import { lowStockMessage } from "@/lib/business-rules";
import { toast } from "sonner";
import type { Product } from "@/types/database";
import { recordRecentlyViewed } from "./recently-viewed-section";

export function ProductDetailActions({ product, availableQuantity, imageUrl }: { product: Product; availableQuantity: number; imageUrl: string }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const outOfStock = availableQuantity <= 0;
  const stockNote = lowStockMessage(availableQuantity, product.low_stock_threshold);

  useEffect(() => {
    recordRecentlyViewed({ id: product.id, name: product.name, slug: product.slug, image: imageUrl, price: product.selling_price });
  }, [product, imageUrl]);

  function addToCart() {
    addItem(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        imageUrl,
        unitPrice: product.selling_price,
        mrp: product.mrp,
        bottleSizeMl: product.bottle_size_ml,
      },
      quantity
    );
  }

  function buyNow() {
    addToCart();
    router.push("/checkout");
  }

  function share() {
    if (navigator.share) {
      navigator.share({ title: product.name, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {stockNote && <p className="text-sm font-medium text-gold-dark">{stockNote}</p>}
      {outOfStock && <p className="text-sm font-medium text-error">This item is currently out of stock.</p>}

      <div className="flex items-center gap-3">
        <QuantityStepper quantity={quantity} onChange={setQuantity} max={Math.max(1, availableQuantity)} />
        <Button variant="ghost" size="icon" onClick={share} aria-label="Share">
          <Share2 className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Add to wishlist">
          <Heart className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button size="lg" variant="outline" className="flex-1" disabled={outOfStock} onClick={addToCart}>
          Add to Cart
        </Button>
        <Button size="lg" className="flex-1" disabled={outOfStock} onClick={buyNow}>
          Buy Now
        </Button>
      </div>
    </div>
  );
}
