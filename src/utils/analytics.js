/**
 * Hệ thống đo lường GA4 sạch & gửi sự kiện về Backend (chống đếm ảo Admin / Bot / F5)
 * - Tuyệt đối không nạp gtag.js và không gửi event khi đang ở /he-thong-admin/*
 * - Tắt auto page_view của GA4 để chỉ bắn page_view sau khi có <title> thật của sản phẩm/bài viết
 * - Hỗ trợ 4 Key Events chuyển đổi: click_zalo, click_hotline, calculate_price, submit_quote
 */

const API_BASE = '/api/v1'
const SESSION_KEY = 'nn_analytics_sid'

let gaMeasurementId = ''
let gaInitialized = false
let lastTrackedPageKey = ''
let lastTrackedPageAt = 0
let lastCalcEventAt = 0

export function isAdminPath(path = window.location.pathname) {
  const p = String(path || '').toLowerCase()
  return (
    p.startsWith('/he-thong-admin') ||
    p.startsWith('/admin') ||
    p.startsWith('/he-thong-nn')
  )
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

/**
 * Nạp Google Analytics 4 (CHỈ chạy trên trang khách hàng, chặn tuyệt đối trên Admin)
 */
export function initGA4(measurementId) {
  const gaId = String(measurementId || '').trim()
  if (!gaId || isAdminPath()) return
  gaMeasurementId = gaId

  if (gaInitialized || document.querySelector(`script[src*="${gaId}"]`)) {
    gaInitialized = true
    return
  }

  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments)
  }

  const gaScript = document.createElement('script')
  gaScript.async = true
  gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
  document.head.appendChild(gaScript)

  window.gtag('js', new Date())
  // Tắt auto page_view để tránh GA4 ghi nhầm tiêu đề chung "Chi tiết ấn phẩm & Tính giá"
  window.gtag('config', gaId, { send_page_view: false })
  gaInitialized = true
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
  const now = Date.now()
  const pageKey = `${cleanPath}::${title}`
  if (pageKey === lastTrackedPageKey && now - lastTrackedPageAt < 2500) {
    return
  }
  lastTrackedPageKey = pageKey
  lastTrackedPageAt = now

  // 1. Gửi page_view chuẩn lên GA4 (nếu đã nạp)
  if (typeof window.gtag === 'function' && gaMeasurementId) {
    window.gtag('event', 'page_view', {
      page_path: cleanPath,
      page_title: title || document.title,
      page_location: `https://dichvuinnhatnguyen.vn${cleanPath}`
    })
  }

  // 2. Gửi về Backend để thống kê lượt xem thật trong Admin Dashboard
  postBeacon('/analytics/view', {
    path: cleanPath,
    page_type: pageType,
    entity_slug: entitySlug || null,
    entity_title: (entityTitle || title || '').slice(0, 200),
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
  if (typeof window.gtag === 'function') {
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
