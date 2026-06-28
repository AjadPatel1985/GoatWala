import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { UserRole } from "@/constants/roles";
import { getDashboardRouteByRole, getRoleFromStorage } from "@/utils/dashboardRouting";

interface RolesDashboardGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function RolesDashboardGuard({ allowedRoles, children }: RolesDashboardGuardProps) {
  const role = getRoleFromStorage();
  if (!role) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(role)) {
    return <Navigate to={getDashboardRouteByRole(role)} replace />;
  }
  return <>{children}</>;
}
