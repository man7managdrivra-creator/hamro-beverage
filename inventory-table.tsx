"use client";

import { useState } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StockAdjustmentDialog } from "./stock-adjustment-dialog";
import { TransferStockDialog } from "./transfer-stock-dialog";
import { cn } from "@/lib/utils";

interface Location {
  id: string;
  name: string;
}

interface Row {
  productId: string;
  productName: string;
  sku: string | null;
  threshold: number;
  byLocation: Record<string, { levelId: string; quantity: number; reserved: number }>;
}

export function InventoryTable({ rows, locations }: { rows: Row[]; locations: Location[] }) {
  const [adjustTarget, setAdjustTarget] = useState<{ productId: string; productName: string; locationId: string; locationName: string; quantity: number } | null>(null);
  const [transferTarget, setTransferTarget] = useState<{ productId: string; productName: string } | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-stone bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              {locations.map((loc) => (
                <TableHead key={loc.id} className="text-right">{loc.name}</TableHead>
              ))}
              <TableHead className="text-right">Total</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const total = Object.values(row.byLocation).reduce((sum, l) => sum + l.quantity, 0);
              const low = total <= row.threshold;
              return (
                <TableRow key={row.productId}>
                  <TableCell>
                    <p className="font-medium text-charcoal">{row.productName}</p>
                    <p className="text-xs text-charcoal/50">{row.sku ?? "No SKU"}</p>
                  </TableCell>
                  {locations.map((loc) => {
                    const entry = row.byLocation[loc.id];
                    return (
                      <TableCell key={loc.id} className="text-right">
                        <button
                          onClick={() => setAdjustTarget({ productId: row.productId, productName: row.productName, locationId: loc.id, locationName: loc.name, quantity: entry?.quantity ?? 0 })}
                          className="rounded px-2 py-1 hover:bg-forest/5"
                        >
                          {entry?.quantity ?? 0}
                          {entry?.reserved ? <span className="ml-1 text-xs text-charcoal/40">({entry.reserved} held)</span> : null}
                        </button>
                      </TableCell>
                    );
                  })}
                  <TableCell className={cn("text-right font-semibold", low && "text-error")}>{total}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" onClick={() => setTransferTarget({ productId: row.productId, productName: row.productName })}>
                      Transfer
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {adjustTarget && (
        <StockAdjustmentDialog
          open={!!adjustTarget}
          onOpenChange={(v) => !v && setAdjustTarget(null)}
          target={adjustTarget}
        />
      )}
      {transferTarget && (
        <TransferStockDialog
          open={!!transferTarget}
          onOpenChange={(v) => !v && setTransferTarget(null)}
          productId={transferTarget.productId}
          productName={transferTarget.productName}
          locations={locations}
        />
      )}
    </>
  );
}
