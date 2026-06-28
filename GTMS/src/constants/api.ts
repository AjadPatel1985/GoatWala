/**
 * Single place to configure API hosts for the frontend.
 *
 * - Set `VITE_API_BASE_URL` in `.env` / `.env.local` (origin only, e.g. `http://localhost:7000`; paths include `/api/v1`).
 * - Optional: `VITE_IMAGE_BASE_URL` for static uploads; if omitted, defaults to `{BASE_URL}/uploads/`.
 *
 * Used by: `src/api/axios.ts` (baseURL), image URLs across pages, and `ENDPOINTS` path lists below.
 */
const DEFAULT_API_ORIGIN = "http://localhost:7000";

export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || DEFAULT_API_ORIGIN;

const rawImageBase = import.meta.env.VITE_IMAGE_BASE_URL?.trim();
export const BASE_URL_IMAGE = rawImageBase
  ? `${rawImageBase.replace(/\/$/, "")}/`
  : `${BASE_URL}/uploads/`;


/**
 * API endpoint paths (baseURL is set on the Axios instance in src/api/axios.ts).
 */
export const ENDPOINTS = {
  auth: {
    login: "/api/v1/auth/login",
    forgotPassword: "/api/v1/auth/forgotPassword",
    resetPassword: "/api/v1/auth/resetPassword",
    me: "/api/v1/auth/me",
    logout: "/api/v1/auth/logout",
    /** Admin: paginated users (`?page=&limit=&search=&role=admin|farm_owner|farm_staff|customer&isActive=true|false`) */
    users: "/api/v1/auth/users",
  },
  /** Product categories — `GET /` public; `GET /manage` admin list; `POST /` create; `PATCH|DELETE /:id` */
  categories: {
    root: "/api/v1/categories",
    manage: "/api/v1/categories/manage",
  },
  /** Products — `GET /manage` admin list; `POST /` create; `PATCH|DELETE /:id` */
  products: {
    root: "/api/v1/products",
    manage: "/api/v1/products/manage",
  },
  /** Blogs — public read; admin manage/create/update/delete */
  blogs: {
    root: "/api/v1/blogs",
    manage: "/api/v1/blogs/manage",
  },
  /** Home hero — public GET `/`; admin POST/PATCH/DELETE on root + `/manage` */
  heroSlides: {
    root: "/api/v1/hero-slides",
    manage: "/api/v1/hero-slides/manage",
  },
  /** Reviews — public list by product; logged-in author/admin can delete */
  reviews: {
    root: "/api/v1/reviews",
    byProduct: "/api/v1/reviews/product",
  },
  /** Admin broadcast email (registered users / subscribers) */
  notifications: {
    sendEmail: "/api/v1/notifications/send-email",
  },
  /** Support tickets — admin dashboard chat tickets */
  support: {
    tickets: "/api/v1/support/tickets",
    ticketById: "/api/v1/support/tickets",
    ticketReply: "/api/v1/support/tickets/reply",
    ticketStatus: "/api/v1/support/tickets",
  },
  /** Pharma storefront — admin dashboard & catalog */
  store: {
    ordersManage: "/api/v1/orders/manage",
    orderManageById: "/api/v1/orders/manage",
    productsManage: "/api/v1/products/manage",
    productsFeatured: "/api/v1/products/featured",
    contactsManage: "/api/v1/contacts/manage",
    subscriptionsManage: "/api/v1/subscriptions/manage",
    couponsManage: "/api/v1/coupons/manage",
    couponsRoot: "/api/v1/coupons",
    inventoryAdjustments: "/api/v1/inventory/adjustments",
    returnsManage: "/api/v1/returns/manage",
    returnsRoot: "/api/v1/returns",
    auditLogsManage: "/api/v1/audit-logs/manage",
    roles: "/api/v1/roles",
  },
  /** GTMS — farm registration, approval, plans & yearly fees */
  farms: {
    register: "/api/v1/farms/register",
    plansPublic: "/api/v1/farms/plans",
    manage: "/api/v1/farms/manage",
    plansManage: "/api/v1/farms/plans/manage",
    yearlyFeesManage: "/api/v1/farms/yearly-fees/manage",
    /** Staff CRUD — append `/:farmId/staff` (farmId = approved farm owner user _id) */
    root: "/api/v1/farms",
  },
} as const;
