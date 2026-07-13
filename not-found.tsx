import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 text-center">
      <span className="font-display text-6xl font-extrabold text-forest">404</span>
      <h1 className="mt-3 font-display text-xl font-bold text-charcoal">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-charcoal/60">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Button className="mt-6" asChild>
        <Link href="/">Back to Home</Link>
      </Button>
    </div>
  );
}
