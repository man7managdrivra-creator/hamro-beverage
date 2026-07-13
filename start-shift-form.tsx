"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function StartShiftForm() {
  const router = useRouter();
  const [openingCash, setOpeningCash] = useState("0");
  const [starting, setStarting] = useState(false);

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setStarting(true);
    try {
      const res = await fetch("/api/pos/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ openingCash: Number(openingCash) }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Could not start shift");
        return;
      }
      toast.success("Shift started");
      router.refresh();
    } finally {
      setStarting(false);
    }
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border border-stone bg-white p-6 text-center">
        <h1 className="font-display text-xl font-bold text-forest">Start Your Shift</h1>
        <p className="mt-1 text-sm text-charcoal/60">Enter your opening cash drawer amount to begin.</p>
        <form onSubmit={handleStart} className="mt-5 flex flex-col gap-3 text-left">
          <div>
            <Label>Opening Cash (NPR)</Label>
            <Input type="number" value={openingCash} onChange={(e) => setOpeningCash(e.target.value)} className="mt-1" min={0} />
          </div>
          <Button type="submit" size="lg" disabled={starting}>{starting ? "Starting…" : "Start Shift"}</Button>
        </form>
      </div>
    </div>
  );
}
