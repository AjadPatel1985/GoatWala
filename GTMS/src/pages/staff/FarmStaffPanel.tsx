import { useCallback, useEffect, useState } from "react";
import { KeyRound, Pencil, Plus, Users } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Input, Modal, PasswordInput } from "@/components/ui";
import { IndianPhoneInput } from "@/components/ui/IndianPhoneInput";
import {
  createFarmStaff,
  listFarmStaff,
  resetFarmStaffPassword,
  updateFarmStaff,
  type FarmStaffMember,
} from "@/services/staffService";
import { extractIndian10Digits } from "@/utils/indianPhone";
import { getApiErrorMessage } from "@/utils/apiError";
import { cn } from "@/utils/cn";

function hasValidMobile(value: string): boolean {
  const digits = extractIndian10Digits(value);
  return digits.length === 0 || /^\d{10}$/.test(digits);
}

const emptyForm = {
  name: "",
  email: "",
  password: "",
  mobileNo: "",
  jobTitle: "",
  isActive: true,
};

interface FarmStaffPanelProps {
  /** Approved farm id (= farm owner user _id). */
  farmId: string;
  farmName?: string;
  /** Hide page title when embedded in a modal */
  embedded?: boolean;
}

export function FarmStaffPanel({ farmId, farmName: farmNameProp, embedded }: FarmStaffPanelProps) {
  const [displayFarmName, setDisplayFarmName] = useState(farmNameProp ?? "");

  useEffect(() => {
    if (farmNameProp) setDisplayFarmName(farmNameProp);
  }, [farmNameProp]);

  const [loading, setLoading] = useState(true);
  const [staff, setStaff] = useState<FarmStaffMember[]>([]);
  const [limit, setLimit] = useState<number | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<FarmStaffMember | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [resetTarget, setResetTarget] = useState<FarmStaffMember | null>(null);
  const [resetting, setResetting] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  const [togglingId, setTogglingId] = useState<string | null>(null);

  const atLimit = limit != null && staff.length >= limit;
  const canAdd = !atLimit;

  const load = useCallback(async () => {
    if (!farmId) return;
    setLoading(true);
    try {
      const res = await listFarmStaff(farmId);
      setStaff(res.staff);
      setLimit(res.limit);
      if (res.farmName) setDisplayFarmName(res.farmName);
    } catch {
      toast.error("Failed to load staff.");
      setStaff([]);
    } finally {
      setLoading(false);
    }
  }, [farmId]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (member: FarmStaffMember) => {
    setEditTarget(member);
    setForm({
      name: member.name || "",
      email: member.email || "",
      password: "",
      mobileNo: member.mobileNo || "",
      jobTitle: member.staffProfile?.jobTitle || "",
      isActive: member.isActive !== false,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.warning("Name and email are required.");
      return;
    }
    if (!editTarget && (!form.password || form.password.length < 6)) {
      toast.warning("Password must be at least 6 characters.");
      return;
    }
    if (!hasValidMobile(form.mobileNo)) {
      toast.warning("Enter a valid 10-digit mobile number or leave mobile empty.");
      return;
    }
    if (!farmId?.trim()) {
      toast.error("Farm id is missing. Close and reopen staff management.");
      return;
    }

    setSaving(true);
    try {
      const mobile = form.mobileNo ? extractIndian10Digits(form.mobileNo) : "";
      if (editTarget) {
        await updateFarmStaff(farmId, editTarget._id, {
          name: form.name.trim(),
          email: form.email.trim(),
          mobileNo: mobile || undefined,
          jobTitle: form.jobTitle.trim(),
          isActive: form.isActive,
          ...(form.password ? { password: form.password } : {}),
        });
        toast.success("Staff updated.");
      } else {
        await createFarmStaff(farmId, {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          mobileNo: mobile || undefined,
          jobTitle: form.jobTitle.trim(),
          isActive: form.isActive,
        });
        toast.success("Staff member added.");
      }
      setFormOpen(false);
      void load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Save failed."));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (member: FarmStaffMember) => {
    setTogglingId(member._id);
    try {
      await updateFarmStaff(farmId, member._id, { isActive: member.isActive === false });
      toast.success("Status updated.");
      void load();
    } catch {
      toast.error("Could not update status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleResetPassword = async () => {
    if (!resetTarget) return;
    setResetting(true);
    setTempPassword(null);
    try {
      const res = await resetFarmStaffPassword(farmId, resetTarget._id);
      setTempPassword(res.temporaryPassword);
      toast.success("Password reset. Share the new password with the staff member.");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Reset failed."));
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className={cn("space-y-4", !embedded && "p-4 sm:p-6")}>
      {!embedded && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-brand-900 sm:text-2xl">Staff management</h1>
            <p className="mt-1 text-sm text-stone-600">
              {displayFarmName
                ? `Staff for ${displayFarmName}`
                : "Add and manage staff who can access your farm panel."}
              {limit != null && (
                <span className="ml-1 font-medium text-brand-800">
                  ({staff.length}/{limit} used)
                </span>
              )}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Farm ID: <span className="font-mono">{farmId}</span>
            </p>
          </div>
          <Button type="button" onClick={openCreate} disabled={!canAdd} className="shrink-0">
            <Plus className="mr-2 h-4 w-4" />
            Add staff
          </Button>
        </div>
      )}

      {embedded && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm text-stone-600">
            <p>
              {displayFarmName && <span className="font-medium text-brand-900">{displayFarmName} · </span>}
              {limit != null ? `${staff.length} / ${limit} staff` : `${staff.length} staff`}
            </p>
            <p className="text-xs text-stone-500">Farm ID: {farmId}</p>
          </div>
          <Button type="button" size="sm" onClick={openCreate} disabled={!canAdd}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add staff
          </Button>
        </div>
      )}

      {atLimit && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Maximum {limit} staff members reached. Deactivate or remove a member to add another.
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="hidden px-4 py-3 sm:table-cell">Mobile</th>
              <th className="hidden px-4 py-3 md:table-cell">Job title</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                  Loading…
                </td>
              </tr>
            ) : staff.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-stone-500">
                  <Users className="mx-auto mb-2 h-8 w-8 text-stone-300" aria-hidden />
                  No staff members yet.
                </td>
              </tr>
            ) : (
              staff.map((member) => (
                <tr key={member._id} className="border-b border-stone-100 last:border-0">
                  <td className="px-4 py-3 font-medium">{member.name}</td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-stone-700">{member.email}</td>
                  <td className="hidden px-4 py-3 sm:table-cell">{member.mobileNo || "—"}</td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    {member.staffProfile?.jobTitle || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={member.isActive !== false}
                      disabled={togglingId === member._id}
                      onClick={() => void handleToggleActive(member)}
                      className={cn(
                        "relative inline-flex h-7 w-12 rounded-full transition-colors",
                        member.isActive === false ? "bg-stone-300" : "bg-agro-500",
                        togglingId === member._id && "opacity-60",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform",
                          member.isActive === false ? "left-0.5" : "left-5",
                        )}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => openEdit(member)}
                        className="rounded-lg p-2 text-brand-700 hover:bg-brand-50"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        title="Reset password"
                        onClick={() => {
                          setResetTarget(member);
                          setTempPassword(null);
                        }}
                        className="rounded-lg p-2 text-stone-600 hover:bg-stone-100"
                      >
                        <KeyRound className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editTarget ? "Edit staff" : "Add staff"}
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Full name *</label>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Email *</label>
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">
              {editTarget ? "New password (optional)" : "Password *"}
            </label>
            <PasswordInput
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Mobile</label>
            <IndianPhoneInput
              value={form.mobileNo}
              onChange={(v) => setForm((f) => ({ ...f, mobileNo: v }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Job title</label>
            <Input
              value={form.jobTitle}
              onChange={(e) => setForm((f) => ({ ...f, jobTitle: e.target.value }))}
              placeholder="e.g. Farm assistant"
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Account active
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={() => void handleSave()} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!resetTarget}
        onClose={() => {
          if (!resetting) {
            setResetTarget(null);
            setTempPassword(null);
          }
        }}
        title="Reset password"
        size="sm"
      >
        {resetTarget && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">
              Generate a new password for <strong>{resetTarget.name}</strong> ({resetTarget.email}).
            </p>
            {tempPassword && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
                <span className="text-xs font-medium uppercase text-emerald-700">Temporary password</span>
                <p className="mt-1 font-mono font-semibold text-emerald-900">{tempPassword}</p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setResetTarget(null)} disabled={resetting}>
                Close
              </Button>
              {!tempPassword && (
                <Button onClick={() => void handleResetPassword()} disabled={resetting}>
                  {resetting ? "Resetting…" : "Reset password"}
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
