import { createBrowserRouter, Navigate, type RouteObject } from 'react-router'
import { AppLayout } from '@/shared/layout/app-layout'
import { RouteError } from '@/shared/layout/route-error'
import { PageLoading } from '@/shared/layout/page-loading'

/** Every page is a separate chunk: only the code for the visited route is downloaded. */
const lazyPage = <T extends Record<string, unknown>>(load: () => Promise<T>, name: keyof T): RouteObject['lazy'] =>
  async () => ({ Component: (await load())[name] as never })

const routes: RouteObject[] = [
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    HydrateFallback: PageLoading,
    children: [
      { index: true, lazy: lazyPage(() => import('@/features/home/home-page'), 'HomePage') },
      { path: 'shop', lazy: lazyPage(() => import('@/features/catalog/pages/shop-page'), 'ShopPage') },
      { path: 'products/:slug', lazy: lazyPage(() => import('@/features/catalog/pages/product-page'), 'ProductPage') },
      { path: 'search', lazy: lazyPage(() => import('@/features/search/search-page'), 'SearchPage') },
      { path: 'cart', lazy: lazyPage(() => import('@/features/cart/cart-page'), 'CartPage') },
      { path: 'wishlist', lazy: lazyPage(() => import('@/features/wishlist/wishlist-page'), 'WishlistPage') },
      { path: 'sign-in', lazy: lazyPage(() => import('@/features/account/pages/sign-in-page'), 'SignInPage') },
      { path: 'register', lazy: lazyPage(() => import('@/features/account/pages/register-page'), 'RegisterPage') },
      {
        path: 'account',
        lazy: lazyPage(() => import('@/features/account/pages/account-layout'), 'AccountLayout'),
        children: [
          { index: true, lazy: lazyPage(() => import('@/features/account/pages/overview-page'), 'OverviewPage') },
          { path: 'profile', lazy: lazyPage(() => import('@/features/account/pages/profile-page'), 'ProfilePage') },
          { path: 'orders', lazy: lazyPage(() => import('@/features/account/pages/orders-page'), 'OrdersPage') },
          { path: 'orders/:id', lazy: lazyPage(() => import('@/features/account/pages/order-detail-page'), 'OrderDetailPage') },
        ],
      },
      { path: 'order-confirmation/:id', lazy: lazyPage(() => import('@/features/checkout/pages/confirmation-page'), 'ConfirmationPage') },
      { path: 'pages/:slug', lazy: lazyPage(() => import('@/features/content/info-page'), 'InfoPage') },
      { path: '*', lazy: lazyPage(() => import('@/shared/layout/not-found-page'), 'NotFoundPage') },
    ],
  },
  {
    path: 'checkout',
    HydrateFallback: PageLoading,
    lazy: lazyPage(() => import('@/features/checkout/pages/checkout-layout'), 'CheckoutLayout'),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Navigate to="contact" replace /> },
      { path: ':step', lazy: lazyPage(() => import('@/features/checkout/pages/checkout-step-page'), 'CheckoutStepPage') },
    ],
  },
]

export const router = createBrowserRouter(routes)
