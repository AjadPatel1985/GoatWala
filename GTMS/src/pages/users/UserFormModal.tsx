import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button, Input, Modal, PasswordInput } from "@/components/ui";
import { IndianStateCitySelect } from "@/components/forms/IndianStateCitySelect";
import { IndianPhoneInput } from "@/components/ui/IndianPhoneInput";
import { ALL_USER_ROLES, ROLE_LABELS, type UserRole } from "@/constants/roles";
import { updateUserByAdmin, type AuthUserListItem } from "@/services/authService";
import {
  createFarmManage,
  getFarmManage,
  updateFarmManage,
  type FarmOwnerDto,
} from "@/services/farmService";
import { listPublicPlans, type SubscriptionPlanDto } from "@/services/subscriptionPlanService";
import { extractIndian10Digits, isValidIndianPhone } from "@/utils/indianPhone";
import { cn } from "@/utils/cn";
import { formatPlanPriceLabel } from "@/utils/format";
export type UserFormMode = "create-farm" | "edit";

interface UserFormModalProps {
  isOpen: boolean;
  mode: UserFormMode;
  user: AuthUserListItem | null;
  onClose: () => void;
  onSaved: () => void;
}

const emptyFarmForm = {
  name: "",
  email: "",
  password: "",
  mobileNo: "",
  farmName: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  gstNumber: "",
  planId: "",
  autoApprove: true,
  subscriptionPlanId: "",
  role: "farm_owner" as UserRole,
  isActive: true,
};

function approvalBadge(status?: string) {
  if (status === "approved") return "bg-emerald-100 text-emerald-800";
  if (status === "rejected") return "bg-red-100 text-red-800";
  return "bg-amber-100 text-amber-800";
}

export function UserFormModal({ isOpen, mode, user, onClose, onSaved }: UserFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [plans, setPlans] = useState<SubscriptionPlanDto[]>([]);
  const [farmDetail, setFarmDetail] = useState<FarmOwnerDto | null>(null);
  const [form, setForm] = useState(emptyFarmForm);

  const isFarmOwnerEdit = mode === "edit" && user?.activeRoleName === "farm_owner";
  const isFarmCreate = mode === "create-farm";

  useEffect(() => {
    if (!isOpen) return;
    void (async () => {
      try {
        const list = await listPublicPlans();
        setPlans(list);
        if (mode === "create-farm" && list.length > 0) {
          setForm((f) => ({
            ...f,
            autoApprove: true,
            subscriptionPlanId: f.subscriptionPlanId || list[0]._id,
          }));
        }
      } catch {
        setPlans([]);
      }
    })();
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen) {
      setForm(emptyFarmForm);
      setFarmDetail(null);
      return;
    }

    if (mode === "create-farm") {
      setForm({ ...emptyFarmForm });
      setFarmDetail(null);
      return;
    }

    if (!user?._id) return;

    if (user.activeRoleName === "farm_owner") {
      setLoadingDetail(true);
      void (async () => {
        try {
          const detail = await getFarmManage(user._id);
          setFarmDetail(detail);
          const addr = detail.farmProfile?.address;
          setForm({
            name: detail.name ?? "",
            email: detail.email ?? "",
            password: "",
            mobileNo: extractIndian10Digits(detail.mobileNo ?? detail.farmProfile?.mobileNo ?? ""),
            farmName: detail.farmProfile?.farmName ?? "",
            line1: addr?.line1 ?? "",
            line2: addr?.line2 ?? "",
            city: addr?.city ?? "",
            state: addr?.state ?? "",
            pincode: addr?.pincode ?? "",
            country: addr?.country ?? "India",
            gstNumber: detail.farmProfile?.gstNumber ?? "",
            planId: "",
            autoApprove: false,
            subscriptionPlanId: "",
            role: "farm_owner",
            isActive: detail.isActive !== false,
          });
        } catch {
          toast.error("Failed to load farm details.");
          onClose();
        } finally {
          setLoadingDetail(false);
        }
      })();
    } else {
      setFarmDetail(null);
      setForm({
        ...emptyFarmForm,
        name: user.name ?? "",
        email: user.email ?? "",
        role: (user.activeRoleName as UserRole) || "customer",
        isActive: user.isActive !== false,
      });
    }
  }, [isOpen, mode, user, onClose]);

  const update = (key: keyof typeof form, value: string | boolean) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      toast.warning("Name and email are required.");
      return;
    }

    if (isFarmCreate && (!form.password.trim() || !form.farmName.trim())) {
      toast.warning("Password and farm name are required.");
      return;
    }

    if ((isFarmCreate || isFarmOwnerEdit) && (!form.line1.trim() || !form.city.trim() || !form.state.trim() || !form.pincode.trim())) {
      toast.warning("Complete farm address is required.");
      return;
    }

    if (isFarmCreate && !form.subscriptionPlanId) {
      toast.warning("Select a subscription plan.");
      return;
    }

    if (form.mobileNo.trim() && !isValidIndianPhone(form.mobileNo)) {
      toast.warning("Enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      if (isFarmCreate) {
        await createFarmManage({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          mobileNo: form.mobileNo.trim() || undefined,
          farmName: form.farmName.trim(),
          line1: form.line1.trim(),
          line2: form.line2.trim() || undefined,
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          country: form.country.trim() || "India",
          gstNumber: form.gstNumber.trim() || undefined,
          planId: form.planId || undefined,
          autoApprove: true,
          subscriptionPlanId: form.subscriptionPlanId,
        });
        toast.success("Farm registered and approved.");
      } else if (isFarmOwnerEdit && user?._id) {
        await updateFarmManage(user._id, {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password.trim() || undefined,
          mobileNo: form.mobileNo.trim() || undefined,
          farmName: form.farmName.trim(),
          line1: form.line1.trim(),
          line2: form.line2.trim() || undefined,
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          country: form.country.trim() || "India",
          gstNumber: form.gstNumber.trim() || undefined,
          isActive: form.isActive,
        });
        toast.success("Farm owner updated.");
      } else if (user?._id) {
        await updateUserByAdmin(user._id, {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          isActive: form.isActive,
          ...(form.password.trim() ? { password: form.password.trim() } : {}),
        });
        toast.success("User updated.");
      }

      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || "Save failed.");
    } finally {
      setLoading(false);
    }
  };

  const title = isFarmCreate ? "Register farm owner" : "Edit user";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="xl">
      {loadingDetail ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading…</p>
      ) : (
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
          {isFarmOwnerEdit && farmDetail?.farmProfile?.approvalStatus && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
              <span className="text-slate-600">Approval status:</span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                  approvalBadge(farmDetail.farmProfile.approvalStatus),
                )}
              >
                {farmDetail.farmProfile.approvalStatus}
              </span>
              {farmDetail.farmProfile.approvalStatus === "rejected" && farmDetail.farmProfile.rejectionReason && (
                <span className="text-xs text-red-700">— {farmDetail.farmProfile.rejectionReason}</span>
              )}
            </div>
          )}

          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-brand-700">Account</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600">Full name *</label>
                <Input value={form.name} onChange={(e) => update("name", e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Email *</label>
                <Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Password {isFarmCreate ? "*" : "(leave blank to keep)"}
                </label>
                <PasswordInput
                  value={form.password}
                  onChange={(e) => update("password", e.target.value)}
                  required={isFarmCreate}
                />
              </div>
              {!isFarmCreate && !isFarmOwnerEdit && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Role *</label>
                  <select
                    className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm"
                    value={form.role}
                    onChange={(e) => update("role", e.target.value)}
                  >
                    {ALL_USER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600">Mobile</label>
                <IndianPhoneInput
                  value={form.mobileNo}
                  onChange={(v) => update("mobileNo", v)}
                />
              </div>
              {!isFarmCreate && (
                <label className="flex items-center gap-2 self-end text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => update("isActive", e.target.checked)}
                  />
                  Account active
                </label>
              )}
            </div>
          </section>

          {(isFarmCreate || isFarmOwnerEdit) && (
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-brand-700">Farm details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">Farm name *</label>
                  <Input value={form.farmName} onChange={(e) => update("farmName", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">Address line 1 *</label>
                  <Input value={form.line1} onChange={(e) => update("line1", e.target.value)} required />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">Address line 2</label>
                  <Input value={form.line2} onChange={(e) => update("line2", e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <IndianStateCitySelect
                    state={form.state}
                    city={form.city}
                    onStateChange={(v) => update("state", v)}
                    onCityChange={(v) => update("city", v)}
                    required
                    stateId="farm-state"
                    cityId="farm-city"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Pincode *</label>
                  <Input
                    value={form.pincode}
                    onChange={(e) => update("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                    inputMode="numeric"
                    maxLength={6}
                    required
                  />
                </div>
                {isFarmCreate && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">Subscription plan *</label>
                    {plans.length > 0 ? (
                      <select
                        className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
                        value={form.subscriptionPlanId}
                        onChange={(e) => update("subscriptionPlanId", e.target.value)}
                        required
                      >
                        <option value="">Select plan</option>
                        {plans.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name} — {formatPlanPriceLabel(p.yearlyPriceInr, p.months)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-xs text-amber-800">No active plans — create one first.</p>
                    )}
                  </div>
                )}
              </div>
            </section>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : isFarmCreate ? "Register farm" : "Save changes"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
