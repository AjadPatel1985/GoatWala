import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { canAccessAdminPanel, hasPermission, isAuthenticated } from "@/services/authService";

interface ProtectedRouteProps {
  children: ReactNode;
  /** Require a specific permission (admin role always passes). */
  permission?: string;
}

export default function ProtectedRoute({ children, permission }: ProtectedRouteProps) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (!canAccessAdminPanel()) {
    return <Navigate to="/login" replace state={{ reason: "panel_denied" }} />;
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
