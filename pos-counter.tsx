"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search, Barcode, Plus, Minus, X, PauseCircle, PlayCircle, Printer } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { EndShiftDialog } from "./end-shift-dialog";
import { createClient } from "@/lib/supabase/client";
import { formatNPR, vibrate } from "@/lib/utils";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { toast } from "sonner";

export interface PosProduct {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  sellingPrice: number;
  categoryId: string | null;
  imageUrl: string | null;
  availableQty: number;
}

interface CartLine {
  productId: string;
  name: string;
  price: number;
  qty: number;
  imageUrl: string | null;
  maxQty: number;
}

interface HeldSale {
  id: string;
  lines: CartLine[];
  customerName: string;
  customerPhone: string;
  label: string;
}

export function PosCounter({
  products,
  categories,
  sessionId,
  role,
}: {
  products: PosProduct[];
  categories: { id: string; name: string }[];
  sessionId: string;
  role: string;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [barcodeInput, setBarcodeInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [amountTendered, setAmountTendered] = useState("");
  const [voidTarget, setVoidTarget] = useState<CartLine | null>(null);
  const [voidReason, setVoidReason] = useState("");
  const [checkingOut, setCheckingOut] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = !activeCategory || p.categoryId === activeCategory;
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase()) ||
        p.barcode?.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, search, activeCategory]);

  const subtotal = cart.reduce((sum, l) => sum + l.price * l.qty, 0);
  const maxCashierDiscount = subtotal * 0.1;
  const discountAllowed = role === "cashier" ? Math.min(discount, maxCashierDiscount) : discount;
  const total = Math.max(0, subtotal - discountAllowed);
  const tendered = Number(amountTendered) || 0;
  const change = paymentMethod === "cod" && tendered > total ? tendered - total : 0;

  function addToCart(product: PosProduct) {
    setCart((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        if (existing.qty >= product.availableQty && !product.availableQty) return prev;
        return prev.map((l) => (l.productId === product.id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { productId: product.id, name: product.name, price: product.sellingPrice, qty: 1, imageUrl: product.imageUrl, maxQty: product.availableQty }];
    });
    vibrate(10);
  }

  function handleBarcodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    const match = products.find((p) => p.barcode === barcodeInput.trim() || p.sku === barcodeInput.trim());
    if (match) {
      addToCart(match);
      toast.success(`Added ${match.name}`);
    } else {
      toast.error("No product matches that barcode/SKU");
    }
    setBarcodeInput("");
  }

  function updateQty(productId: string, qty: number) {
    setCart((prev) => (qty <= 0 ? prev.filter((l) => l.productId !== productId) : prev.map((l) => (l.productId === productId ? { ...l, qty } : l))));
  }

  function confirmVoid() {
    if (!voidTarget) return;
    setCart((prev) => prev.filter((l) => l.productId !== voidTarget.productId));
    toast.success(`Voided ${voidTarget.name} — ${voidReason || "no reason given"}`);
    setVoidTarget(null);
    setVoidReason("");
  }

  function holdSale() {
    if (cart.length === 0) return;
    setHeldSales((prev) => [...prev, { id: crypto.randomUUID(), lines: cart, customerName, customerPhone, label: `Sale · ${cart.length} item(s)` }]);
    setCart([]);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerId(null);
    toast.success("Sale held");
  }

  function resumeSale(sale: HeldSale) {
    setCart(sale.lines);
    setCustomerName(sale.customerName);
    setCustomerPhone(sale.customerPhone);
    setHeldSales((prev) => prev.filter((s) => s.id !== sale.id));
  }

  async function lookupCustomer() {
    if (!customerPhone) return;
    const { data } = await supabase.from("profiles").select("id, full_name, phone").eq("phone", customerPhone).maybeSingle();
    if (data) {
      setCustomerId(data.id);
      setCustomerName(data.full_name ?? "");
      toast.success(`Found customer: ${data.full_name}`);
    } else {
      toast.info("No account found — this will be recorded as a walk-in sale");
      setCustomerId(null);
    }
  }

  async function handleCheckout() {
    if (cart.length === 0) return;
    setCheckingOut(true);
    try {
      const res = await fetch("/api/pos/transaction", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          customerId: customerId ?? undefined,
          customerName: customerName || "Walk-in Customer",
          customerPhone: customerPhone || undefined,
          lines: cart.map((l) => ({ productId: l.productId, quantity: l.qty })),
          discountAmount: discountAllowed,
          paymentMethod,
          amountTendered: paymentMethod === "cod" ? tendered : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not complete sale");
        return;
      }
      vibrate([15, 40, 15]);
      toast.success(`Sale complete — Receipt ${data.receiptNumber}`);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setCustomerId(null);
      setDiscount(0);
      setAmountTendered("");
      window.open(`/admin/pos/receipt/${data.orderId}`, "_blank");
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <form onSubmit={handleBarcodeSubmit} className="flex flex-1 min-w-[220px] gap-2">
            <div className="relative flex-1">
              <Barcode className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
              <Input value={barcodeInput} onChange={(e) => setBarcodeInput(e.target.value)} placeholder="Scan barcode or enter SKU…" className="pl-9" autoFocus />
            </div>
          </form>
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal/40" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, SKU, brand…" className="pl-9" />
          </div>
          <Button type="button" variant="outline" onClick={() => toast.info("Cash drawer opened (requires hardware integration)")}>
            Open Drawer
          </Button>
          <EndShiftDialog sessionId={sessionId} />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setActiveCategory(null)} className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium ${!activeCategory ? "border-forest bg-forest text-cream" : "border-stone text-charcoal/70"}`}>
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium ${activeCategory === cat.id ? "border-forest bg-forest text-cream" : "border-stone text-charcoal/70"}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {heldSales.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {heldSales.map((sale) => (
              <button key={sale.id} onClick={() => resumeSale(sale)} className="flex items-center gap-1.5 rounded-md border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold-dark">
                <PlayCircle className="h-3.5 w-3.5" /> Resume {sale.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => addToCart(product)}
              disabled={product.availableQty <= 0}
              className="flex flex-col rounded-lg border border-stone bg-white p-3 text-left transition-shadow hover:shadow-lift disabled:opacity-40"
            >
              <div className="relative mb-2 aspect-square w-full overflow-hidden rounded bg-stone/40">
                {product.imageUrl && <Image src={product.imageUrl} alt="" fill className="object-cover" />}
              </div>
              <p className="line-clamp-2 text-xs font-medium text-charcoal">{product.name}</p>
              <p className="mt-1 font-display text-sm font-bold text-forest">{formatNPR(product.sellingPrice)}</p>
              <p className="text-[10px] text-charcoal/40">{product.availableQty > 0 ? `${product.availableQty} in stock` : "Out of stock"}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-fit flex-col gap-4 rounded-lg border border-stone bg-white p-4 lg:sticky lg:top-20">
        <div className="flex gap-2">
          <Input placeholder="Customer phone (optional)" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
          <Button type="button" variant="outline" size="sm" onClick={lookupCustomer}>Find</Button>
        </div>
        <Input placeholder="Customer name (optional — walk-in if blank)" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />

        <Separator />

        <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
          {cart.length === 0 ? (
            <p className="py-6 text-center text-sm text-charcoal/40">Cart is empty — scan or tap a product</p>
          ) : (
            cart.map((line) => (
              <div key={line.productId} className="flex items-center gap-2">
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm font-medium text-charcoal">{line.name}</p>
                  <p className="text-xs text-charcoal/50">{formatNPR(line.price)} each</p>
                </div>
                <button onClick={() => updateQty(line.productId, line.qty - 1)} className="rounded p-1 hover:bg-forest/5"><Minus className="h-3.5 w-3.5" /></button>
                <span className="w-5 text-center text-sm">{line.qty}</span>
                <button onClick={() => updateQty(line.productId, line.qty + 1)} className="rounded p-1 hover:bg-forest/5"><Plus className="h-3.5 w-3.5" /></button>
                <span className="w-16 text-right text-sm font-medium">{formatNPR(line.price * line.qty)}</span>
                <button onClick={() => setVoidTarget(line)} className="rounded p-1 text-error/60 hover:bg-error/5"><X className="h-3.5 w-3.5" /></button>
              </div>
            ))
          )}
        </div>

        <Separator />

        <div className="flex items-center gap-2">
          <Label className="shrink-0 text-xs">Discount (NPR)</Label>
          <Input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="h-8" />
        </div>
        {role === "cashier" && discount > maxCashierDiscount && (
          <p className="text-xs text-error">Cashier discounts are capped at 10% of subtotal ({formatNPR(maxCashierDiscount)}) — a manager can override.</p>
        )}

        <div className="flex justify-between text-sm"><span className="text-charcoal/60">Subtotal</span><span>{formatNPR(subtotal)}</span></div>
        <div className="flex justify-between text-sm"><span className="text-charcoal/60">Discount</span><span>-{formatNPR(discountAllowed)}</span></div>
        <div className="flex justify-between font-display text-base font-bold text-forest"><span>Total</span><span>{formatNPR(total)}</span></div>

        <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-2 gap-2">
          {Object.entries(PAYMENT_METHOD_LABELS).filter(([k]) => k !== "mock").map(([value, label]) => (
            <label key={value} className="flex items-center gap-2 rounded-md border border-stone p-2 text-xs has-[:checked]:border-forest has-[:checked]:bg-forest/5">
              <RadioGroupItem value={value} className="h-4 w-4" /> {label}
            </label>
          ))}
        </RadioGroup>

        {paymentMethod === "cod" && (
          <div className="flex items-center gap-2">
            <Label className="shrink-0 text-xs">Cash Tendered</Label>
            <Input type="number" value={amountTendered} onChange={(e) => setAmountTendered(e.target.value)} className="h-8" />
            {change > 0 && <Badge variant="success">Change: {formatNPR(change)}</Badge>}
          </div>
        )}

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={holdSale} disabled={cart.length === 0}>
            <PauseCircle className="mr-1.5 h-4 w-4" /> Hold Sale
          </Button>
          <Button className="flex-1" onClick={handleCheckout} disabled={cart.length === 0 || checkingOut}>
            <Printer className="mr-1.5 h-4 w-4" /> {checkingOut ? "Processing…" : `Charge ${formatNPR(total)}`}
          </Button>
        </div>
      </div>

      <Dialog open={!!voidTarget} onOpenChange={(v) => !v && setVoidTarget(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Void {voidTarget?.name}</DialogTitle></DialogHeader>
          <Label>Reason</Label>
          <Input value={voidReason} onChange={(e) => setVoidReason(e.target.value)} placeholder="e.g. Customer changed mind" />
          <DialogFooter><Button variant="destructive" onClick={confirmVoid}>Confirm Void</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
