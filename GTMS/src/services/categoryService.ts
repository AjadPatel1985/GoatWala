import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface CategoryDto {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string | null;
  parent?: { _id: string; name: string; slug?: string } | null;
  sortOrder?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
  parent?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  /** Uploaded file — sent as multipart field `image` */
  imageFile?: File | null;
}

export interface ListCategoriesManageParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: "true" | "false";
}

export async function listCategoriesManage(
  params: ListCategoriesManageParams = {},
): Promise<{
  categories: CategoryDto[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}> {
  const { page = 1, limit = 20, search, isActive } = params;
  const res = await api.get(ENDPOINTS.categories.manage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(isActive ? { isActive } : {}),
    },
  });
  const data = unwrap<{
    categories?: CategoryDto[];
    pagination?: {
      totalRecords?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  }>(res);
  const categories = Array.isArray(data.categories) ? data.categories : [];
  const p = data.pagination ?? {};
  return {
    categories,
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

/** Load categories for parent dropdown (admin view, high limit). */
export async function listCategoriesForParents(excludeId?: string): Promise<CategoryDto[]> {
  const res = await listCategoriesManage({ page: 1, limit: 100 });
  let list = res.categories;
  if (excludeId) {
    list = list.filter((c) => c._id !== excludeId);
  }
  return list;
}

function appendCommonFields(
  fd: FormData,
  payload: CreateCategoryPayload | (Partial<CreateCategoryPayload> & { imageFile?: File | null }),
  mode: "create" | "update",
) {
  if (mode === "create" || payload.name != null) {
    fd.append("name", String(payload.name ?? "").trim());
  }
  if (mode === "create" || payload.description !== undefined) {
    fd.append("description", String(payload.description ?? ""));
  }
  if (mode === "create" || payload.parent !== undefined) {
    const p = payload.parent;
    if (p && String(p).trim()) fd.append("parent", String(p));
    else fd.append("parent", "");
  }
  if (mode === "create" || payload.sortOrder !== undefined) {
    fd.append("sortOrder", String(payload.sortOrder ?? 0));
  }
  if (mode === "create" || payload.isActive !== undefined) {
    fd.append("isActive", String(payload.isActive !== false));
  }
  if (payload.imageFile) {
    fd.append("image", payload.imageFile);
  }
}

export async function createCategory(payload: CreateCategoryPayload): Promise<CategoryDto> {
  const fd = new FormData();
  appendCommonFields(fd, payload, "create");
  const res = await api.post(ENDPOINTS.categories.root, fd);
  return unwrap<CategoryDto>(res);
}

export async function updateCategory(
  id: string,
  payload: CreateCategoryPayload,
): Promise<CategoryDto> {
  const fd = new FormData();
  appendCommonFields(fd, payload, "update");
  const res = await api.patch(`${ENDPOINTS.categories.root}/${encodeURIComponent(id)}`, fd);
  return unwrap<CategoryDto>(res);
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`${ENDPOINTS.categories.root}/${encodeURIComponent(id)}`);
}
