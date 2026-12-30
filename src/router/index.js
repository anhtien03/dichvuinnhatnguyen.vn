import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { getAdminToken, can } from '../services/api'
import { usePageLoader } from '../composables/usePageLoader'
import { setCanonicalLink, setMetaTags } from '../composables/useSEO'
import { trackPageView, setAnalyticsAdminMode, isAdminPath } from '../utils/analytics'

const { startNavLoading, finishNavLoading } = usePageLoader()

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: {
        title: 'In Ấn Nhật Nguyên - In Nhanh 24H, Giá Gốc Tận Xưởng TPHCM',
        exactTitle: true,
        pageType: 'home'
      }
    },
    {
      path: '/san-pham',
      name: 'products',
      component: () => import('../views/ProductsView.vue'),
      meta: {
        title: 'Danh Mục Sản Phẩm & Dịch Vụ In Ấn Giá Gốc Tại Xưởng',
        pageType: 'category',
        deferAnalytics: true
      }
    },
    {
      path: '/danh-muc/:categorySlug',
      name: 'category-products',
      component: () => import('../views/ProductsView.vue'),
      meta: {
        title: 'Danh mục ấn phẩm in',
        pageType: 'category',
        deferAnalytics: true
      }
    },
    {
      path: '/san-pham/:slug',
      name: 'product-detail',
      component: () => import('../views/ProductDetailView.vue'),
      meta: {
        title: 'Chi tiết ấn phẩm in',
        pageType: 'product',
        deferAnalytics: true
      }
    },
    {
      path: '/yeu-cau-bao-gia',
      name: 'quote-request',
      component: () => import('../views/QuoteRequestView.vue'),
      meta: { title: 'Gửi Yêu Cầu Báo Giá In Nhanh', pageType: 'quote' }
    },
    {
      path: '/gioi-thieu',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
      meta: { title: 'Giới Thiệu Xưởng In Nhật Nguyên - Nhanh, Đẹp, Giá Tốt', exactTitle: true, pageType: 'about' }
    },
    {
      path: '/tin-tuc',
      name: 'news',
      component: () => import('../views/NewsView.vue'),
      meta: { title: 'Cẩm Nang & Kiến Thức Ngành In', pageType: 'news' }
    },
    {
      path: '/tin-tuc/:slug',
      name: 'post-detail',
      component: () => import('../views/PostDetailView.vue'),
      meta: {
        title: 'Bài viết cẩm nang in ấn',
        pageType: 'post',
        deferAnalytics: true
      }
    },
    {
      path: '/lien-he',
      name: 'contact',
      component: () => import('../views/ContactView.vue'),
      meta: { title: 'Liên Hệ Xưởng In Nhật Nguyên TPHCM', exactTitle: true, pageType: 'contact' }
    },

    // Admin Routes
    {
      path: '/he-thong-admin/login',
      name: 'admin-login',
      component: () => import('../views/admin/AdminLoginView.vue'),
      meta: { title: 'Đăng Nhập Quản Trị' }
    },
    {
      path: '/he-thong-admin',
      component: () => import('../views/admin/AdminLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: '/he-thong-admin/dashboard'
        },
        {
          path: 'manage',
          redirect: '/he-thong-admin/dashboard'
        },
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: () => import('../views/admin/AdminDashboardView.vue'),
          meta: { title: 'Bảng Điều Khiển Biểu Đồ & KPI', requiresAuth: true }
        },
        {
          path: 'tinh-gia-in-nhanh',
          name: 'admin-quick-print',
          component: () => import('../views/admin/AdminQuickPrintView.vue'),
          meta: { title: 'Tính Giá In Nhanh (Kỹ Thuật Số)', requiresAuth: true }
        },
        {
          path: 'tinh-gia-in-offset',
          name: 'admin-offset-print',
          component: () => import('../views/admin/AdminOffsetPrintView.vue'),
          meta: { title: 'Tính Giá In Offset Công Nghiệp', requiresAuth: true }
        },
        {
          path: 'tinh-gia-tem-nhan',
          name: 'admin-sticker-print',
          component: () => import('../views/admin/AdminStickerPrintView.vue'),
          meta: { title: 'Tính Giá Tem Nhãn Decal', requiresAuth: true }
        },
        {
          path: 'tinh-gia-catalog',
          name: 'admin-catalog-print',
          component: () => import('../views/admin/AdminCatalogPrintView.vue'),
          meta: { title: 'Tính Giá Catalog / Brochure', requiresAuth: true }
        },
        // ERP Modules
        {
          path: 'orders',
          name: 'admin-erp-orders',
          component: () => import('../views/admin/erp/AdminErpOrdersView.vue'),
          meta: { title: 'Quản Lý Đơn Hàng & Sản Xuất', requiresAuth: true, permission: 'orders.view' }
        },
        {
          path: 'orders/create',
          name: 'admin-erp-orders-create',
          component: () => import('../views/admin/erp/AdminErpOrderFormView.vue'),
          meta: { title: 'Tạo Đơn Hàng In Ấn Mới', requiresAuth: true, permission: 'orders.create' }
        },
        {
          path: 'orders/:id/edit',
          name: 'admin-erp-orders-edit',
          component: () => import('../views/admin/erp/AdminErpOrderFormView.vue'),
          meta: { title: 'Chỉnh Sửa Đơn Hàng', requiresAuth: true, permission: 'orders.edit' }
        },
        {
          path: 'clients',
          name: 'admin-erp-clients',
          component: () => import('../views/admin/erp/AdminErpClientsView.vue'),
          meta: { title: 'Quản Lý Khách Hàng & CRM Zalo', requiresAuth: true, permission: 'clients.view' }
        },
        {
          path: 'cashbook',
          name: 'admin-erp-cashbook',
          component: () => import('../views/admin/erp/AdminErpCashbookView.vue'),
          meta: { title: 'Sổ Quỹ Thu Chi Nội Bộ', requiresAuth: true, permission: 'cashbook.view' }
        },
        {
          path: 'suppliers',
          name: 'admin-erp-suppliers',
          component: () => import('../views/admin/erp/AdminErpSuppliersView.vue'),
          meta: { title: 'Xưởng In & Công Nợ Nhà Cung Cấp', requiresAuth: true, permission: 'suppliers.view' }
        },
        {
          path: 'invoices',
          name: 'admin-erp-invoices',
          component: () => import('../views/admin/erp/AdminErpInvoicesView.vue'),
          meta: { title: 'Quản Lý Hóa Đơn VAT', requiresAuth: true, permission: 'cashbook.view' }
        },
        {
          path: 'finance',
          name: 'admin-erp-finance',
          component: () => import('../views/admin/erp/AdminErpFinanceView.vue'),
          meta: { title: 'Tài Chính & Chia Lãi 50/50', requiresAuth: true, permission: 'finance.dashboard' }
        },
        {
          path: 'quotes',
          name: 'admin-quotes',
          component: () => import('../views/admin/AdminQuotesView.vue'),
          meta: { title: 'Quản Lý Yêu Cầu Báo Giá', requiresAuth: true, permission: 'quotes.view' }
        },
        {
          path: 'products',
          name: 'admin-products',
          component: () => import('../views/admin/AdminProductsView.vue'),
          meta: { title: 'Quản Lý Ấn Phẩm In', requiresAuth: true, permission: 'products.manage' }
        },
        {
          path: 'pricing',
          name: 'admin-pricing',
          component: () => import('../views/admin/AdminPricingView.vue'),
          meta: { title: 'Cấu Hình Bảng Giá Từng Sản Phẩm', requiresAuth: true, permission: 'pricing.manage' }
        },
        {
          path: 'products/create',
          name: 'admin-products-create',
          component: () => import('../views/admin/AdminProductFormView.vue'),
          meta: { title: 'Thêm Mới Ấn Phẩm In', requiresAuth: true, permission: 'products.manage' }
        },
        {
          path: 'products/:id/edit',
          name: 'admin-products-edit',
          component: () => import('../views/admin/AdminProductFormView.vue'),
          meta: { title: 'Chỉnh Sửa Ấn Phẩm In', requiresAuth: true, permission: 'products.manage' }
        },
        {
          path: 'categories',
          name: 'admin-categories',
          component: () => import('../views/admin/AdminCategoriesView.vue'),
          meta: { title: 'Quản Lý Danh Mục Nhóm In', requiresAuth: true, permission: 'categories.manage' }
        },
        {
          path: 'categories/create',
          name: 'admin-categories-create',
          component: () => import('../views/admin/AdminCategoryFormView.vue'),
          meta: { title: 'Thêm Mới Danh Mục Nhóm In', requiresAuth: true, permission: 'categories.manage' }
        },
        {
          path: 'categories/:id/edit',
          name: 'admin-categories-edit',
          component: () => import('../views/admin/AdminCategoryFormView.vue'),
          meta: { title: 'Chỉnh Sửa Danh Mục Nhóm In', requiresAuth: true, permission: 'categories.manage' }
        },
        {
          path: 'banners',
          name: 'admin-banners',
          component: () => import('../views/admin/AdminBannersView.vue'),
          meta: { title: 'Quản Lý Banner & Slider', requiresAuth: true, permission: 'banners.manage' }
        },
        {
          path: 'banners/create',
          name: 'admin-banners-create',
          component: () => import('../views/admin/AdminBannerFormView.vue'),
          meta: { title: 'Thêm Mới Banner & Thẻ Quảng Cáo', requiresAuth: true, permission: 'banners.manage' }
        },
        {
          path: 'banners/:id/edit',
          name: 'admin-banners-edit',
          component: () => import('../views/admin/AdminBannerFormView.vue'),
          meta: { title: 'Chỉnh Sửa Banner & Thẻ Quảng Cáo', requiresAuth: true, permission: 'banners.manage' }
        },
        {
          path: 'posts',
          name: 'admin-posts',
          component: () => import('../views/admin/AdminPostsView.vue'),
          meta: { title: 'Quản Lý Bài Viết & Cẩm Nang', requiresAuth: true, permission: 'posts.manage' }
        },
        {
          path: 'posts/create',
          name: 'admin-posts-create',
          component: () => import('../views/admin/AdminPostFormView.vue'),
          meta: { title: 'Đăng Bài Viết Mới', requiresAuth: true, permission: 'posts.manage' }
        },
        {
          path: 'posts/:id/edit',
          name: 'admin-posts-edit',
          component: () => import('../views/admin/AdminPostFormView.vue'),
          meta: { title: 'Chỉnh Sửa Bài Viết', requiresAuth: true, permission: 'posts.manage' }
        },
        {
          path: 'settings',
          name: 'admin-settings',
          component: () => import('../views/admin/AdminSettingsView.vue'),
          meta: { title: 'Cài Đặt Hệ Thống & SEO', requiresAuth: true, permission: 'settings.manage' }
        },
        {
          path: 'users',
          name: 'admin-users',
          component: () => import('../views/admin/AdminUsersView.vue'),
          meta: { title: 'Quản Lý Nhân Sự & Tài Khoản', requiresAuth: true, permission: 'users.view' }
        },
        {
          path: 'roles',
          name: 'admin-roles',
          component: () => import('../views/admin/AdminRolesView.vue'),
          meta: { title: 'Ma Trận Phân Quyền & Vai Trò', requiresAuth: true, permission: 'users.manage' }
        }
      ]
    },

    // Fallback 404
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
      meta: { title: '404 - Trang không tồn tại' }
    }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

router.beforeEach((to, from, next) => {
  // Start top progress bar if navigating between different routes
  if (to.path !== from.path) {
    startNavLoading()
    const staleSchema = document.querySelector('script[data-schema="dynamic"]')
    if (staleSchema) {
      staleSchema.remove()
    }
  }

  // Reset route metadata before asynchronous page-specific SEO is applied.
  const resolvedTitle = to.meta.title
    ? ((to.meta.exactTitle || /nhật nguyên/i.test(to.meta.title))
      ? to.meta.title
      : `${to.meta.title} | In Ấn Nhật Nguyên`)
    : 'In Ấn Nhật Nguyên - In Nhanh 24H, Giá Gốc Tận Xưởng TPHCM'

  if (to.path !== from.path && !isAdminPath(to.path)) {
    setMetaTags({ title: resolvedTitle, url: to.path })
  }
  document.title = resolvedTitle

  // Tắt tuyệt đối GA4 ngay khi bước vào vùng Admin (kể cả trên cùng 1 tab)
  setAnalyticsAdminMode(isAdminPath(to.path))

  // Security: Prevent search engines and crawlers from indexing admin pages
  let robotsMeta = document.querySelector('meta[name="robots"]')
  if (!robotsMeta) {
    robotsMeta = document.createElement('meta')
    robotsMeta.name = 'robots'
    document.head.appendChild(robotsMeta)
  }
  if (to.path.startsWith('/he-thong-admin')) {
    robotsMeta.content = 'noindex, nofollow, noarchive, nosnippet'
  } else if (to.name === 'not-found') {
    robotsMeta.content = 'noindex, follow'
  } else if (to.path === '/yeu-cau-bao-gia' && to.query.product !== undefined) {
    robotsMeta.content = 'noindex, follow'
  } else {
    robotsMeta.content = 'index, follow'
  }

  // Admin authentication guard
  const token = getAdminToken()
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!token) {
      finishNavLoading()
      return next({ path: '/he-thong-admin/login', query: { redirect: to.fullPath } })
    }

    // Permission authorization check
    const matchedRecord = to.matched.slice().reverse().find(record => record.meta.permission)
    if (matchedRecord && matchedRecord.meta.permission) {
      if (!can(matchedRecord.meta.permission)) {
        finishNavLoading()
        alert(`Bạn không có quyền truy cập trang này (${matchedRecord.meta.permission}).`)
        return next('/he-thong-admin/dashboard')
      }
    }
  } else if (to.path === '/he-thong-admin/login' && token) {
    finishNavLoading()
    return next('/he-thong-admin/dashboard')
  }

  next()
})

  router.afterEach((to, from) => {
    finishNavLoading()
    if (!to.path.startsWith('/he-thong-admin')) {
      setCanonicalLink(to.path)
      if (!to.meta?.deferAnalytics && to.name !== 'not-found') {
        trackPageView({
          path: to.path,
          title: document.title,
          pageType: to.meta?.pageType || 'other',
          entityTitle: to.meta?.title || document.title
        })
      }
    }
  })

  // Automatically recover when Vite deployment changes chunk hashes or network fails
  router.onError((error, to) => {
    finishNavLoading()
    const errorMsg = String(error?.message || error || '')
    const isChunkLoadFailed =
      error?.name === 'ChunkLoadError' ||
      /loading chunk/i.test(errorMsg) ||
      /failed to fetch dynamically imported module/i.test(errorMsg) ||
      /importing a module script failed/i.test(errorMsg) ||
      /expected a javascript-or-wasm module script/i.test(errorMsg) ||
      /mime type of "text\/html"/i.test(errorMsg)

    if (isChunkLoadFailed) {
      const targetUrl = to?.fullPath || window.location.href
      const key = `vite_chunk_reload_${targetUrl}`
      const lastReload = sessionStorage.getItem(key)
      const now = Date.now()

      // Chỉ tự reload 1 lần trong 10 giây để tránh reload loop vô tận
      if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
        sessionStorage.setItem(key, now.toString())
        window.location.href = targetUrl
        return
      }
    }

    console.error('[Router Error]', error)
  })

  export default router

