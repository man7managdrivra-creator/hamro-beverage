import Link from "next/link";
import type { Category } from "@/types/database";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {categories.map((cat) => (
        <Link
          key={cat.id}
          href={`/category/${cat.slug}`}
          className="group flex flex-col items-center gap-2.5 rounded-lg border border-stone bg-white p-4 text-center shadow-card transition-all hover:-translate-y-0.5 hover:shadow-lift"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest/5 text-lg font-display font-bold text-forest transition-colors group-hover:bg-gold/15 group-hover:text-gold-dark">
            {cat.name.charAt(0)}
          </div>
          <span className="text-xs font-medium text-charcoal sm:text-sm">{cat.name}</span>
        </Link>
      ))}
    </div>
  );
}
