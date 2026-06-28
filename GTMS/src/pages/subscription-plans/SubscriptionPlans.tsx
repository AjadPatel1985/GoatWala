import { useCallback, useEffect, useState } from "react";
import { CalendarDays, Check, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "react-toastify";
import { Button, Input, Modal } from "@/components/ui";
import {
  createPlanManage,
  deletePlanManage,
  listPlansManage,
  updatePlanManage,
  type SubscriptionPlanDto,
} from "@/services/subscriptionPlanService";
import { cn } from "@/utils/cn";

const emptyForm = {
  name: "",
  description: "",
  yearlyPriceInr: "",
  months: "12",
  features: "",
  maxGoats: "",
  sortOrder: "0",
  isActive: true,
};

export function SubscriptionPlans() {
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<SubscriptionPlanDto[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editPlan, setEditPlan] = useState<SubscriptionPlanDto | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SubscriptionPlanDto | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listPlansManage({ limit: 100 });
      setPlans(res.plans);
    } catch {
      toast.error("Failed to load plans.");
      setPlans([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditPlan(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (plan: SubscriptionPlanDto) => {
    setEditPlan(plan);
    setForm({
      name: plan.name,
      description: plan.description || "",
      yearlyPriceInr: String(plan.yearlyPriceInr),
      months: String(plan.months ?? 12),
      features: (plan.features || []).join("\n"),
      maxGoats: plan.maxGoats != null ? String(plan.maxGoats) : "",
      sortOrder: String(plan.sortOrder ?? 0),
      isActive: plan.isActive,
    });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.yearlyPriceInr || !form.months) {
      toast.warning("Name, price, and duration are required.");
      return;
    }
    const months = Number(form.months);
    if (!Number.isInteger(months) || months < 1) {
      toast.warning("Duration must be at least 1 month.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        yearlyPriceInr: Number(form.yearlyPriceInr),
        months,
        features: form.features,
        maxGoats: form.maxGoats ? Number(form.maxGoats) : null,
        sortOrder: Number(form.sortOrder) || 0,
        isActive: form.isActive,
      };
      if (editPlan) {
        await updatePlanManage(editPlan._id, payload);
        toast.success("Plan updated.");
      } else {
        await createPlanManage(payload);
        toast.success("Plan created.");
      }
      setFormOpen(false);
      void load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePlanManage(deleteTarget._id);
      toast.success("Plan deleted.");
      setDeleteTarget(null);
      void load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || "Delete failed.");
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-brand-900 sm:text-2xl">Subscription plans</h1>
          <p className="mt-1 text-sm text-stone-600">GTMS yearly plans assigned to approved farms.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add plan
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          <p className="col-span-full text-stone-500">Loading…</p>
        ) : plans.length === 0 ? (
          <p className="col-span-full text-stone-500">No plans yet. Create one to assign on approval.</p>
        ) : (
          plans.map((plan) => {
            const months = plan.months ?? 12;
            const featureList = plan.features?.filter(Boolean).slice(0, 4) ?? [];

            return (
              <article
                key={plan._id}
                className={cn(
                  "group relative flex min-h-[280px] flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition duration-300",
                  "hover:-translate-y-1 hover:shadow-lg hover:shadow-brand-900/10",
                  plan.isActive
                    ? "border-brand-100"
                    : "border-stone-200 opacity-90",
                )}
              >
                <div
                  className={cn(
                    "relative px-5 pb-8 pt-5 text-white",
                    plan.isActive
                      ? "bg-gradient-to-br from-brand-800 via-brand-700 to-brand-600"
                      : "bg-gradient-to-br from-stone-600 via-stone-500 to-stone-600",
                  )}
                >
                  <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" aria-hidden />
                  <div className="absolute -bottom-10 right-4 h-20 w-20 rounded-full bg-gold-400/20" aria-hidden />

                  <div className="relative flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
                        Subscription plan
                      </p>
                      <h3 className="mt-1 truncate text-lg font-bold sm:text-xl">{plan.name}</h3>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset",
                        plan.isActive
                          ? "bg-white/15 text-white ring-white/25"
                          : "bg-black/15 text-white/90 ring-white/15",
                      )}
                    >
                      {plan.isActive ? "Active" : "Deactive"}
                    </span>
                  </div>
                </div>

                <div className="relative -mt-5 flex flex-1 flex-col px-5 pb-5">
                  <div className="rounded-xl border border-brand-100/80 bg-gradient-to-br from-white to-brand-50/40 p-4 shadow-sm">
                    <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
                      <span className="text-3xl font-bold tabular-nums leading-none text-gold-600">
                        ₹{plan.yearlyPriceInr.toLocaleString("en-IN")}
                      </span>
                      <span className="pb-0.5 text-sm font-medium text-stone-500">
                        / {months} {months === 1 ? "month" : "months"}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                        {months} months validity
                      </span>
                      {plan.maxGoats != null && plan.maxGoats > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-50 px-2.5 py-1 text-xs font-medium text-gold-800">
                          <Users className="h-3.5 w-3.5" aria-hidden />
                          Up to {plan.maxGoats} goats
                        </span>
                      )}
                    </div>
                  </div>

                  {plan.description && (
                    <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-stone-600">
                      {plan.description}
                    </p>
                  )}

                  {featureList.length > 0 && (
                    <ul className="mt-4 flex-1 space-y-2">
                      {featureList.map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-stone-700">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-agro-100 text-agro-700">
                            <Check className="h-3 w-3" aria-hidden />
                          </span>
                          <span className="min-w-0">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-5 flex gap-2 border-t border-stone-100 pt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-brand-200 text-brand-800 hover:bg-brand-50 hover:text-brand-900"
                      onClick={() => openEdit(plan)}
                    >
                      <Pencil className="mr-1.5 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                      onClick={() => setDeleteTarget(plan)}
                      aria-label={`Delete ${plan.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title={editPlan ? "Edit plan" : "New plan"}>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Name *</label>
            <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Price (INR) *</label>
              <Input
                type="number"
                value={form.yearlyPriceInr}
                onChange={(e) => setForm((f) => ({ ...f, yearlyPriceInr: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Duration (months) *</label>
              <Input
                type="number"
                min={1}
                value={form.months}
                onChange={(e) => setForm((f) => ({ ...f, months: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Description</label>
            <textarea
              className="min-h-[80px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600">Features (one per line)</label>
            <textarea
              className="min-h-[80px] w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              value={form.features}
              onChange={(e) => setForm((f) => ({ ...f, features: e.target.value }))}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Max goats</label>
              <Input
                type="number"
                value={form.maxGoats}
                onChange={(e) => setForm((f) => ({ ...f, maxGoats: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600">Sort order</label>
              <Input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium text-stone-600">Status</label>
            <div
              className="inline-flex w-full rounded-xl border border-stone-200 bg-stone-50 p-1 sm:w-auto"
              role="group"
              aria-label="Plan status"
            >
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isActive: true }))}
                className={cn(
                  "flex-1 rounded-lg px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 sm:min-w-[110px] sm:flex-initial",
                  form.isActive
                    ? "bg-agro-500 text-white shadow-sm"
                    : "text-stone-600 hover:bg-white/60 hover:text-stone-900",
                )}
                aria-pressed={form.isActive}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isActive: false }))}
                className={cn(
                  "flex-1 rounded-lg px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 sm:min-w-[110px] sm:flex-initial",
                  !form.isActive
                    ? "bg-stone-600 text-white shadow-sm"
                    : "text-stone-600 hover:bg-white/60 hover:text-stone-900",
                )}
                aria-pressed={!form.isActive}
              >
                Deactive
              </button>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete plan">
        <p className="text-sm text-stone-600">
          Delete plan <strong>{deleteTarget?.name}</strong>? This cannot be undone.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
