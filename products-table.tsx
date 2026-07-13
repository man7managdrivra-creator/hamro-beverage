"use client";

import Link from "next/link";
import Image from "next/image";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "./data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatNPR } from "@/lib/utils";

export interface AdminProductRow {
  id: string;
  name: string;
  sku: string | null;
  status: string;
  selling_price: number;
  mrp: number;
  totalStock: number;
  low_stock_threshold: number;
  imageUrl: string | null;
  brandName: string | null;
  categoryName: string | null;
}

const STATUS_VARIANT: Record<string, "default" | "gold" | "success" | "error" | "outline"> = {
  draft: "outline",
  published: "success",
  unpublished: "outline",
  hidden: "outline",
  archived: "error",
  out_of_stock: "error",
};

const columns: ColumnDef<AdminProductRow>[] = [
  {
    accessorKey: "name",
    header: "Product",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-stone/40">
          {row.original.imageUrl && <Image src={row.original.imageUrl} alt="" fill className="object-cover" />}
        </div>
        <div>
          <Link href={`/admin/products/${row.original.id}`} className="font-medium text-charcoal hover:text-forest">
            {row.original.name}
          </Link>
          <p className="text-xs text-charcoal/50">{row.original.sku ?? "No SKU"}</p>
        </div>
      </div>
    ),
  },
  { accessorKey: "brandName", header: "Brand" },
  { accessorKey: "categoryName", header: "Category" },
  {
    accessorKey: "selling_price",
    header: "Price",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{formatNPR(row.original.selling_price)}</p>
        {row.original.selling_price < row.original.mrp && <p className="text-xs text-charcoal/40 line-through">{formatNPR(row.original.mrp)}</p>}
      </div>
    ),
  },
  {
    accessorKey: "totalStock",
    header: "Stock",
    cell: ({ row }) => (
      <span className={row.original.totalStock <= row.original.low_stock_threshold ? "font-medium text-error" : ""}>
        {row.original.totalStock}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Badge variant={STATUS_VARIANT[row.original.status] ?? "outline"}>{row.original.status.replace(/_/g, " ")}</Badge>,
  },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/admin/products/${row.original.id}`}>Edit</Link>
      </Button>
    ),
  },
];

export function ProductsTable({ products }: { products: AdminProductRow[] }) {
  return <DataTable columns={columns} data={products} searchPlaceholder="Search products…" />;
}
