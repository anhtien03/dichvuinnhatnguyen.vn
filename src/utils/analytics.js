/**
 * Hệ thống đo lường GA4 sạch & gửi sự kiện về Backend (chống đếm ảo Admin / Bot / F5)
 * - Tuyệt đối không nạp gtag.js và không gửi event khi đang ở /he-thong-admin/*
 * - Bật cờ window['ga-disable-<ID>'] khi chuyển vào trang Admin trên cùng tab
 * - Có hàng đợi pendingGaPageView để không bao giờ mất page_view đầu tiên khi GA4 đang tải bất đồng bộ
 * - Hỗ trợ 4 Key Events chuyển đổi: click_zalo, click_hotline, calculate_price, submit_quote
 */

const API_BASE = '/api/v1'
const SESSION_KEY = 'nn_analytics_sid'

let gaMeasurementId = ''
let gaInitialized = false
let pendingGaPageView = null

let lastGaKey = ''
let lastGaAt = 0
let lastBackendKey = ''
let lastBackendAt = 0
let lastCalcEventAt = 0

export function isAdminPath(path = window.location.pathname) {
  const p = String(path || '').toLowerCase()
  return (
    p.startsWith('/he-thong-admin') ||
    p.startsWith('/admin') ||
    p.startsWith('/he-thong-nn')
  )
}

/**
 * Bật/tắt hoàn toàn GA4 ở mức global flag khi điều hướng qua lại Admin <-> Khách
 */
export function setAnalyticsAdminMode(isAdmin) {
  if (!gaMeasurementId) return
  window[`ga-disable-${gaMeasurementId}`] = Boolean(isAdmin)
}

function getSessionId() {
  try {
    let sid = sessionStorage.getItem(SESSION_KEY)
    if (!sid) {
      sid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
      sessionStorage.setItem(SESSION_KEY, sid)
    }
    return sid
  } catch {
    return 'anon'
  }
}

function postBeacon(endpoint, payload) {
  try {
    fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {})
  } catch {
    // ignore network errors
  }
}

function sendGaPageView({ cleanPath, title }) {
  if (!gaInitialized || !gaMeasurementId || typeof window.gtag !== 'function') return false
  if (isAdminPath(cleanPath)) return false

  const now = Date.now()
  const key = `${cleanPath}::${title}`
  if (key === lastGaKey && now - lastGaAt < 2500) return true

  lastGaKey = key
  lastGaAt = now
  window[`ga-disable-${gaMeasurementId}`] = false

  window.gtag('event', 'page_view', {
    page_path: cleanPath,
    page_title: title || document.title,
    page_location: `https://dichvuinnhatnguyen.vn${cleanPath}`
  })
  return true
}

/**
 * Nạp Google Analytics 4 (CHỈ chạy trên trang khách hàng, chặn tuyệt đối trên Admin)
 */
export function initGA4(measurementId) {
  const gaId = String(measurementId || '').trim()
  if (!gaId || isAdminPath()) return
  gaMeasurementId = gaId
  window[`ga-disable-${gaId}`] = false

  if (!gaInitialized && !document.querySelector(`script[src*="${gaId}"]`)) {
    window.dataLayer = window.dataLayer || []
    window.gtag = window.gtag || function gtag() {
      window.dataLayer.push(arguments)
    }

    const gaScript = document.createElement('script')
    gaScript.async = true
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
    document.head.appendChild(gaScript)

    window.gtag('js', new Date())
    // Tắt auto page_view để tránh GA4 ghi nhầm tiêu đề chung trước khi API tải xong tên sản phẩm
    window.gtag('config', gaId, { send_page_view: false })
  }

  gaInitialized = true

  // Xả ngay page_view đầu tiên nếu trackPageView đã chạy trước lúc initGA4 hoàn tất
  if (pendingGaPageView && !isAdminPath(pendingGaPageView.cleanPath)) {
    const queued = pendingGaPageView
    pendingGaPageView = null
    sendGaPageView(queued)
  }
}

/**
 * Ghi nhận 1 lượt xem trang thật (GA4 + Backend chống F5 30 phút / chặn Bot)
 */
export function trackPageView({
  path = window.location.pathname,
  title = document.title,
  pageType = 'other',
  entitySlug = null,
  entityTitle = null
} = {}) {
  if (isAdminPath(path)) return

  const cleanPath = String(path || '/').replace(/\/+$/, '') || '/'
  const finalTitle = title || document.title

  // 1. Gửi page_view lên GA4 (hoặc xếp hàng đợi nếu GA4 chưa nạp xong từ settings)
  const sentToGa = sendGaPageView({ cleanPath, title: finalTitle })
  if (!sentToGa) {
    pendingGaPageView = { cleanPath, title: finalTitle }
  }

  // 2. Gửi về Backend (tách dedup độc lập với GA4)
  const now = Date.now()
  const backendKey = `${cleanPath}::${finalTitle}`
  if (backendKey === lastBackendKey && now - lastBackendAt < 2500) {
    return
  }
  lastBackendKey = backendKey
  lastBackendAt = now

  postBeacon('/analytics/view', {
    path: cleanPath,
    page_type: pageType,
    entity_slug: entitySlug || null,
    entity_title: (entityTitle || finalTitle || '').slice(0, 200),
    session_id: getSessionId(),
    referer: document.referrer ? document.referrer.slice(0, 255) : null
  })
}

/**
 * Ghi nhận 4 Key Events chuyển đổi: click_zalo, click_hotline, calculate_price, submit_quote
 */
export function trackEvent(eventName, {
  path = window.location.pathname,
  entitySlug = null,
  entityTitle = null,
  meta = {}
} = {}) {
  if (isAdminPath(path)) return
  const allowed = ['click_zalo', 'click_hotline', 'calculate_price', 'submit_quote']
  if (!allowed.includes(eventName)) return

  // Chống spam khi khách kéo/bấm đổi nhiều thông số tính giá liên tiếp
  if (eventName === 'calculate_price') {
    const now = Date.now()
    if (now - lastCalcEventAt < 5000) return
    lastCalcEventAt = now
  }

  const cleanPath = String(path || '/').replace(/\/+$/, '') || '/'

  // 1. Gửi Key Event lên GA4
  if (gaInitialized && typeof window.gtag === 'function') {
    window.gtag('event', eventName, {
      page_path: cleanPath,
      product_slug: entitySlug || undefined,
      product_name: entityTitle || undefined,
      ...meta
    })
  }

  // 2. Gửi về Backend để lưu thống kê chuyển đổi
  postBeacon('/analytics/event', {
    event_name: eventName,
    path: cleanPath,
    entity_slug: entitySlug || null,
    entity_title: entityTitle ? String(entityTitle).slice(0, 200) : null,
    session_id: getSessionId(),
    meta
  })
}
