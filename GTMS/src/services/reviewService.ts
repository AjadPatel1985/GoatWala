import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface ReviewDto {
  _id: string;
  product: string;
  user?: {
    _id?: string;
    name?: string;
    profileImage?: string | null;
  };
  rating: number;
  comment?: string;
  createdAt?: string;
  updatedAt?: string;
}

export async function listReviewsByProduct(
  productId: string,
  params: { page?: number; limit?: number } = {},
): Promise<{
  reviews: ReviewDto[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}> {
  const { page = 1, limit = 10 } = params;
  const res = await api.get(`${ENDPOINTS.reviews.byProduct}/${encodeURIComponent(productId)}`, {
    params: { page, limit },
  });
  const data = unwrap<{
    reviews?: ReviewDto[];
    pagination?: {
      totalRecords?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  }>(res);
  const reviews = Array.isArray(data.reviews) ? data.reviews : [];
  const p = data.pagination ?? {};
  return {
    reviews,
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

export async function deleteReview(id: string): Promise<void> {
  await api.delete(`${ENDPOINTS.reviews.root}/${encodeURIComponent(id)}`);
}

