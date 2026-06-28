import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface HeroSlideDto {
  _id: string;
  image: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaHref: string;
  isActive?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface HeroSlidePayload {
  /** Stored path, `/images/...`, or full URL when not uploading a new file */
  image?: string | null;
  bannerImageFile?: File | null;
  imageAlt?: string;
  ctaLabel?: string;
  ctaHref: string;
  isActive?: boolean;
  sortOrder?: number;
}

function toFormData(payload: HeroSlidePayload): FormData {
  const fd = new FormData();
  if (payload.bannerImageFile) {
    fd.append("bannerImage", payload.bannerImageFile);
  } else if (payload.image != null && String(payload.image).trim()) {
    fd.append("image", String(payload.image).trim());
  }
  fd.append("ctaHref", payload.ctaHref.trim());
  fd.append("ctaLabel", (payload.ctaLabel ?? "Order now").trim());
  fd.append("imageAlt", (payload.imageAlt ?? "").trim());
  fd.append("isActive", String(payload.isActive !== false));
  fd.append("sortOrder", String(Number.isFinite(Number(payload.sortOrder)) ? Number(payload.sortOrder) : 0));
  return fd;
}

export async function listHeroSlidesManage(): Promise<HeroSlideDto[]> {
  const res = await api.get(ENDPOINTS.heroSlides.manage);
  const data = unwrap<{ slides?: HeroSlideDto[] }>(res);
  return Array.isArray(data.slides) ? data.slides : [];
}

export async function createHeroSlide(payload: HeroSlidePayload): Promise<HeroSlideDto> {
  const res = await api.post(ENDPOINTS.heroSlides.root, toFormData(payload));
  return unwrap<HeroSlideDto>(res);
}

export async function updateHeroSlide(id: string, payload: HeroSlidePayload): Promise<HeroSlideDto> {
  const res = await api.patch(
    `${ENDPOINTS.heroSlides.root}/${encodeURIComponent(id)}`,
    toFormData(payload),
  );
  return unwrap<HeroSlideDto>(res);
}

export async function deleteHeroSlide(id: string): Promise<void> {
  await api.delete(`${ENDPOINTS.heroSlides.root}/${encodeURIComponent(id)}`);
}
