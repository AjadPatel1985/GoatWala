import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FarmStaffPanel } from "@/pages/staff/FarmStaffPanel";
import { getCurrentUser, getStoredAuthUser } from "@/services/authService";

export function FarmStaffManagement() {
  const [farmId, setFarmId] = useState<string | null>(null);
  const [farmName, setFarmName] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const stored = getStoredAuthUser();
        const fromStorage =
          stored && typeof stored._id === "string" ? stored._id : null;
        const user = await getCurrentUser();
        setFarmId(user._id || fromStorage);
        setFarmName(user.farmProfile?.farmName || user.name || "");
      } catch {
        const stored = getStoredAuthUser();
        if (stored && typeof stored._id === "string") {
          setFarmId(stored._id);
          const fp = stored.farmProfile as { farmName?: string } | undefined;
          setFarmName(fp?.farmName || String(stored.name ?? ""));
        } else {
          toast.error("Could not load your farm profile.");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center p-6 text-stone-500">
        Loading farm…
      </div>
    );
  }

  if (!farmId) {
    return (
      <div className="p-6 text-sm text-red-700">
        Farm not found. Your account must be an approved farm owner.
      </div>
    );
  }

  return <FarmStaffPanel farmId={farmId} farmName={farmName} />;
}
