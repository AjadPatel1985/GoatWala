import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface BlogDto {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  coverImage?: string | null;
  /** Alt text for cover image (accessibility / SEO). */
  coverImageAlt?: string;
  authorName?: string;
  tags?: string[];
  isPublished?: boolean;
  publishedAt?: string | null;
  isFeatured?: boolean;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogPayload {
  title: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  coverImage?: string | null;
  coverImageAlt?: string;
  /** New uploaded cover image */
  coverImageFile?: File | null;
  authorName?: string;
  tags?: string[];
  isPublished?: boolean;
  publishedAt?: string | null;
  isFeatured?: boolean;
  sortOrder?: number;
  metaTitle?: string;
  metaDescription?: string;
}

export interface ListBlogsManageParams {
  page?: number;
  limit?: number;
  search?: string;
  isPublished?: "true" | "false";
}

export async function listBlogsManage(
  params: ListBlogsManageParams = {},
): Promise<{
  posts: BlogDto[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}> {
  const { page = 1, limit = 20, search, isPublished } = params;
  const res = await api.get(ENDPOINTS.blogs.manage, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(isPublished ? { isPublished } : {}),
    },
  });
  const data = unwrap<{
    posts?: BlogDto[];
    pagination?: {
      totalRecords?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  }>(res);
  const posts = Array.isArray(data.posts) ? data.posts : [];
  const p = data.pagination ?? {};
  return {
    posts,
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

function toFormData(payload: BlogPayload): FormData {
  const fd = new FormData();
  fd.append("title", payload.title.trim());
  if (payload.slug?.trim()) fd.append("slug", payload.slug.trim());
  fd.append("excerpt", payload.excerpt ?? "");
  fd.append("content", payload.content ?? "");
  if (payload.coverImage !== undefined) {
    fd.append("coverImage", payload.coverImage?.trim() || "");
  }
  if (payload.coverImageFile) {
    fd.append("coverImage", payload.coverImageFile);
  }
  fd.append("coverImageAlt", payload.coverImageAlt?.trim() ?? "");
  fd.append("authorName", payload.authorName?.trim() || "Editorial");
  fd.append("tags", JSON.stringify((payload.tags ?? []).map((x) => String(x).trim()).filter(Boolean)));
  fd.append("isPublished", String(payload.isPublished === true));
  fd.append("isFeatured", String(payload.isFeatured === true));
  fd.append("sortOrder", String(Number.isFinite(Number(payload.sortOrder)) ? Number(payload.sortOrder) : 0));
  fd.append("metaTitle", payload.metaTitle ?? "");
  fd.append("metaDescription", payload.metaDescription ?? "");
  if (payload.publishedAt != null) fd.append("publishedAt", payload.publishedAt);
  return fd;
}

export async function createBlog(payload: BlogPayload): Promise<BlogDto> {
  const res = await api.post(ENDPOINTS.blogs.root, toFormData(payload));
  return unwrap<BlogDto>(res);
}

export async function getBlogManageById(id: string): Promise<BlogDto> {
  const res = await api.get(`${ENDPOINTS.blogs.manage}/${encodeURIComponent(id)}`);
  return unwrap<BlogDto>(res);
}

export async function updateBlog(id: string, payload: BlogPayload): Promise<BlogDto> {
  const res = await api.patch(
    `${ENDPOINTS.blogs.root}/${encodeURIComponent(id)}`,
    toFormData(payload),
  );
  return unwrap<BlogDto>(res);
}

export async function deleteBlog(id: string): Promise<void> {
  await api.delete(`${ENDPOINTS.blogs.root}/${encodeURIComponent(id)}`);
}

export type BlogCommentManageVisibility = "approved" | "hidden";

export interface BlogCommentManageUserDto {
  name: string;
  email: string;
}

export interface BlogCommentManageDto {
  _id: string;
  body: string;
  status: string;
  authorNameSnapshot: string;
  createdAt: string;
  user: BlogCommentManageUserDto | null;
}

export async function listBlogCommentsManage(blogId: string): Promise<BlogCommentManageDto[]> {
  const res = await api.get(
    `${ENDPOINTS.blogs.manage}/${encodeURIComponent(blogId)}/comments`,
  );
  const data = unwrap<{ comments?: BlogCommentManageDto[] }>(res);
  return Array.isArray(data.comments) ? data.comments : [];
}

export async function updateBlogCommentStatus(
  blogId: string,
  commentId: string,
  status: BlogCommentManageVisibility,
): Promise<BlogCommentManageDto> {
  const res = await api.patch(
    `${ENDPOINTS.blogs.manage}/${encodeURIComponent(blogId)}/comments/${encodeURIComponent(commentId)}`,
    { status },
  );
  const data = unwrap<{ comment?: BlogCommentManageDto }>(res);
  if (!data.comment) {
    throw new Error("Invalid response");
  }
  return data.comment;
}

