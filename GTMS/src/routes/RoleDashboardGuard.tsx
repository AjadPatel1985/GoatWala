import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getRoleFromStorage } from "@/utils/dashboardRouting";

interface RoleDashboardGuardProps {
  expectedRole: string;
  children: ReactNode;
}

export function RoleDashboardGuard({ expectedRole, children }: RoleDashboardGuardProps) {
  const currentRole = getRoleFromStorage();
  if (!currentRole) return <Navigate to="/dashboard" replace />;
  if (currentRole !== expectedRole.toLowerCase()) return <Navigate to="/unauthorized" replace />;
  return <>{children}</>;
}
