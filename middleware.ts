import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const STAFF_ROLES_BY_PATH: { prefix: string; roles: string[] }[] = [
  { prefix: "/admin/settings", roles: ["owner", "manager"] },
  { prefix: "/admin/staff", roles: ["owner", "manager"] },
  { prefix: "/admin/reports", roles: ["owner", "manager"] },
  { prefix: "/admin", roles: ["owner", "manager", "cashier", "packer", "viewer"] },
  { prefix: "/rider", roles: ["rider", "owner", "manager"] },
];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const rule = STAFF_ROLES_BY_PATH.find((r) => path.startsWith(r.prefix));

  if (rule) {
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirectTo", path);
      return NextResponse.redirect(loginUrl);
    }

    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!roleRow || !rule.roles.includes(roleRow.role)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/rider/:path*", "/account/:path*"],
};
