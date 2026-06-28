import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";
import {
  isPanelRole,
  normalizeRole,
  permissionsForRole,
  type UserRole,
} from "@/constants/roles";

const AUTH_TOKEN_KEY = "authToken";
const AUTH_USER_KEY = "authUser";
const AUTH_PERMISSIONS_KEY = "authPermissions";

export const loginUser = async (email: string, password: string) => {
  const response = await api.post(ENDPOINTS.auth.login, {
    email,
    password,
  });

  return response.data;
};

export const forgotPassword = async (email: string) => {
  const response = await api.post(ENDPOINTS.auth.forgotPassword, {
    email,
  });

  return response.data;
};

export const resetPassword = async (token: string, password: string) => {
  const response = await api.post(ENDPOINTS.auth.resetPassword, {
    token,
    password,
  });

  return response.data;
};

export interface UpdateProfilePayload {
  name: string;
  email: string;
  password?: string;
  profileImage?: File | null;
}

export const updateProfile = async (payload: UpdateProfilePayload) => {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("email", payload.email);

  if (payload.password) {
    formData.append("password", payload.password);
  }

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }

  const response = await api.patch(ENDPOINTS.auth.me, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};

export const logoutUser = async (): Promise<void> => {
  await api.post(ENDPOINTS.auth.logout);
};

export function clearAuth(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_PERMISSIONS_KEY);
}

export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem(AUTH_TOKEN_KEY));
}

export function getStoredAuthUser(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function getUserRole(): UserRole | null {
  const user = getStoredAuthUser();
  if (!user) return null;
  const raw = user.activeRoleName ?? user.roleName ?? user.role;
  return normalizeRole(typeof raw === "string" ? raw : null);
}

export function setAuthPermissions(permissions: string[]): void {
  localStorage.setItem(AUTH_PERMISSIONS_KEY, JSON.stringify(permissions));
}

export function getAuthPermissions(): string[] {
  try {
    const raw = localStorage.getItem(AUTH_PERMISSIONS_KEY);
    if (!raw) {
      const role = getUserRole();
      return role ? permissionsForRole(role) : [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      const role = getUserRole();
      return role ? permissionsForRole(role) : [];
    }
    return parsed.filter((p): p is string => typeof p === "string");
  } catch {
    const role = getUserRole();
    return role ? permissionsForRole(role) : [];
  }
}

export function canAccessAdminPanel(): boolean {
  return isPanelRole(getUserRole());
}

/** @deprecated Use canAccessAdminPanel() — true for admin, farm_owner, farm_staff */
export function isAdminUser(): boolean {
  return getUserRole() === "admin";
}

export function hasPermission(permission: string): boolean {
  const role = getUserRole();
  if (role === "admin") return true;
  const perms = getAuthPermissions();
  if (perms.includes("*")) return true;
  return perms.includes(permission);
}

export function persistAuthSession(
  token: string,
  user: Record<string, unknown>,
  permissions?: string[],
): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));

  const role = normalizeRole(
    typeof user.activeRoleName === "string"
      ? user.activeRoleName
      : typeof user.roleName === "string"
        ? user.roleName
        : typeof user.role === "string"
          ? user.role
          : null,
  );

  const fromApi = Array.isArray(permissions)
    ? permissions.filter((p): p is string => typeof p === "string")
    : Array.isArray(user.permissions)
      ? (user.permissions as unknown[]).filter((p): p is string => typeof p === "string")
      : null;

  setAuthPermissions(fromApi ?? (role ? permissionsForRole(role) : []));
}

export interface FarmProfileMe {
  farmName?: string;
  ownerName?: string;
  mobileNo?: string;
  address?: {
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
  gstNumber?: string;
  approvalStatus?: string;
  subscriptionPlanId?:
    | { _id: string; name: string; yearlyPriceInr?: number; months?: number; maxGoats?: number | null; slug?: string }
    | string;
  yearlyFee?: {
    amountInr?: number;
    dueDate?: string;
    status?: string;
    paidAt?: string;
  };
}

export interface CurrentUser {
  _id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  activeRoleName?: string;
  mobileNo?: string;
  createdAt?: string;
  farmProfile?: FarmProfileMe;
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const response = await api.get(ENDPOINTS.auth.me);
  const body = response.data as { data?: CurrentUser } & CurrentUser;
  return (body.data ?? body) as CurrentUser;
}

/** Row from `GET /auth/users` (admin). */
export interface AuthUserListItem {
  _id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  activeRoleName?: string;
  mobileNo?: string;
  isActive?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
  farmProfile?: {
    farmName?: string;
    approvalStatus?: string;
    subscriptionPlanId?:
      | { _id: string; name: string; yearlyPriceInr?: number; slug?: string }
      | string;
    yearlyFee?: {
      amountInr?: number;
      dueDate?: string;
      status?: string;
      paidAt?: string;
    };
  };
}

export interface ListAuthUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | "";
  isActive?: boolean;
}

export interface ListAuthUsersResult {
  users: AuthUserListItem[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export async function listAuthUsers(
  params: ListAuthUsersParams = {},
): Promise<ListAuthUsersResult> {
  const { page = 1, limit = 20, search, role, isActive } = params;
  const response = await api.get(ENDPOINTS.auth.users, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(role ? { role } : {}),
      ...(typeof isActive === "boolean" ? { isActive: String(isActive) } : {}),
    },
  });

  const body = response.data as {
    data?: {
      users?: AuthUserListItem[];
      pagination?: ListAuthUsersResult["pagination"];
    };
    users?: AuthUserListItem[];
    pagination?: ListAuthUsersResult["pagination"];
  };

  const payload = body.data ?? body;
  const users = Array.isArray(payload.users) ? payload.users : [];
  const p = payload.pagination ?? {
    totalRecords: users.length,
    currentPage: page,
    totalPages: 1,
    pageSize: limit,
  };

  return {
    users,
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

export const deleteUser = async (id: string) => {
  const response = await api.delete(`${ENDPOINTS.auth.users}/${encodeURIComponent(id)}`);
  return response.data;
};

export interface AdminUpdateUserPayload {
  name?: string;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
  password?: string;
}

export const updateUserByAdmin = async (id: string, payload: AdminUpdateUserPayload) => {
  const response = await api.patch(`${ENDPOINTS.auth.users}/${encodeURIComponent(id)}`, payload);
  return response.data;
};

export async function getUserById(id: string): Promise<AuthUserListItem> {
  const response = await api.get(`${ENDPOINTS.auth.users}/${encodeURIComponent(id)}`);
  const body = response.data as { data?: AuthUserListItem } & AuthUserListItem;
  return (body.data ?? body) as AuthUserListItem;
}
