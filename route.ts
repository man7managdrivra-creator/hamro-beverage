import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(6),
  password: z.string().min(6),
  role: z.enum(["owner", "manager", "cashier", "packer", "viewer", "rider"]),
});

export async function POST(request: Request) {
  const userSupabase = await createClient();
  const {
    data: { user },
  } = await userSupabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { data: roleRow } = await userSupabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (!roleRow || !["owner", "manager"].includes(roleRow.role)) {
    return NextResponse.json({ error: "Only owners or managers can add staff" }, { status: 403 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid staff details", details: parsed.error.flatten() }, { status: 400 });
  const { fullName, email, phone, password, role } = parsed.data;

  // Only owners may create another owner — prevents privilege escalation by a manager.
  if (role === "owner" && roleRow.role !== "owner") {
    return NextResponse.json({ error: "Only an owner can create another owner account" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, phone },
  });

  if (createError || !created.user) {
    return NextResponse.json({ error: createError?.message ?? "Could not create staff account" }, { status: 500 });
  }

  const newUserId = created.user.id;

  // The `handle_new_user` trigger already created a profile + default
  // 'customer' role — replace with the correct staff role here.
  await admin.from("user_roles").delete().eq("user_id", newUserId).eq("role", "customer");
  await admin.from("user_roles").insert({ user_id: newUserId, role });

  if (role === "rider") {
    await admin.from("riders").insert({ id: newUserId, phone });
  } else {
    await admin.from("staff_members").insert({ id: newUserId, role });
  }

  await admin.from("activity_logs").insert({
    actor_id: user.id,
    actor_role: roleRow.role,
    action: "staff.create",
    entity_type: "profile",
    entity_id: newUserId,
    metadata: { role, email },
  });

  return NextResponse.json({ success: true, userId: newUserId });
}
