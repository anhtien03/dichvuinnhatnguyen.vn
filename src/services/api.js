// Central API client for In Ấn Nhật Nguyên

const API_BASE = '/api/v1'

export function getAdminToken() {
  return localStorage.getItem('admin_token') || ''
}

export function setAdminToken(token) {
  if (token) {
    localStorage.setItem('admin_token', token)
  } else {
    localStorage.removeItem('admin_token')
  }
}

export function getAdminUser() {
  const user = localStorage.getItem('admin_user')
  return user ? JSON.parse(user) : null
}

export function can(permissionSlug) {
  const user = getAdminUser()
  if (!user) return false
  if (user.is_super_admin) return true
  if (Array.isArray(user.permissions)) {
    if (permissionSlug.includes('|')) {
      return permissionSlug.split('|').some(p => user.permissions.includes(p.trim()))
    }
    return user.permissions.includes(permissionSlug)
  }
  return false
}

export function setAdminUser(user) {
  if (user) {
    localStorage.setItem('admin_user', JSON.stringify(user))
  } else {
    localStorage.removeItem('admin_user')
  }
}

// Retry only anonymous public reads; never replay mutations or admin requests.
async function fetchWithPublicRetry(url, options, eligible) {
  const maxRetries = eligible ? 2 : 0
  for (let attempt = 0; ; attempt++) {
    let response
    try {
      response = await fetch(url, options)
    } catch (error) {
      if (attempt >= maxRetries || error.name !== 'TypeError' || options.signal?.aborted) throw error
    }
    if (response && (attempt >= maxRetries || ![429, 502, 503, 504].includes(response.status))) return response
    let delay = 300 * (2 ** attempt) + Math.floor(Math.random() * 150)
    const retryAfter = response?.headers.get('Retry-After')
    if (retryAfter) {
      const seconds = Number(retryAfter)
      const wait = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retryAfter) - Date.now()
      if (Number.isFinite(wait)) delay = Math.max(delay, wait)
      else if (response.status === 429) return response
    } else if (response?.status === 429) {
      return response
    }
    // Do not hold the UI waiting for a long server cooldown.
    if (delay > 1500 || options.signal?.aborted) {
      if (response) return response
      throw new DOMException('Request aborted', 'AbortError')
    }
    await new Promise(resolve => setTimeout(resolve, delay))
    if (options.signal?.aborted) throw new DOMException('Request aborted', 'AbortError')
  }
}

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`
  const headers = {
    'Accept': 'application/json',
    ...(options.headers || {})
  }

  // Include Bearer token if available
  const token = getAdminToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  // If body is not FormData, ensure Content-Type is json
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(options.body)
  }

  const publicRead = !token && !options.signal && !options.body &&
    (options.method || 'GET').toUpperCase() === 'GET' &&
    /^\/(products|categories|posts)(\/[^/?]+)?(\?|$)|^\/(banners|settings)(\?|$)/.test(endpoint)
  const response = await fetchWithPublicRetry(url, {
    ...options,
    headers
  }, publicRead)

  // Handle Unauthorized
  if (response.status === 401 && !endpoint.includes('/auth/login')) {
    setAdminToken(null)
    setAdminUser(null)
    if (window.location.pathname.startsWith('/he-thong-admin') && !window.location.pathname.includes('/login')) {
      window.location.href = '/he-thong-admin/login'
    }
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const errorMsg = data.message || (data.errors ? Object.values(data.errors).flat().join(', ') : 'Có lỗi xảy ra')
    const err = new Error(errorMsg)
    err.status = response.status
    err.retryAfter = response.headers.get('Retry-After')
    err.data = data
    throw err
  }

  // Clear client cache after any write/mutation request
  const method = (options.method || 'GET').toUpperCase()
  if (method !== 'GET') {
    cacheGeneration++
    publicCache.clear()
    inFlightRequests.clear()
    clearSessionPublicCache()
  }

  return data
}

// Client In-Memory + SessionStorage SWR Cache (chỉ lưu dữ liệu công khai trang chủ)
const publicCache = new Map()
const inFlightRequests = new Map()
let cacheGeneration = 0
const CACHE_TTL = 30 * 1000 // 30 giây trong RAM
const SESSION_CACHE_TTL = 5 * 60 * 1000 // 5 phút khi điều hướng SPA
function getBuildCacheToken() {
  if (typeof document === 'undefined') return 'v2'
  const entry = document.querySelector('script[type="module"][src]')?.getAttribute('src') || ''
  const match = entry.match(/index-([A-Za-z0-9_-]+)\.js/)
  return match ? match[1] : 'v2'
}
const SESSION_PREFIX = `inn_pub_${getBuildCacheToken()}:`

// Trên F5/reload trình duyệt, xóa cache sessionStorage cũ để luôn lấy banner/giá mới nhất từ server
if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
  try {
    const nav = performance.getEntriesByType('navigation')?.[0]
    if (nav && nav.type === 'reload' && typeof sessionStorage !== 'undefined') {
      const staleKeys = []
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i)
        if (k && k.startsWith('inn_pub_')) staleKeys.push(k)
      }
      staleKeys.forEach(k => sessionStorage.removeItem(k))
    }
  } catch {
    // Ignore
  }
}

  function buildPublicPath(endpoint, params = {}) {
    const search = new URLSearchParams(params)
      search.sort()
      const query = search.toString()
      return `${endpoint}${query ? '?' + query : ''}`
    }

    function readSessionCache(fullPath) {
      try {
        const raw = sessionStorage.getItem(SESSION_PREFIX + fullPath)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed.time !== 'number') return null
        if (Date.now() - parsed.time > SESSION_CACHE_TTL) {
          sessionStorage.removeItem(SESSION_PREFIX + fullPath)
          return null
        }
        return parsed
      } catch {
        return null
      }
    }

    function writeSessionCache(fullPath, data) {
      try {
        sessionStorage.setItem(SESSION_PREFIX + fullPath, JSON.stringify({ time: Date.now(), data }))
      } catch {
        // Ignore quota errors
      }
    }

    function clearSessionPublicCache() {
      try {
        const keysToRemove = []
        for (let i = 0; i < sessionStorage.length; i++) {
          const k = sessionStorage.key(i)
          if (k && k.startsWith(SESSION_PREFIX)) keysToRemove.push(k)
        }
        keysToRemove.forEach(k => sessionStorage.removeItem(k))
      } catch {
        // Ignore
      }
    }

    let seoBootstrapCache
    function normalizePathname(p) {
      try {
        return decodeURIComponent(String(p || '/'))
      } catch {
        return String(p || '/')
      }
    }

    export function resetSeoBootstrapCacheForTest() {
      seoBootstrapCache = undefined
    }

    export function readSeoBootstrap(fullPath) {
      if (typeof document === 'undefined' || getAdminToken()) return null
      if (seoBootstrapCache === undefined) {
        seoBootstrapCache = null
        const el = document.getElementById('public-seo-bootstrap')
        if (el && el.textContent) {
          try {
            const parsed = JSON.parse(el.textContent)
            if (
              parsed &&
              typeof parsed === 'object' &&
              typeof parsed.route === 'string' &&
              typeof parsed.generatedAt === 'number' &&
              typeof parsed.ttlMs === 'number' &&
              parsed.responses &&
              typeof parsed.responses === 'object'
            ) {
              seoBootstrapCache = parsed
            }
          } catch {
            seoBootstrapCache = null
          }
        }
      }
      if (!seoBootstrapCache) return null
      if (Date.now() - seoBootstrapCache.generatedAt > seoBootstrapCache.ttlMs) return null
      if (typeof window !== 'undefined' && normalizePathname(window.location.pathname) !== normalizePathname(seoBootstrapCache.route)) {
        return null
      }
      const responses = seoBootstrapCache.responses
      if (Object.prototype.hasOwnProperty.call(responses, fullPath)) {
        return responses[fullPath]
      }
      return null
    }

    function publicBootstrapOrRequest(fullPath) {
      if (getAdminToken()) return apiRequest(fullPath, { cache: 'no-store' })
      const bootstrapHit = readSeoBootstrap(fullPath)
      if (bootstrapHit !== null) {
        publicCache.set(fullPath, { time: Date.now(), data: bootstrapHit })
        return Promise.resolve(bootstrapHit)
      }
      return apiRequest(fullPath)
    }

    export function getCachedPublicSync(endpoint, params = {}) {
      if (getAdminToken()) return null
      const fullPath = buildPublicPath(endpoint, params)
      const mem = publicCache.get(fullPath)
      if (mem && (Date.now() - mem.time < CACHE_TTL)) {
        return mem.data
      }
      const bootstrapHit = readSeoBootstrap(fullPath)
      if (bootstrapHit !== null) {
        publicCache.set(fullPath, { time: Date.now(), data: bootstrapHit })
        return bootstrapHit
      }
      const sess = readSessionCache(fullPath)
      if (sess) {
        publicCache.set(fullPath, sess)
        return sess.data
      }
      return null
    }

    function fetchAndStorePublic(fullPath) {
      if (inFlightRequests.has(fullPath)) {
        return inFlightRequests.get(fullPath)
      }
      const generation = cacheGeneration
      const reqPromise = apiRequest(fullPath)
        .then(res => {
          if (generation === cacheGeneration) {
            publicCache.set(fullPath, { time: Date.now(), data: res })
            writeSessionCache(fullPath, res)
          }
          return res
        })
        .finally(() => {
          if (inFlightRequests.get(fullPath) === reqPromise) {
            inFlightRequests.delete(fullPath)
          }
        })
      inFlightRequests.set(fullPath, reqPromise)
      return reqPromise
    }

    function cachedPublicRequest(endpoint, params = {}) {
      const fullPath = buildPublicPath(endpoint, params)
      // Admin reads must be fresh and must not populate public storage.
      if (getAdminToken()) return apiRequest(fullPath, { cache: 'no-store' })
      const now = Date.now()
      const hit = publicCache.get(fullPath)
      if (hit && (now - hit.time < CACHE_TTL)) {
        return Promise.resolve(hit.data)
      }
      const bootstrapHit = readSeoBootstrap(fullPath)
      if (bootstrapHit !== null) {
        publicCache.set(fullPath, { time: now, data: bootstrapHit })
        return Promise.resolve(bootstrapHit)
      }
      const sessHit = readSessionCache(fullPath)
      if (sessHit) {
        publicCache.set(fullPath, sessHit)
        // Stale-while-revalidate ngầm nếu cache session cũ hơn 30s
        if (now - sessHit.time > 30 * 1000) {
          fetchAndStorePublic(fullPath).catch(() => { })
        }
        return Promise.resolve(sessHit.data)
      }
      return fetchAndStorePublic(fullPath)
    }

    // API Endpoints
    export const api = {
      // Public (Áp dụng cache tức thì khi chuyển trang qua lại, F5 sẽ xóa cache)
      getCategories: () => cachedPublicRequest('/categories'),
      getCategoryBySlug: (slug) => publicBootstrapOrRequest(`/categories/${slug}`),
      getProducts: (params = {}) => params.all ? apiRequest(buildPublicPath('/products', params), { cache: 'no-store' }) : cachedPublicRequest('/products', params),
      getProductBySlug: (slug) => apiRequest(`/products/${slug}`),
      getAdminProduct: (id) => apiRequest(`/products/${encodeURIComponent(id)}?all=1`, { cache: 'no-store' }),
      getBanners: (params = {}) => cachedPublicRequest('/banners', params),
      getPosts: (params = {}) => cachedPublicRequest('/posts', params),
      getPostBySlug: (slug) => publicBootstrapOrRequest(`/posts/${slug}`),
      submitQuote: (formData) => apiRequest('/quotes', { method: 'POST', body: formData }),
      getSettings: () => publicBootstrapOrRequest('/settings'),

      // Auth
      login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
      logout: () => apiRequest('/auth/logout', { method: 'POST' }),
      getMe: () => apiRequest('/auth/me'),

      // Admin Dashboard
      getDashboardStats: () => apiRequest('/admin/dashboard-stats'),

      // Admin Quotes
      getAdminQuotes: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/quotes${query ? '?' + query : ''}`)
      },
      getAdminQuoteDetail: (id) => apiRequest(`/admin/quotes/${id}`),
      updateAdminQuote: (id, data) => apiRequest(`/admin/quotes/${id}`, { method: 'PUT', body: data }),
      deleteAdminQuote: (id) => apiRequest(`/admin/quotes/${id}`, { method: 'DELETE' }),

      // Admin Products
      createAdminProduct: (data) => apiRequest('/admin/products', { method: 'POST', body: data }),
      updateAdminProductPricing: (id, data) => apiRequest(`/admin/products/${id}/pricing`, { method: 'PUT', body: data }),
      updateAdminProduct: (id, data) => apiRequest(`/admin/products/${id}`, { method: 'PUT', body: data }),
      deleteAdminProduct: (id) => apiRequest(`/admin/products/${id}`, { method: 'DELETE' }),

      // Admin Categories
      getAdminCategories: () => apiRequest('/admin/categories', { cache: 'no-store' }),
      createAdminCategory: (data) => apiRequest('/admin/categories', { method: 'POST', body: data }),
      updateAdminCategory: (id, data) => apiRequest(`/admin/categories/${id}`, { method: 'PUT', body: data }),
      deleteAdminCategory: (id) => apiRequest(`/admin/categories/${id}`, { method: 'DELETE' }),

      // Admin Banners
      getAdminBanners: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/banners${query ? '?' + query : ''}`)
      },
      getAdminBanner: (id) => apiRequest(`/admin/banners/${id}`),
      createAdminBanner: (data) => apiRequest('/admin/banners', { method: 'POST', body: data }),
      updateAdminBanner: (id, data) => apiRequest(`/admin/banners/${id}`, { method: 'PUT', body: data }),
      deleteAdminBanner: (id) => apiRequest(`/admin/banners/${id}`, { method: 'DELETE' }),
      toggleAdminBanner: (id) => apiRequest(`/admin/banners/${id}/toggle-active`, { method: 'POST' }),
      reorderAdminBanners: (orders) => apiRequest('/admin/banners/reorder', { method: 'POST', body: { orders } }),

      // Admin Posts & Articles
      getAdminPosts: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/posts${query ? '?' + query : ''}`)
      },
      getAdminPost: (id) => apiRequest(`/admin/posts/${id}`),
      createAdminPost: (data) => apiRequest('/admin/posts', { method: 'POST', body: data }),
      updateAdminPost: (id, data) => apiRequest(`/admin/posts/${id}`, { method: 'PUT', body: data }),
      deleteAdminPost: (id) => apiRequest(`/admin/posts/${id}`, { method: 'DELETE' }),
      toggleAdminPost: (id) => apiRequest(`/admin/posts/${id}/toggle-publish`, { method: 'POST' }),

      // Admin Settings
      updateAdminSettings: (data) => apiRequest('/admin/settings', { method: 'POST', body: data }),

      // Admin Media Library
      getAdminMedia: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/media${query ? '?' + query : ''}`)
      },
      uploadAdminMedia: (formData) => apiRequest('/admin/media/upload', { method: 'POST', body: formData }),
      deleteAdminMedia: (path) => apiRequest('/admin/media', { method: 'DELETE', body: { path } }),
      createAdminMediaFolder: (data) => apiRequest('/admin/media/folders', { method: 'POST', body: data }),
      deleteAdminMediaFolder: (folder) => apiRequest('/admin/media/folders', { method: 'DELETE', body: { folder } }),

      // ERP - Orders
      getErpOrders: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/orders${query ? '?' + query : ''}`)
      },
      getErpNextCode: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/orders/next-code${query ? '?' + query : ''}`)
      },
      getErpOrder: (id) => apiRequest(`/admin/erp/orders/${id}`),
      createErpOrder: (data) => apiRequest('/admin/erp/orders', { method: 'POST', body: data }),
      updateErpOrder: (id, data) => apiRequest(`/admin/erp/orders/${id}`, { method: 'PUT', body: data }),
      deleteErpOrder: (id) => apiRequest(`/admin/erp/orders/${id}`, { method: 'DELETE' }),
      updateErpOrderStage: (id, stage) => apiRequest(`/admin/erp/orders/${id}/stage`, { method: 'POST', body: { stage } }),
      addErpOrderPayment: (id, data, key) => apiRequest(`/admin/erp/orders/${id}/payments`, { method: 'POST', body: data, headers: key ? { 'Idempotency-Key': key } : {} }),
      updateErpOrderPayment: (paymentId, data) => apiRequest(`/admin/erp/order-payments/${paymentId}`, { method: 'PUT', body: data }),
      deleteErpOrderPayment: (paymentId) => apiRequest(`/admin/erp/order-payments/${paymentId}`, { method: 'DELETE' }),
      requestErpOrderDelete: (id, reason) => apiRequest(`/admin/erp/orders/${id}/request-delete`, { method: 'POST', body: { reason } }),
      getErpOrderVietQR: (id, bank = 'acb') => apiRequest(`/admin/erp/orders/${id}/vietqr?bank=${bank}`),

      // ERP - Customers & CRM
      getErpCustomers: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/customers${query ? '?' + query : ''}`)
      },
      searchErpCustomerPhone: (phone) => apiRequest(`/admin/erp/customers/search?phone=${encodeURIComponent(phone)}`),
      getErpDailyCare: (days = 15) => apiRequest(`/admin/erp/customers/daily-care?days=${days}`),
      createErpCustomer: (data) => apiRequest('/admin/erp/customers', { method: 'POST', body: data }),
      getErpCustomer: (id) => apiRequest(`/admin/erp/customers/${id}`),
      getErpCustomerCommissionStatement: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/customers/commission-statement${query ? '?' + query : ''}`)
      },
      updateErpCustomer: (id, data) => apiRequest(`/admin/erp/customers/${id}`, { method: 'PUT', body: data }),
      deleteErpCustomer: (id) => apiRequest(`/admin/erp/customers/${id}`, { method: 'DELETE' }),
      uploadErpCustomerDocuments: (id, formData) => apiRequest(`/admin/erp/customers/${id}/documents`, { method: 'POST', body: formData }),
      deleteErpCustomerDocument: (id, docId) => apiRequest(`/admin/erp/customers/${id}/documents/${encodeURIComponent(docId)}`, { method: 'DELETE' }),
      fetchErpCustomerDocumentBlob: async (id, docId, inline = false) => {
        const token = getAdminToken()
        const qs = inline ? '?inline=1' : ''
        const res = await fetch(`${API_BASE}/admin/erp/customers/${encodeURIComponent(id)}/documents/${encodeURIComponent(docId)}${qs}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: 'no-store'
        })
        if (!res.ok) throw new Error('Không thể tải file giấy tờ')
        return await res.blob()
      },
      importErpCustomers: (customers) => apiRequest('/admin/erp/customers/import', { method: 'POST', body: { customers } }),

      // ERP - Suppliers & Debt
      getErpSuppliers: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/suppliers${query ? '?' + query : ''}`)
      },
      createErpSupplier: (data) => apiRequest('/admin/erp/suppliers', { method: 'POST', body: data }),
      getErpSupplier: (id) => apiRequest(`/admin/erp/suppliers/${id}`),
      updateErpSupplier: (id, data) => apiRequest(`/admin/erp/suppliers/${id}`, { method: 'PUT', body: data }),
      deleteErpSupplier: (id) => apiRequest(`/admin/erp/suppliers/${id}`, { method: 'DELETE' }),
      payErpSupplier: (id, data) => apiRequest(`/admin/erp/suppliers/${id}/payments`, { method: 'POST', body: data }),
      updateErpSupplierPayment: (paymentId, data) => apiRequest(`/admin/erp/supplier-payments/${paymentId}`, { method: 'PUT', body: data }),
      deleteErpSupplierPayment: (paymentId) => apiRequest(`/admin/erp/supplier-payments/${paymentId}`, { method: 'DELETE' }),

      // ERP - Cashbook
      getErpCashbook: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/cashbook${query ? '?' + query : ''}`)
      },
      createErpCashbook: (data, key) => apiRequest('/admin/erp/cashbook', { method: 'POST', body: data, headers: key ? { 'Idempotency-Key': key } : {} }),
      getErpCashbookStats: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/cashbook/statistics${query ? '?' + query : ''}`)
      },
      getErpCashbookAccountLedger: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/cashbook/account-ledger${query ? '?' + query : ''}`)
      },
      updateErpCashbook: (id, data) => apiRequest(`/admin/erp/cashbook/${id}`, { method: 'PUT', body: data }),
      deleteErpCashbook: (id) => apiRequest(`/admin/erp/cashbook/${id}`, { method: 'DELETE' }),

      // ERP - Finance & Profit
      getErpDashboard: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/finance/dashboard${query ? '?' + query : ''}`)
      },
      getErpProfitSharing: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/erp/finance/profit-sharing${query ? '?' + query : ''}`)
      },

      // Google Indexing API
      getGoogleIndexingConfig: () => apiRequest('/admin/google-indexing/config'),
      saveGoogleIndexingConfig: (data) => apiRequest('/admin/google-indexing/config', { method: 'POST', body: data }),
      testGoogleIndexingConnection: () => apiRequest('/admin/google-indexing/test', { method: 'POST' }),
      publishGoogleIndexingUrl: (url, type = 'URL_UPDATED') => apiRequest('/admin/google-indexing/publish', { method: 'POST', body: { url, type } }),
      getGoogleIndexingMetadata: (url) => apiRequest(`/admin/google-indexing/metadata?url=${encodeURIComponent(url)}`),

      // AI SEO Optimization
      optimizeAdminSeo: (data) => apiRequest('/admin/seo/optimize', { method: 'POST', body: data }),

      // Real-View & Conversion Analytics
      getAdminAnalyticsSummary: (days = 30) => apiRequest(`/admin/analytics/summary?days=${days}`),

      // Users & Staff
      getAdminUsers: (params = {}) => {
        const query = new URLSearchParams(params).toString()
        return apiRequest(`/admin/users${query ? '?' + query : ''}`)
      },
      createAdminUser: (data) => apiRequest('/admin/users', { method: 'POST', body: data }),
      getAdminUserDetail: (id) => apiRequest(`/admin/users/${id}`),
      updateAdminUser: (id, data) => apiRequest(`/admin/users/${id}`, { method: 'PUT', body: data }),
      deleteAdminUser: (id) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
      toggleAdminUserActive: (id) => apiRequest(`/admin/users/${id}/toggle-active`, { method: 'POST' }),

      // Roles & Permissions
      getAdminRoles: () => apiRequest('/admin/roles'),
      createAdminRole: (data) => apiRequest('/admin/roles', { method: 'POST', body: data }),
      updateAdminRole: (id, data) => apiRequest(`/admin/roles/${id}`, { method: 'PUT', body: data }),
      deleteAdminRole: (id) => apiRequest(`/admin/roles/${id}`, { method: 'DELETE' }),
      getAdminPermissions: () => apiRequest('/admin/permissions'),
      updateRolePermissions: (roleId, permissionIds) => apiRequest(`/admin/roles/${roleId}/permissions`, { method: 'POST', body: { permission_ids: permissionIds } })
    }


