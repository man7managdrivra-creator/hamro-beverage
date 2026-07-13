"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { STAFF_ROLE_LABELS } from "@/lib/constants";
import { toast } from "sonner";

interface StaffRow {
  id: string;
  employee_code: string | null;
  role: string;
  is_active: boolean;
  full_name: string | null;
  email: string | null;
}

const ASSIGNABLE_ROLES = ["manager", "cashier", "packer", "viewer", "rider", "owner"];

export function StaffManager({ initialStaff, currentUserRole }: { initialStaff: StaffRow[]; currentUserRole: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fd.get("fullName"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          password: fd.get("password"),
          role: fd.get("role"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      toast.success("Staff member created");
      setOpen(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const availableRoles = ASSIGNABLE_ROLES.filter((r) => r !== "owner" || currentUserRole === "owner");

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="mr-1.5 h-4 w-4" /> Add Staff</Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-stone bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Employee Code</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialStaff.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.full_name ?? "—"}</TableCell>
                <TableCell>{s.email ?? "—"}</TableCell>
                <TableCell>{s.employee_code ?? "—"}</TableCell>
                <TableCell>{STAFF_ROLE_LABELS[s.role] ?? s.role}</TableCell>
                <TableCell>{s.is_active ? <Badge variant="success">Active</Badge> : <Badge variant="outline">Inactive</Badge>}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Staff Member</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div><Label>Full Name</Label><Input name="fullName" required className="mt-1" /></div>
            <div><Label>Email</Label><Input name="email" type="email" required className="mt-1" /></div>
            <div><Label>Phone</Label><Input name="phone" required className="mt-1" /></div>
            <div><Label>Temporary Password</Label><Input name="password" type="password" required minLength={6} className="mt-1" /></div>
            <div>
              <Label>Role</Label>
              <Select name="role" defaultValue="cashier">
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{availableRoles.map((r) => <SelectItem key={r} value={r}>{STAFF_ROLE_LABELS[r]}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {error && <p className="text-xs font-medium text-error">{error}</p>}
            <DialogFooter><Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create Staff Account"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
