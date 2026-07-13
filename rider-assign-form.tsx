"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Rider {
  id: string;
  full_name: string | null;
}

export function RiderAssignForm({ orderId, riders }: { orderId: string; riders: Rider[] }) {
  const router = useRouter();
  const [riderId, setRiderId] = useState<string>("");
  const [assigning, setAssigning] = useState(false);

  async function handleAssign() {
    if (!riderId) return;
    setAssigning(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/assign-rider`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ riderId }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Could not assign rider");
        return;
      }
      toast.success("Rider assigned");
      router.refresh();
    } finally {
      setAssigning(false);
    }
  }

  return (
    <div className="flex gap-2">
      <Select value={riderId} onValueChange={setRiderId}>
        <SelectTrigger className="flex-1"><SelectValue placeholder="Select a rider" /></SelectTrigger>
        <SelectContent>
          {riders.map((r) => (
            <SelectItem key={r.id} value={r.id}>{r.full_name ?? "Unnamed Rider"}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button onClick={handleAssign} disabled={!riderId || assigning}>{assigning ? "Assigning…" : "Assign"}</Button>
    </div>
  );
}
