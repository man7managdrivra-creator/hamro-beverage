import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/storefront/logo";
import { LogoutButton } from "@/components/storefront/logout-button";

export default async function RiderLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/rider");

  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (!roleRow || !["rider", "owner", "manager"].includes(roleRow.role)) redirect("/");

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stone bg-white px-4 py-3">
        <Logo />
        <LogoutButton />
      </header>
      <main className="mx-auto max-w-lg p-4">{children}</main>
    </div>
  );
}
