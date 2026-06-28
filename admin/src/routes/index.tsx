import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { Login } from '@/pages/Login'
import { ForgotPassword } from '@/pages/ForgotPassword'
import { ResetPassword } from '@/pages/ResetPassword'
import { Dashboard } from '@/pages/dashboard/Dashboard'
import { AdminUsers } from '@/pages/users/AdminUsers'
import { Categories } from '@/pages/category'
import { Products } from '@/pages/product'
import { BlogEditorPage, Blogs } from '@/pages/blog'
import { HeroSlides } from '@/pages/hero'
import { ProductReviewPage } from '@/pages/product_review'
import { Contacts } from '@/pages/contact'
import { OrderDetails, Orders } from '@/pages/order'
import { Coupons } from '@/pages/coupon'
import { InventoryAdjustments } from '@/pages/inventory'
import { Returns } from '@/pages/returns'
import { AuditLogs } from '@/pages/audit'
import { RoleManagement } from '@/pages/roles'
import { Subscriptions } from '@/pages/subscription'
import { NotificationEmail } from '@/pages/notifications'
import { Profile } from '@/pages/Profile'
import { SupportList } from '@/pages/support/SupportList'
import { SupportChatHistory } from '@/pages/support/SupportChatHistory'
import { FarmRegister } from '@/pages/farm'
import { Unauthorized } from '@/pages/Unauthorized'
import ProtectedRoute from '@/routes/ProtectedRoute'
import { PERMISSIONS } from '@/constants/roles'

function PanelLayout() {
  return (
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  )
}

function withPermission(permission: string, element: ReactNode) {
  return <ProtectedRoute permission={permission}>{element}</ProtectedRoute>
}

export const routes = [
  { path: '/login', element: <Login /> },
  { path: '/register-farm', element: <FarmRegister /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/reset-password/:token', element: <ResetPassword /> },
  { path: '/reset-password', element: <ResetPassword /> },
  {
    path: '/unauthorized',
    element: <Unauthorized />,
  },
  {
    path: '/',
    element: <PanelLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'dashboard/admin',
        element: <Dashboard />,
      },
      {
        path: 'users',
        element: withPermission(PERMISSIONS.USERS_MANAGE, <AdminUsers />),
      },
      {
        path: 'categories',
        element: <Categories />,
      },
      {
        path: 'products',
        element: <Products />,
      },
      {
        path: 'blogs',
        element: <Blogs />,
      },
      {
        path: 'blogs/new',
        element: <BlogEditorPage />,
      },
      {
        path: 'blogs/:blogId/edit',
        element: <BlogEditorPage />,
      },
      {
        path: 'hero-slides',
        element: <HeroSlides />,
      },
      {
        path: 'product-reviews',
        element: <ProductReviewPage />,
      },
      {
        path: 'profile',
        element: <Profile />,
      },
      {
        path: 'support/tickets',
        element: <SupportList />,
      },
      {
        path: 'contacts',
        element: <Contacts />,
      },
      {
        path: 'subscriptions',
        element: <Subscriptions />,
      },
      {
        path: 'notifications',
        element: <NotificationEmail />,
      },
      {
        path: 'orders',
        element: <Orders />,
      },
      {
        path: 'coupons',
        element: <Coupons />,
      },
      {
        path: 'inventory',
        element: <InventoryAdjustments />,
      },
      {
        path: 'returns',
        element: <Returns />,
      },
      {
        path: 'audit-logs',
        element: withPermission(PERMISSIONS.AUDIT_VIEW, <AuditLogs />),
      },
      {
        path: 'roles',
        element: withPermission(PERMISSIONS.ROLES_MANAGE, <RoleManagement />),
      },
      {
        path: 'orders/:orderId',
        element: <OrderDetails />,
      },
      {
        path: 'support/tickets/:ticketId',
        element: <SupportChatHistory />,
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]
