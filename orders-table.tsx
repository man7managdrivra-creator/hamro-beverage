"use client";

import Link from "next/link";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "./data-table";
import { OrderStatusBadge } from "./order-status-badge";
import { Badge } from "@/components/ui/badge";
import { formatNPR } from "@/lib/utils";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";

export interface AdminOrderRow {
  id: string;
  order_number: string;
  recipient_name: string;
  recipient_phone: string;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  status: string;
  source: string;
  created_at: string;
}

const columns: ColumnDef<AdminOrderRow>[] = [
  {
    accessorKey: "order_number",
    header: "Order #",
    cell: ({ row }) => (
      <Link href={`/admin/orders/${row.original.id}`} className="font-medium text-forest hover:underline">
        {row.original.order_number}
      </Link>
    ),
  },
  { accessorKey: "recipient_name", header: "Customer" },
  { accessorKey: "recipient_phone", header: "Phone" },
  {
    accessorKey: "total_amount",
    header: "Total",
    cell: ({ row }) => formatNPR(row.original.total_amount),
  },
  {
    accessorKey: "payment_method",
    header: "Payment",
    cell: ({ row }) => PAYMENT_METHOD_LABELS[row.original.payment_method] ?? row.original.payment_method,
  },
  {
    accessorKey: "source",
    header: "Source",
    cell: ({ row }) => <Badge variant="outline">{row.original.source.toUpperCase()}</Badge>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <OrderStatusBadge status={row.original.status} />,
  },
  {
    accessorKey: "created_at",
    header: "Placed",
    cell: ({ row }) => new Date(row.original.created_at).toLocaleString(),
  },
];

export function OrdersTable({ orders }: { orders: AdminOrderRow[] }) {
  return <DataTable columns={columns} data={orders} searchPlaceholder="Search by name, phone, or order #…" />;
}
