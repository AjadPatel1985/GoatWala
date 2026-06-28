import { Navigate } from "react-router-dom";
import { getDashboardRouteFromStorage } from "@/utils/dashboardRouting";

export function RoleDashboardRedirect() {
  return <Navigate to={getDashboardRouteFromStorage()} replace />;
}
