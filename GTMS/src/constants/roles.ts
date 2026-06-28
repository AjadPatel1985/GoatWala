/** Role keys — must match backend `roles` collection and JWT user `activeRoleName`. */
export const USER_ROLES = {
  ADMIN: "admin",
  FARM_OWNER: "farm_owner",
  FARM_STAFF: "farm_staff",
  CUSTOMER: "customer",
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const ALL_USER_ROLES: UserRole[] = [
  USER_ROLES.ADMIN,
  USER_ROLES.FARM_OWNER,
  USER_ROLES.FARM_STAFF,
  USER_ROLES.CUSTOMER,
];

/** Roles allowed to sign in to the admin panel. */
export const PANEL_ROLES: UserRole[] = [
  USER_ROLES.ADMIN,
  USER_ROLES.FARM_OWNER,
  USER_ROLES.FARM_STAFF,
];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Admin",
  farm_owner: "Farm Owner",
  farm_staff: "Farm Staff",
  customer: "Customer",
};

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  BLOGS_MANAGE: "blogs.manage",
  BLOGS_VIEW: "blogs.view",
  HERO_MANAGE: "hero.manage",
  CONTACTS_MANAGE: "contacts.manage",
  SUBSCRIPTIONS_MANAGE: "subscriptions.manage",
  SUBSCRIPTIONS_VIEW: "subscriptions.view",
  NOTIFICATIONS_SEND: "notifications.send",
  SUPPORT_MANAGE: "support.manage",
  PRODUCTS_MANAGE: "products.manage",
  CATEGORIES_MANAGE: "categories.manage",
  ORDERS_MANAGE: "orders.manage",
  COUPONS_MANAGE: "coupons.manage",
  INVENTORY_MANAGE: "inventory.manage",
  RETURNS_MANAGE: "returns.manage",
  REVIEWS_MANAGE: "reviews.manage",
  USERS_MANAGE: "users.manage",
  ROLES_MANAGE: "roles.manage",
  AUDIT_VIEW: "audit.view",
  FARMS_MANAGE: "farms.manage",
  SUBSCRIPTION_PLANS_MANAGE: "subscription_plans.manage",
  YEARLY_FEES_MANAGE: "yearly_fees.manage",
  STAFF_MANAGE: "staff.manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

const FARM_OWNER_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.BLOGS_MANAGE,
  PERMISSIONS.HERO_MANAGE,
  PERMISSIONS.CONTACTS_MANAGE,
  PERMISSIONS.SUBSCRIPTIONS_MANAGE,
  PERMISSIONS.NOTIFICATIONS_SEND,
  PERMISSIONS.SUPPORT_MANAGE,
  PERMISSIONS.PRODUCTS_MANAGE,
  PERMISSIONS.CATEGORIES_MANAGE,
  PERMISSIONS.ORDERS_MANAGE,
  PERMISSIONS.COUPONS_MANAGE,
  PERMISSIONS.INVENTORY_MANAGE,
  PERMISSIONS.RETURNS_MANAGE,
  PERMISSIONS.REVIEWS_MANAGE,
  PERMISSIONS.STAFF_MANAGE,
];

const FARM_STAFF_PERMISSIONS: Permission[] = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.BLOGS_VIEW,
  PERMISSIONS.CONTACTS_MANAGE,
  PERMISSIONS.SUBSCRIPTIONS_VIEW,
  PERMISSIONS.SUPPORT_MANAGE,
];

/** Default permissions when API does not return a list (fallback for UI gating). */
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: ["*"],
  farm_owner: FARM_OWNER_PERMISSIONS,
  farm_staff: FARM_STAFF_PERMISSIONS,
  customer: [],
};

export function normalizeRole(role: string | null | undefined): UserRole | null {
  const r = String(role ?? "")
    .trim()
    .toLowerCase();
  return ALL_USER_ROLES.includes(r as UserRole) ? (r as UserRole) : null;
}

export function isPanelRole(role: string | null | undefined): boolean {
  const normalized = normalizeRole(role);
  return normalized !== null && PANEL_ROLES.includes(normalized);
}

export function permissionsForRole(role: string | null | undefined): string[] {
  const normalized = normalizeRole(role);
  if (!normalized) return [];
  return ROLE_PERMISSIONS[normalized] ?? [];
}

export function roleDisplayLabel(role: string | null | undefined): string {
  const normalized = normalizeRole(role);
  if (!normalized) return role?.trim() || "—";
  return ROLE_LABELS[normalized];
}
