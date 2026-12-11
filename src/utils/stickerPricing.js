/**
 * ENGINE TÍNH GIÁ & BÌNH TEM NHÃN DECAL NÂNG CAO
 * - 5 khổ giấy (33×48.3, 32×36, 33×36, 33×43, 32×33) + lề máy bế AVITECH / GRAPHTEC.
 * - Tiền in dùng chung bảng Click A4 lũy tiến 15 bậc với Tính giá In Nhanh.
 * - Bình tem: lưới thẳng, lưới xoay, dải trộn (thẳng + xoay), xếp so le tổ ong cho tem tròn / oval.
 * - Số tem/tờ dùng để TÍNH GIÁ và để VẼ PREVIEW lấy từ cùng 1 engine => luôn khớp nhau.
 */

import { DEFAULT_CLICK_TIERS, calculateProgressiveClickCost } from './quickPrintPricing'

const SHARED_CLICK_TIER_STORAGE_KEY = 'nhatnguyen_quick_print_click_tiers_v1'

function loadSharedClickTiers() {
  try {
    const raw = localStorage.getItem(SHARED_CLICK_TIER_STORAGE_KEY)
    if (!raw) return DEFAULT_CLICK_TIERS
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // ignore
  }
  return DEFAULT_CLICK_TIERS
}

export function formatVnd(amount) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(amount) || 0))
}

// ============================================================================
// CẤU HÌNH
// ============================================================================

export const ADVANCED_STICKER_SHEETS = [
  { id: '33x48.3', label: '33x48.3', widthMm: 330, heightMm: 483, clickFactor: 2.1 },
  { id: '32x36', label: '32x36cm', widthMm: 320, heightMm: 360, clickFactor: 1.5 },
  { id: '33x36', label: '33x36cm', widthMm: 330, heightMm: 360, clickFactor: 1.5 },
  { id: '33x43', label: '33x43cm', widthMm: 330, heightMm: 430, clickFactor: 2.0 },
  { id: '32x33', label: '32x33', widthMm: 320, heightMm: 330, clickFactor: 1.2 }
]

export const REGISTRATION_MARK_TYPES = [
  { id: 'circle', label: 'Boong tròn Ø5mm', short: 'Tròn Ø5mm' },
  { id: 'l_mark', label: 'Boong chữ L (5mm)', short: 'Chữ L 5mm' },
  { id: 'square', label: 'Boong vuông 4mm', short: 'Vuông 4mm' }
]

export const CUTTER_MACHINE_PRESETS = {
  avitech: {
    id: 'avitech',
    name: 'AVITECH (CameraCut)',
    defaultRegMark: 'circle',
    margins: { top: 8, bottom: 8, left: 8, right: 8 },
    dieCutRatePerSheet: 750
  },
  graphtec: {
    id: 'graphtec',
    name: 'GRAPHTEC',
    defaultRegMark: 'l_mark',
    margins: { top: 22, bottom: 35, left: 20, right: 20 },
    dieCutRatePerSheet: 1200
  },
  custom: {
    id: 'custom',
    name: 'Tùy chỉnh',
    defaultRegMark: 'circle',
    margins: { top: 8, bottom: 8, left: 8, right: 8 },
    dieCutRatePerSheet: 750
  }
}

/** Hệ số click A4 theo chiều dài tờ (mm) — dùng cho các khổ riêng của từng loại decal */
export function clickFactorForSheet(heightMm) {
  const h = Math.max(Number(heightMm) || 0, 0)
  if (h <= 330) return 1.2
  if (h <= 360) return 1.5
  if (h <= 390) return 1.8
  if (h <= 430) return 2.0
  return 2.1
}

function fixedSheet(wCm, hCm) {
  const widthMm = Math.round(wCm * 10)
  const heightMm = Math.round(hCm * 10)
  return { id: `${wCm}x${hCm}`, label: `${wCm}x${hCm}cm`, widthMm, heightMm, clickFactor: clickFactorForSheet(heightMm) }
}

/**
 * Loại decal. Nếu có `sheets` => chỉ bình trên đúng khổ giấy riêng của loại decal đó;
 * nếu không => bình tự động trên 5 khổ chuẩn (ADVANCED_STICKER_SHEETS).
 */
export const ADVANCED_DECAL_TYPES = [
  // Nhóm bình tự động 5 khổ giấy chuẩn
  { id: 'nhua_mo_nmst', name: 'Decal Nhựa mờ NMST (5 khổ giấy)', ratePerM2: 25370, allowWhiteInk: false },
  { id: 'nhua_sua', name: 'Decal Nhựa sữa (5 khổ giấy)', ratePerM2: 25370, allowWhiteInk: false },
  { id: 'nhua_trong', name: 'Decal Nhựa trong (5 khổ giấy)', ratePerM2: 26500, allowWhiteInk: true },
  { id: 'giay_de_vang', name: 'Decal Giấy đế vàng/trắng (5 khổ giấy)', ratePerM2: 14500, allowWhiteInk: false },
  { id: 'kraft', name: 'Decal Kraft (5 khổ giấy)', ratePerM2: 16500, allowWhiteInk: true },
  { id: 'xi_bac', name: 'Decal Xi bạc (5 khổ giấy)', ratePerM2: 32000, allowWhiteInk: true },
  { id: 'bay_mau', name: 'Decal 7 màu Hologram (5 khổ giấy)', ratePerM2: 38000, allowWhiteInk: true },
  { id: 'vo_bao_hanh', name: 'Decal Vỡ bảo hành (5 khổ giấy)', ratePerM2: 85000, allowWhiteInk: false },

  // Nhóm decal khổ giấy cố định
  { id: 'giay_33x39', name: 'Decal giấy 33x39', ratePerM2: 14500, allowWhiteInk: false, sheets: [fixedSheet(33, 39)] },
  { id: 'nhua_duc_33x39', name: 'Decal nhựa đục 33x39', ratePerM2: 25370, allowWhiteInk: false, sheets: [fixedSheet(33, 39)] },
  { id: 'nhua_bong_27x48', name: 'Decal nhựa bóng 27x48.5', ratePerM2: 25370, allowWhiteInk: false, sheets: [fixedSheet(27, 48.5)] },
  { id: 'nhua_trong_33x39', name: 'Decal nhựa trong 33x39', ratePerM2: 26500, allowWhiteInk: true, sheets: [fixedSheet(33, 39)] },
  { id: 'xi_bong_33x39', name: 'Decal xi bóng 33x39', ratePerM2: 32000, allowWhiteInk: true, sheets: [fixedSheet(33, 39)] },
  { id: 'kraft_32x35', name: 'Decal giấy Kraft 32x35.3', ratePerM2: 16500, allowWhiteInk: true, sheets: [fixedSheet(32, 35.3)] },
  { id: 'bay_mau_26x36', name: 'Decal 7 màu 26.5x36', ratePerM2: 38000, allowWhiteInk: true, sheets: [fixedSheet(26.5, 36)] },
  { id: 'xi_bac_bong_32x35', name: 'Decal xi bạc bóng 32x35.6', ratePerM2: 32000, allowWhiteInk: true, sheets: [fixedSheet(32, 35.6)] },
  { id: 'xi_bac_mo_32x33', name: 'Decal xi bạc mờ 32x33', ratePerM2: 32000, allowWhiteInk: true, sheets: [fixedSheet(32, 33)] },
  { id: 'xi_vang_32x35', name: 'Decal xi vàng 32.6x35.5', ratePerM2: 34000, allowWhiteInk: true, sheets: [fixedSheet(32.6, 35.5)] },
  { id: 'vo_deo_32x35', name: 'Decal vỡ dẻo 32x35.3', ratePerM2: 85000, allowWhiteInk: false, sheets: [fixedSheet(32, 35.3)] }
]

export const ADVANCED_LAMINATION_TYPES = [
  { id: 'none', name: 'Không', ratePerM2: 0, minFee: 0 },
  { id: 'glossy', name: 'Cán bóng', ratePerM2: 32300, minFee: 0 },
  { id: 'opat', name: 'OPAT', ratePerM2: 48000, minFee: 0 }
]

/** Kiểu đường bế cho "Hình phức tạp" (dùng để preview thực tế) */
export const COMPLEX_SHAPE_TYPES = [
  { id: 'flower', label: 'Hoa / Lượn sóng' },
  { id: 'star', label: 'Ngôi sao' },
  { id: 'heart', label: 'Trái tim' },
  { id: 'badge', label: 'Huy hiệu răng cưa' },
  { id: 'cloud', label: 'Đám mây' },
  { id: 'tag', label: 'Thẻ treo (tag)' }
]

const ROUND_SHAPES = ['circle', 'oval']

// ============================================================================
// ENGINE BÌNH TEM
// ============================================================================

function slots(len, item, gap) {
  if (item <= 0 || len < item) return 0
  return Math.floor((len + gap) / (item + gap) + 1e-9)
}

/**
 * Xếp so le (tổ ong) cho tem tròn / oval theo hàng ngang.
 * Hai elip giống nhau (đã nới thêm gap/2) không chồng nhau khi
 * khoảng cách trong không gian co giãn trục Y theo tỉ lệ a/b >= 2a  => lưới tổ ong co giãn là chính xác.
 * Trả về danh sách hàng: [{ offsetX, cols }]
 */
function hexRowsPlan(uW, uH, iw, ih, g) {
  const stepX = iw + g
  const stepY = (ih + g) * 0.8660254
  if (uW < iw || uH < ih) return null
  const rows = Math.floor((uH - ih) / stepY + 1e-9) + 1
  if (rows < 2) return null

  const colsAt = offset => Math.max(0, Math.floor((uW - offset - iw) / stepX + 1e-9) + 1)
  let best = null
  // Thử 2 kiểu: hàng đầu thẳng hoặc hàng đầu lệch nửa bước
  for (const firstOffset of [0, stepX / 2]) {
    const plan = []
    let count = 0
    for (let r = 0; r < rows; r++) {
      const offsetX = r % 2 === 0 ? firstOffset : (firstOffset === 0 ? stepX / 2 : 0)
      const cols = colsAt(offsetX)
      plan.push({ offsetX, cols })
      count += cols
    }
    if (!best || count > best.count) best = { plan, count, stepX, stepY }
  }
  return best
}

/**
 * Sinh các phương án bình cho 1 vùng bế. Mỗi phương án có count và build() trả về
 * các tem với tâm (cx, cy) + cờ rotated (xoay 90° so với kích thước gốc w × h).
 */
function buildCandidates(uW, uH, iw, ih, g, shape) {
  const candidates = []
  const isSquareLike = Math.abs(iw - ih) < 1e-6

  // 1. Lưới thẳng
  const c1 = slots(uW, iw, g)
  const r1 = slots(uH, ih, g)
  if (c1 > 0 && r1 > 0) {
    candidates.push({
      strategy: 'grid',
      strategyLabel: `Lưới thẳng ${c1} cột × ${r1} hàng`,
      count: c1 * r1,
      priority: 0,
      build: () => {
        const items = []
        for (let r = 0; r < r1; r++) {
          for (let c = 0; c < c1; c++) {
            items.push({ cx: c * (iw + g) + iw / 2, cy: r * (ih + g) + ih / 2, rotated: false })
          }
        }
        return items
      }
    })
  }

  if (!isSquareLike) {
    // 2. Lưới xoay 90°
    const c2 = slots(uW, ih, g)
    const r2 = slots(uH, iw, g)
    if (c2 > 0 && r2 > 0) {
      candidates.push({
        strategy: 'grid-rotated',
        strategyLabel: `Lưới xoay 90° ${c2} cột × ${r2} hàng`,
        count: c2 * r2,
        priority: 1,
        build: () => {
          const items = []
          for (let r = 0; r < r2; r++) {
            for (let c = 0; c < c2; c++) {
              items.push({ cx: c * (ih + g) + ih / 2, cy: r * (iw + g) + iw / 2, rotated: true })
            }
          }
          return items
        }
      })
    }

    // 3. Dải dọc trộn: k cột thẳng bên trái + phần còn lại cột xoay
    const maxK = slots(uW, iw, g)
    for (let k = 1; k <= maxK; k++) {
      const usedW = k * iw + (k - 1) * g
      const remW = uW - usedW - g
      const rc = slots(remW, ih, g)
      const rowsN = slots(uH, ih, g)
      const rowsR = slots(uH, iw, g)
      if (rc <= 0 || rowsN <= 0 || rowsR <= 0) continue
      candidates.push({
        strategy: 'v-strip',
        strategyLabel: `Dải trộn: ${k} cột thẳng + ${rc} cột xoay`,
        count: k * rowsN + rc * rowsR,
        priority: 2,
        build: () => {
          const items = []
          const hN = rowsN * ih + (rowsN - 1) * g
          const hR = rowsR * iw + (rowsR - 1) * g
          const hMax = Math.max(hN, hR)
          const oyN = (hMax - hN) / 2
          const oyR = (hMax - hR) / 2
          for (let c = 0; c < k; c++) {
            for (let r = 0; r < rowsN; r++) {
              items.push({ cx: c * (iw + g) + iw / 2, cy: oyN + r * (ih + g) + ih / 2, rotated: false })
            }
          }
          const x0 = usedW + g
          for (let c = 0; c < rc; c++) {
            for (let r = 0; r < rowsR; r++) {
              items.push({ cx: x0 + c * (ih + g) + ih / 2, cy: oyR + r * (iw + g) + iw / 2, rotated: true })
            }
          }
          return items
        }
      })
    }

    // 4. Dải ngang trộn: k hàng thẳng phía trên + phần còn lại hàng xoay
    const maxKr = slots(uH, ih, g)
    for (let k = 1; k <= maxKr; k++) {
      const usedH = k * ih + (k - 1) * g
      const remH = uH - usedH - g
      const rr = slots(remH, iw, g)
      const colsN = slots(uW, iw, g)
      const colsR = slots(uW, ih, g)
      if (rr <= 0 || colsN <= 0 || colsR <= 0) continue
      candidates.push({
        strategy: 'h-strip',
        strategyLabel: `Dải trộn: ${k} hàng thẳng + ${rr} hàng xoay`,
        count: k * colsN + rr * colsR,
        priority: 2,
        build: () => {
          const items = []
          const wN = colsN * iw + (colsN - 1) * g
          const wR = colsR * ih + (colsR - 1) * g
          const wMax = Math.max(wN, wR)
          const oxN = (wMax - wN) / 2
          const oxR = (wMax - wR) / 2
          for (let r = 0; r < k; r++) {
            for (let c = 0; c < colsN; c++) {
              items.push({ cx: oxN + c * (iw + g) + iw / 2, cy: r * (ih + g) + ih / 2, rotated: false })
            }
          }
          const y0 = usedH + g
          for (let r = 0; r < rr; r++) {
            for (let c = 0; c < colsR; c++) {
              items.push({ cx: oxR + c * (ih + g) + ih / 2, cy: y0 + r * (iw + g) + iw / 2, rotated: true })
            }
          }
          return items
        }
      })
    }
  }

  // 5. Xếp so le tổ ong cho tem tròn / oval (4 biến thể: hàng ngang / cột dọc × thẳng / xoay)
  if (ROUND_SHAPES.includes(shape)) {
    const variants = [
      { dir: 'row', rotated: false },
      { dir: 'col', rotated: false }
    ]
    if (!isSquareLike) {
      variants.push({ dir: 'row', rotated: true }, { dir: 'col', rotated: true })
    }

    variants.forEach(v => {
      // Kích thước tem trên tờ (sau khi xoay)
      const ew = v.rotated ? ih : iw
      const eh = v.rotated ? iw : ih
      // Với hướng cột: hoán đổi trục để dùng chung thuật toán hàng
      const plan = v.dir === 'row'
        ? hexRowsPlan(uW, uH, ew, eh, g)
        : hexRowsPlan(uH, uW, eh, ew, g)
      if (!plan || plan.count <= 0) return

      const dirLabel = v.dir === 'row' ? 'hàng ngang' : 'cột dọc'
      candidates.push({
        strategy: `hex-${v.dir}${v.rotated ? '-rotated' : ''}`,
        strategyLabel: `Xếp so le tổ ong theo ${dirLabel} (${plan.plan.length} ${v.dir === 'row' ? 'hàng' : 'cột'})${v.rotated ? ' • tem xoay 90°' : ''}`,
        count: plan.count,
        priority: 3,
        build: () => {
          const items = []
          const a = v.dir === 'row' ? ew : eh // kích thước theo trục "dọc hàng"
          const b = v.dir === 'row' ? eh : ew // kích thước theo trục "giữa các hàng"
          plan.plan.forEach((row, r) => {
            for (let c = 0; c < row.cols; c++) {
              const along = row.offsetX + c * plan.stepX + a / 2
              const across = r * plan.stepY + b / 2
              items.push(v.dir === 'row'
                ? { cx: along, cy: across, rotated: v.rotated }
                : { cx: across, cy: along, rotated: v.rotated })
            }
          })
          return items
        }
      })
    })
  }

  candidates.sort((x, y) => {
    if (y.count !== x.count) return y.count - x.count
    return x.priority - y.priority
  })
  return candidates
}

/**
 * Căn giữa toàn bộ cụm tem trong vùng bế (dựa trên khung bao thực tế của các tem),
 * giúp lề 4 phía đều nhau.
 */
function centerItems(items, iw, ih, ml, mt, uW, uH) {
  if (!items.length) return items
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  items.forEach(it => {
    const hw = (it.rotated ? ih : iw) / 2
    const hh = (it.rotated ? iw : ih) / 2
    minX = Math.min(minX, it.cx - hw)
    maxX = Math.max(maxX, it.cx + hw)
    minY = Math.min(minY, it.cy - hh)
    maxY = Math.max(maxY, it.cy + hh)
  })
  const dx = ml + (uW - (maxX - minX)) / 2 - minX
  const dy = mt + (uH - (maxY - minY)) / 2 - minY
  return items.map(it => ({ ...it, cx: it.cx + dx, cy: it.cy + dy }))
}

function normalizeLayoutInput(input) {
  const shape = input.shape || 'circle'
  const sw = Math.max(50, Number(input.sheetW) || 330)
  const sh = Math.max(50, Number(input.sheetH) || 483)
  const mt = Math.max(0, Number(input.marginTop ?? 8) || 0)
  const mb = Math.max(0, Number(input.marginBottom ?? 8) || 0)
  const ml = Math.max(0, Number(input.marginLeft ?? 8) || 0)
  const mr = Math.max(0, Number(input.marginRight ?? 8) || 0)
  const iw = Math.max(3, Number(input.w) || 30)
  const ih = shape === 'circle' || shape === 'square' ? iw : Math.max(3, Number(input.h) || 30)
  const g = Math.max(0, Number(input.gap ?? input.gapMm ?? 2) || 0)
  return { shape, sw, sh, mt, mb, ml, mr, iw, ih, g, uW: Math.max(1, sw - ml - mr), uH: Math.max(1, sh - mt - mb) }
}

/**
 * Sinh sơ đồ bình tem tối ưu (mm) trên 1 tờ.
 * withItems=false => chỉ tính số tem (dùng cho tính giá, nhanh).
 */
export function generateStickerLayout(input = {}, { withItems = true, maxRenderItems = 800 } = {}) {
  const p = normalizeLayoutInput(input)
  const candidates = buildCandidates(p.uW, p.uH, p.iw, p.ih, p.g, p.shape)
  const best = candidates[0] || null
  const count = best ? best.count : 0

  let items = []
  if (withItems && best) {
    items = centerItems(best.build(), p.iw, p.ih, p.ml, p.mt, p.uW, p.uH).slice(0, maxRenderItems)
  }

  const singleArea = ROUND_SHAPES.includes(p.shape) ? Math.PI * (p.iw / 2) * (p.ih / 2) : p.iw * p.ih
  const utilPct = Number(Math.min(100, ((count * singleArea) / (p.sw * p.sh)) * 100).toFixed(1))

  return {
    sheetW: p.sw,
    sheetH: p.sh,
    uW: p.uW,
    uH: p.uH,
    margins: { top: p.mt, bottom: p.mb, left: p.ml, right: p.mr },
    shape: p.shape,
    itemW: p.iw,
    itemH: p.ih,
    gap: p.g,
    count,
    fits: count > 0,
    strategy: best ? best.strategy : 'none',
    strategyLabel: best ? best.strategyLabel : 'Tem lớn hơn vùng bế',
    utilPct,
    truncated: count > maxRenderItems,
    items
  }
}

// ============================================================================
// ĐƯỜNG BẾ (DIE-LINE) THEO HÌNH DẠNG — path SVG căn tâm (0,0), kích thước w × h mm
// ============================================================================

function fitPolygon(points, w, h) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  points.forEach(([x, y]) => {
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minY = Math.min(minY, y)
    maxY = Math.max(maxY, y)
  })
  const sx = w / (maxX - minX || 1)
  const sy = h / (maxY - minY || 1)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  return points.map(([x, y]) => [(x - cx) * sx, (y - cy) * sy])
}

function polygonToPath(points) {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ') + ' Z'
}

function polarShape(fn, samples = 240) {
  const pts = []
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2
    const r = fn(t)
    pts.push([r * Math.cos(t - Math.PI / 2), r * Math.sin(t - Math.PI / 2)])
  }
  return pts
}

export function buildStickerShapePath(shape, w, h, complexType = 'flower') {
  const W = Math.max(1, Number(w) || 1)
  const H = Math.max(1, Number(h) || 1)
  const hw = W / 2
  const hh = H / 2

  if (shape === 'circle' || shape === 'oval') {
    return `M${-hw} 0 A${hw} ${hh} 0 1 0 ${hw} 0 A${hw} ${hh} 0 1 0 ${-hw} 0 Z`
  }

  if (shape === 'square' || shape === 'rect') {
    const r = Math.min(1.5, hw, hh)
    return `M${-hw + r} ${-hh} H${hw - r} Q${hw} ${-hh} ${hw} ${-hh + r} V${hh - r} Q${hw} ${hh} ${hw - r} ${hh} H${-hw + r} Q${-hw} ${hh} ${-hw} ${hh - r} V${-hh + r} Q${-hw} ${-hh} ${-hw + r} ${-hh} Z`
  }

  // Hình phức tạp
  let pts
  switch (complexType) {
    case 'star':
      pts = polarShape(t => {
        // Sao 5 cánh bo tròn nhẹ
        const k = Math.cos((5 * t) % (Math.PI * 2))
        return 0.62 + 0.38 * Math.pow((k + 1) / 2, 2.2)
      })
      break
    case 'heart': {
      pts = []
      for (let i = 0; i < 240; i++) {
        const t = (i / 240) * Math.PI * 2
        const x = 16 * Math.pow(Math.sin(t), 3)
        const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
        pts.push([x, y])
      }
      break
    }
    case 'badge':
      pts = polarShape(t => 0.93 + 0.07 * Math.cos(24 * t), 480)
      break
    case 'cloud':
      pts = polarShape(t => 0.84 + 0.16 * Math.abs(Math.sin(3.5 * t + 0.3)), 360)
      break
    case 'tag': {
      // Thẻ treo: chữ nhật vát góc trên + lỗ xỏ dây (lỗ vẽ riêng ở view)
      const c = 0.28
      pts = [
        [-0.5 + c, -0.5], [0.5 - c, -0.5], [0.5, -0.5 + c], [0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5 + c]
      ]
      break
    }
    case 'flower':
    default:
      pts = polarShape(t => 0.8 + 0.2 * Math.abs(Math.cos(4 * t)), 360)
      break
  }
  return polygonToPath(fitPolygon(pts, W, H))
}

// ============================================================================
// TÍNH GIÁ 5 KHỔ GIẤY
// ============================================================================

function calcProgressiveClick(clicks) {
  const tiers = loadSharedClickTiers()
  return calculateProgressiveClickCost(clicks, tiers).totalCost
}

export function calculateAdvancedStickerAllSheets(input) {
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1))
  const shape = input.shape || 'circle'

  const decal = ADVANCED_DECAL_TYPES.find(d => d.id === input.decalId) || ADVANCED_DECAL_TYPES[0]
  const lam = ADVANCED_LAMINATION_TYPES.find(l => l.id === input.laminationId) || ADVANCED_LAMINATION_TYPES[0]
  const cutter = CUTTER_MACHINE_PRESETS[input.machineId] || CUTTER_MACHINE_PRESETS.avitech
  const vatRate = input.vatRate != null ? Number(input.vatRate) : 8

  const sheetList = Array.isArray(decal.sheets) && decal.sheets.length ? decal.sheets : ADVANCED_STICKER_SHEETS
  const results = sheetList.map(sheet => {
    const layout = generateStickerLayout(
      { ...input, sheetW: sheet.widthMm, sheetH: sheet.heightMm, gap: input.gapMm },
      { withItems: false }
    )
    const itemsPerSheet = Math.max(1, layout.count)
    const sheetsNeeded = Math.max(1, Math.ceil(qty / itemsPerSheet))
    const areaM2 = (sheet.widthMm / 1000) * (sheet.heightMm / 1000)

    const decalCost = Math.round(areaM2 * decal.ratePerM2) * sheetsNeeded
    const billableClicks = Math.ceil(sheetsNeeded * sheet.clickFactor)
    const printCost = calcProgressiveClick(billableClicks)
    const laminationCost = lam.ratePerM2 > 0 ? Math.max(lam.minFee, Math.round(areaM2 * lam.ratePerM2) * sheetsNeeded) : 0
    const whiteInkCost = input.whiteInk ? Math.round(3000 * sheetsNeeded) : 0
    const shapeMult = shape === 'complex' ? 1.3 : 1.0
    const dieCutCost = input.dieCut ? Math.round(cutter.dieCutRatePerSheet * shapeMult * sheetsNeeded) : 0
    const sheetCutCost = input.sheetCut ? Math.max(30000, Math.round(500 * sheetsNeeded)) : 0

    const subtotal = decalCost + printCost + laminationCost + whiteInkCost + dieCutCost + sheetCutCost
    const vatAmount = Math.round((subtotal * vatRate) / 100)
    const totalWithVat = subtotal + vatAmount
    const unitPrice = Number((totalWithVat / qty).toFixed(1))

    return {
      sheet,
      fits: layout.fits,
      strategyLabel: layout.strategyLabel,
      itemsPerSheet,
      sheetsNeeded,
      billableClicks,
      decalCost,
      printCost,
      laminationCost,
      whiteInkCost,
      dieCutCost,
      sheetCutCost,
      subtotal,
      vatAmount,
      totalWithVat,
      unitPrice
    }
  })

  const valid = results.filter(r => r.fits)
  const pool = valid.length ? valid : results
  const sortedByTotal = [...pool].sort((a, b) => a.totalWithVat - b.totalWithVat)
  return {
    best: sortedByTotal[0],
    sheets: results
  }
}
