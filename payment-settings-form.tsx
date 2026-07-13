"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface PaymentConfig {
  esewa: { merchant_id: string; secret_key: string };
  khalti: { public_key: string; secret_key: string };
  fonepay: { merchant_code: string; secret_key: string };
  bank_transfer: { account_name: string; account_number: string; bank_name: string };
}

export function PaymentSettingsForm({ initialConfig }: { initialConfig: PaymentConfig }) {
  const supabase = createClient();
  const [config, setConfig] = useState(initialConfig);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof PaymentConfig>(provider: K, field: keyof PaymentConfig[K], value: string) {
    setConfig((prev) => ({ ...prev, [provider]: { ...prev[provider], [field]: value } }));
  }

  async function handleSave() {
    setSaving(true);
    const { error } = await supabase.from("store_settings").upsert({ key: "secret_payment_config", value: config }, { onConflict: "key" });
    setSaving(false);
    if (error) return toast.error("Could not save payment settings");
    toast.success("Payment settings saved");
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-md border border-gold/30 bg-gold/5 p-4 text-xs text-charcoal/70">
        These credentials are stored server-side only and are never exposed to the storefront or
        API responses sent to customers. Until real credentials are added, all online payments run
        in <Badge variant="gold">mock mode</Badge> for local development (set <code>PAYMENT_MODE=live</code> in
        your environment once ready).
      </div>

      <section className="rounded-lg border border-stone bg-white p-5">
        <h2 className="font-display text-base font-semibold text-forest">eSewa</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><Label>Merchant ID</Label><Input value={config.esewa.merchant_id} onChange={(e) => update("esewa", "merchant_id", e.target.value)} className="mt-1" /></div>
          <div><Label>Secret Key</Label><Input type="password" value={config.esewa.secret_key} onChange={(e) => update("esewa", "secret_key", e.target.value)} className="mt-1" /></div>
        </div>
      </section>

      <section className="rounded-lg border border-stone bg-white p-5">
        <h2 className="font-display text-base font-semibold text-forest">Khalti</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><Label>Public Key</Label><Input value={config.khalti.public_key} onChange={(e) => update("khalti", "public_key", e.target.value)} className="mt-1" /></div>
          <div><Label>Secret Key</Label><Input type="password" value={config.khalti.secret_key} onChange={(e) => update("khalti", "secret_key", e.target.value)} className="mt-1" /></div>
        </div>
      </section>

      <section className="rounded-lg border border-stone bg-white p-5">
        <h2 className="font-display text-base font-semibold text-forest">Fonepay</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><Label>Merchant Code</Label><Input value={config.fonepay.merchant_code} onChange={(e) => update("fonepay", "merchant_code", e.target.value)} className="mt-1" /></div>
          <div><Label>Secret Key</Label><Input type="password" value={config.fonepay.secret_key} onChange={(e) => update("fonepay", "secret_key", e.target.value)} className="mt-1" /></div>
        </div>
      </section>

      <section className="rounded-lg border border-stone bg-white p-5">
        <h2 className="font-display text-base font-semibold text-forest">Bank Transfer</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><Label>Account Name</Label><Input value={config.bank_transfer.account_name} onChange={(e) => update("bank_transfer", "account_name", e.target.value)} className="mt-1" /></div>
          <div><Label>Account Number</Label><Input value={config.bank_transfer.account_number} onChange={(e) => update("bank_transfer", "account_number", e.target.value)} className="mt-1" /></div>
          <div><Label>Bank Name</Label><Input value={config.bank_transfer.bank_name} onChange={(e) => update("bank_transfer", "bank_name", e.target.value)} className="mt-1" /></div>
        </div>
      </section>

      <Button size="lg" className="w-fit" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save Payment Settings"}</Button>
    </div>
  );
}
