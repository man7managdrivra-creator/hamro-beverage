"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ShoppingCart, Receipt, Truck, Package, Tags, Layers, Warehouse,
  Percent, Ticket, Users, Bike, MapPin, Image as ImageIcon, Settings, CreditCard,
  UserCog, BarChart3, History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/storefront/logo";
import type { AppRole } from "@/types/database";

const NAV: { href: string; label: string; icon: React.ElementType; roles: AppRole[] }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["owner", "manager", "cashier", "packer", "viewer"] },
  { href: "/admin/pos", label: "POS Counter", icon: Receipt, roles: ["owner", "manager", "cashier"] },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, roles: ["owner", "manager", "cashier", "packer", "viewer"] },
  { href: "/admin/delivery-board", label: "Delivery Board", icon: Truck, roles: ["owner", "manager", "packer"] },
  { href: "/admin/products", label: "Products", icon: Package, roles: ["owner", "manager", "packer", "viewer"] },
  { href: "/admin/categories", label: "Categories", icon: Layers, roles: ["owner", "manager"] },
  { href: "/admin/brands", label: "Brands", icon: Tags, roles: ["owner", "manager"] },
  { href: "/admin/inventory", label: "Inventory", icon: Warehouse, roles: ["owner", "manager", "packer"] },
  { href: "/admin/inventory/locations", label: "Inventory Locations", icon: MapPin, roles: ["owner", "manager"] },
  { href: "/admin/inventory/transfers", label: "Stock Transfers", icon: Truck, roles: ["owner", "manager", "packer"] },
  { href: "/admin/offers", label: "Offers & Promotions", icon: Percent, roles: ["owner", "manager"] },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket, roles: ["owner", "manager"] },
  { href: "/admin/customers", label: "Customers", icon: Users, roles: ["owner", "manager", "cashier"] },
  { href: "/admin/riders", label: "Riders", icon: Bike, roles: ["owner", "manager"] },
  { href: "/admin/delivery-zones", label: "Delivery Zones", icon: MapPin, roles: ["owner", "manager"] },
  { href: "/admin/homepage-content", label: "Homepage Content", icon: ImageIcon, roles: ["owner", "manager"] },
  { href: "/admin/staff", label: "Staff & Roles", icon: UserCog, roles: ["owner", "manager"] },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, roles: ["owner", "manager"] },
  { href: "/admin/activity-log", label: "Activity Log", icon: History, roles: ["owner", "manager"] },
  { href: "/admin/settings", label: "Store Settings", icon: Settings, roles: ["owner", "manager"] },
  { href: "/admin/settings/payments", label: "Payment Settings", icon: CreditCard, roles: ["owner", "manager"] },
];

export function AdminSidebar({ role }: { role: AppRole }) {
  const pathname = usePathname();
  const items = NAV.filter((item) => item.roles.includes(role));

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-stone bg-white lg:flex">
      <div className="border-b border-stone p-5">
        <Logo />
        <span className="mt-2 block text-xs font-medium uppercase tracking-wide text-charcoal/40">Admin & POS</span>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "mb-0.5 flex items-center gap-2.5 rounded px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-forest text-cream" : "text-charcoal/70 hover:bg-forest/5 hover:text-forest"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-stone p-4">
        <Link href="/" className="text-xs font-medium text-charcoal/50 hover:text-forest">← Back to storefront</Link>
      </div>
    </aside>
  );
}
