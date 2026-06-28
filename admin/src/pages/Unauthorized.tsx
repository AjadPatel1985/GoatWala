import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 bg-cream overflow-x-hidden">
      <div className="w-full max-w-xl rounded-[18px] border border-border bg-white p-6 sm:p-8 space-y-4">
        <h1 className="text-xl sm:text-2xl font-bold text-primary">Access Denied</h1>
        <p className="text-sm sm:text-base text-text-secondary">
          Your account does not have permission to view this page.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            type="button"
            className="rounded-full px-6 py-2 bg-primary text-white shadow-sm"
            onClick={() => navigate("/dashboard")}
          >
            Go to Dashboard
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="rounded-full px-6 py-2 border border-border text-primary"
            onClick={() => navigate("/profile")}
          >
            View Profile
          </Button>
        </div>
      </div>
    </div>
  );
}

