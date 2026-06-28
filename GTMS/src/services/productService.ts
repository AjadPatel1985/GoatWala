import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface ProductCategoryRef {
  _id: string;
  name: string;
  slug?: string;
  image?: string | null;
  isActive?: boolean;
}

export interface ProductDto {
  _id: string;
  name: string;
  slug: string;
  category: string | ProductCategoryRef;
  shortDescription?: string;
  description?: string;
  images: string[];
  price: number;
  mrp?: number | null;
  sku?: string;
  stockQuantity: number;
  unit: string;
  concern?: string;
  productType?: string;
  ratingAverage?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  sortOrder?: number;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductPayload {
  name: string;
  category: string;
  shortDescription?: string;
  description?: string;
  price: number;
  mrp?: number | null;
  stockQuantity: number;
  unit: string;
  isActive: boolean;
  sku?: string;
  slug?: string;
  isFeatured?: boolean;
  sortOrder?: number;
  /** New uploads — sent as multipart field `images` */
  imageFiles?: File[];
  /** Update: server filenames to keep, in order (field `imagesExisting` JSON) */
  existingImagePaths?: string[];
}

export interface ListProductsManageParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  isActive?: "true" | "false";
}

function appendProductFormData(fd: FormData, payload: ProductPayload, mode: "create" | "update") {
  fd.append("name", payload.name.trim());
  fd.append("category", payload.category);
  fd.append("shortDescription", payload.shortDescription ?? "");
  fd.append("description", payload.description ?? "");
  fd.append("price", String(payload.price));
  fd.append("stockQuantity", String(payload.stockQuantity));
  fd.append("unit", payload.unit?.trim() || "unit");
  fd.append("isActive", String(payload.isActive !== false));
  fd.append("isFeatured", String(payload.isFeatured === true));

  if (mode === "create") {
    if (payload.mrp != null && payload.mrp !== undefined) {
      fd.append("mrp", String(payload.mrp));
    }
  } else {
    if (payload.mrp === null || payload.mrp === undefined) {
      fd.append("mrp", "");
    } else {
      fd.append("mrp", String(payload.mrp));
    }
  }

  if (mode === "create") {
    if (payload.sku?.trim()) fd.append("sku", payload.sku.trim());
  } else {
    fd.append("sku", payload.sku?.trim() ?? "");
  }
  if (payload.sortOrder !== undefined && Number.isFinite(payload.sortOrder)) {
    fd.append("sortOrder", String(payload.sortOrder));
  }
  if (mode === "update" && payload.slug?.trim()) {
    fd.append("slug", payload.slug.trim());
  }

  const files = payload.imageFiles ?? [];
  for (const f of files) {
    fd.append("images", f);
  }

  if (mode === "update") {
    fd.append("imagesExisting", JSON.stringify(payload.existingImagePaths ?? []));
  }
}

export async function listProductsManage(
  params: ListProductsManageParams = {},
): Promise<{
  products: ProductDto[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}> {
  const { page = 1, limit = 20, search, category, isActive } = params;
  const res = await api.get(ENDPOINTS.products.manage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(category?.trim() ? { category: category.trim() } : {}),
      ...(isActive ? { isActive } : {}),
    },
  });
  const data = unwrap<{
    products?: ProductDto[];
    pagination?: {
      totalRecords?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  }>(res);
  const products = Array.isArray(data.products) ? data.products : [];
  const p = data.pagination ?? {};
  return {
    products,
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

export async function createProduct(payload: ProductPayload): Promise<ProductDto> {
  const fd = new FormData();
  appendProductFormData(fd, payload, "create");
  const res = await api.post(ENDPOINTS.products.root, fd);
  return unwrap<ProductDto>(res);
}

export async function updateProduct(id: string, payload: ProductPayload): Promise<ProductDto> {
  const fd = new FormData();
  appendProductFormData(fd, payload, "update");
  const res = await api.patch(`${ENDPOINTS.products.root}/${encodeURIComponent(id)}`, fd);
  return unwrap<ProductDto>(res);
}

export async function deleteProduct(id: string): Promise<void> {
  await api.delete(`${ENDPOINTS.products.root}/${encodeURIComponent(id)}`);
}
