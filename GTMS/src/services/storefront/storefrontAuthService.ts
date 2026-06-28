import type { AuthUser } from "@/types/storefront";

let currentUser: AuthUser | null = {
  id: "u_1",
  name: "Demo User",
  email: "demo@krishnaayurved.com",
  rewardsPoints: 120,
};

const delay = async () => new Promise((resolve) => setTimeout(resolve, 120));

export const register = async (payload: { name: string; email: string; password: string }): Promise<AuthUser> => {
  await delay();
  currentUser = {
    id: `u_${Date.now()}`,
    name: payload.name,
    email: payload.email,
    rewardsPoints: 0,
  };
  return currentUser;
};

export const login = async (payload: { email: string; password: string }): Promise<AuthUser> => {
  await delay();
  currentUser = {
    id: "u_1",
    name: "Demo User",
    email: payload.email,
    rewardsPoints: 120,
  };
  return currentUser;
};

export const getUser = async (): Promise<AuthUser | null> => {
  await delay();
  return currentUser;
};

export const updateUser = async (payload: Partial<Pick<AuthUser, "name" | "email">>): Promise<AuthUser | null> => {
  await delay();
  if (!currentUser) return null;
  currentUser = { ...currentUser, ...payload };
  return currentUser;
};

export const logout = async (): Promise<{ success: boolean }> => {
  await delay();
  currentUser = null;
  return { success: true };
};
