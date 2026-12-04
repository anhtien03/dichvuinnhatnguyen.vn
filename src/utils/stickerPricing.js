/**
 * ENGINE TÍNH GIÁ TEM NHÃN DECAL (18 BẬC LŨY TIẾN & 10 CHẤT LIỆU DECAL)
 * Khớp 100% quy chuẩn:
 * - Vùng in chuẩn 1 tờ: 280 × 300 mm, biên cắt +2 mm mỗi chiều.
 * - 18 bậc lũy tiến cộng dồn × 1.08 (VAT 8% chỉ áp dụng cho Tiền in cơ bản).
 * - 10 chất liệu decal + Cán màng (500đ/tờ) + Bế tem nhỏ (N >= 200 => +500đ/tờ).
 * - Đơn giá/tem = ceil(Tổng tạm / Q); Tổng tiền = Đơn giá × Q.
 */

export const STICKER_TIER_STORAGE_KEY = 'nhatnguyen_sticker_tiers_v1'

export const DEFAULT_STICKER_TIERS = [
  { id: 1, from: 1, to: 1, price: 100000 },
  { id: 2, from: 2, to: 2, price: 40000 },
  { id: 3, from: 3, to: 10, price: 20000 },
  { id: 4, from: 11, to: 20, price: 8000 },
  { id: 5, from: 21, to: 30, price: 5000 },
  { id: 6, from: 31, to: 40, price: 4500 },
  { id: 7, from: 41, to: 50, price: 4200 },
  { id: 8, from: 51, to: 100, price: 4000 },
  { id: 9, from: 101, to: 200, price: 3800 },
  { id: 10, from: 201, to: 300, price: 3600 },
  { id: 11, from: 301, to: 400, price: 3400 },
  { id: 12, from: 401, to: 500, price: 3200 },
  { id: 13, from: 501, to: 600, price: 3000 },
  { id: 14, from: 601, to: 700, price: 2800 },
  { id: 15, from: 701, to: 800, price: 2600 },
  { id: 16, from: 801, to: 900, price: 2400 },
  { id: 17, from: 901, to: 1000, price: 2300 },
  { id: 18, from: 1001, to: null, price: 2200 }
]

export const DECAL_MATERIALS = [
  { id: 'decal_giay', name: 'Decal giấy', pricePerSheet: 500, allowWhiteInk: false },
  { id: 'decal_kraft', name: 'Decal Kraft', pricePerSheet: 500, allowWhiteInk: false },
  { id: 'decal_kraft_trang', name: 'Decal Kraft lót trắng', pricePerSheet: 500, allowWhiteInk: true },
  { id: 'decal_nhua', name: 'Decal nhựa (sữa)', pricePerSheet: 1700, allowWhiteInk: false },
  { id: 'decal_nhua_trong', name: 'Decal nhựa trong', pricePerSheet: 1700, allowWhiteInk: true },
  { id: 'decal_xi_bac', name: 'Decal xi bạc', pricePerSheet: 1700, allowWhiteInk: true },
  { id: 'decal_7_mau', name: 'Decal 7 màu (Hologram)', pricePerSheet: 2300, allowWhiteInk: true },
  { id: 'decal_vai', name: 'Decal vải', pricePerSheet: 2300, allowWhiteInk: false },
  { id: 'decal_vo', name: 'Decal vỡ (tem bảo hành)', pricePerSheet: 9300, allowWhiteInk: false },
  { id: 'decal_bao_mat', name: 'Decal bảo mật chống gỡ', pricePerSheet: 13250, allowWhiteInk: false }
]

export const LAMINATION_OPTIONS = [
  { id: 'none', name: 'Không cán màng', pricePerSheet: 0 },
  { id: 'matte', name: 'Cán màng mờ', pricePerSheet: 500 },
  { id: 'glossy', name: 'Cán màng bóng', pricePerSheet: 500 }
]

export const STICKER_SIZE_PRESETS = [
  { label: 'Tròn 30mm', shape: 'circle', w: 30, h: 30 },
  { label: 'Tròn 40mm', shape: 'circle', w: 40, h: 40 },
  { label: 'Tròn/Vuông 50mm', shape: 'square', w: 50, h: 50 },
  { label: 'Chữ nhật 50×30mm', shape: 'rect', w: 50, h: 30 },
  { label: 'Chữ nhật 60×40mm', shape: 'rect', w: 60, h: 40 },
  { label: 'Chữ nhật 80×50mm', shape: 'rect', w: 80, h: 50 },
  { label: 'Chữ nhật 100×60mm', shape: 'rect', w: 100, h: 60 },
  { label: 'Tem nhỏ 15×15mm', shape: 'square', w: 15, h: 15 }
]

export const QUICK_MILESTONES = [100, 200, 300, 500, 1000, 2000, 3000, 5000, 10000]

export const FULL_MILESTONES = [
  100, 200, 300, 400, 500, 600, 700, 800, 900, 1000,
  2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000
]

export function loadStickerTiers() {
  try {
    const raw = localStorage.getItem(STICKER_TIER_STORAGE_KEY)
    if (!raw) return DEFAULT_STICKER_TIERS.map(t => ({ ...t }))
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // ignore storage errors
  }
  return DEFAULT_STICKER_TIERS.map(t => ({ ...t }))
}

export function saveStickerTiers(tiers) {
  try {
    localStorage.setItem(STICKER_TIER_STORAGE_KEY, JSON.stringify(tiers))
  } catch {
    // ignore storage errors
  }
}

export function resetStickerTiers() {
  try {
    localStorage.removeItem(STICKER_TIER_STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
  return DEFAULT_STICKER_TIERS.map(t => ({ ...t }))
}

/**
 * Bước 1: Tính số con/tờ (N) và số tờ cần in (S)
 * Vùng in mặc định: 280 × 300 mm, biên cắt +2 mm mỗi chiều.
 */
export function calculateStickerImposition(wMm, hMm, qty, sheetW = 280, sheetH = 300, marginMm = 2) {
  const w = Math.max(3, Number(wMm) || 3)
  const h = Math.max(3, Number(hMm) || 3)
  const q = Math.max(1, Math.floor(Number(qty) || 1))

  const wEff = w + marginMm
  const hEff = h + marginMm

  const n1Cols = Math.floor(sheetW / wEff)
  const n1Rows = Math.floor(sheetH / hEff)
  const n1 = n1Cols * n1Rows

  const n2Cols = Math.floor(sheetH / wEff)
  const n2Rows = Math.floor(sheetW / hEff)
  const n2 = n2Cols * n2Rows

  const rotated = n2 > n1
  const itemsPerSheet = Math.max(1, n1, n2)
  const sheetsNeeded = Math.max(1, Math.ceil(q / itemsPerSheet))

  return {
    w,
    h,
    wEff,
    hEff,
    sheetW,
    sheetH,
    cols: rotated ? n2Cols : n1Cols,
    rows: rotated ? n2Rows : n1Rows,
    rotated,
    itemsPerSheet,
    sheetsNeeded
  }
}

/**
 * Bước 2: Tính tiền in cơ bản theo 18 bậc lũy tiến × 1.08 (VAT 8%)
 */
export function calculateBasePrintCost(sheets, tiers = DEFAULT_STICKER_TIERS, vatMultiplier = 1.08) {
  const s = Math.max(1, Math.floor(Number(sheets) || 1))
  const sorted = [...tiers].sort((a, b) => Number(a.from) - Number(b.from))

  let rawTotalBeforeVat = 0
  let rawTotalWithVat = 0
  const breakdown = []

  for (const tier of sorted) {
    const from = Number(tier.from)
    const hasUpper = tier.to !== null && tier.to !== undefined && tier.to !== ''
    const to = hasUpper ? Number(tier.to) : Infinity
    const price = Math.max(0, Number(tier.price) || 0)

    if (s < from) break

    const countInTier = Math.max(0, Math.min(s, to) - from + 1)
    if (countInTier > 0) {
      const subBeforeVat = countInTier * price
      const subWithVat = subBeforeVat * vatMultiplier
      rawTotalBeforeVat += subBeforeVat
      rawTotalWithVat += subWithVat
      breakdown.push({
        id: tier.id,
        from,
        to: hasUpper ? to : null,
        sheets: countInTier,
        price,
        priceWithVat: Math.round(price * vatMultiplier),
        costBeforeVat: Math.round(subBeforeVat),
        costWithVat: Math.round(subWithVat)
      })
    }
  }

  return {
    basePrintBeforeVat: Math.round(rawTotalBeforeVat),
    basePrintWithVat: Math.round(rawTotalWithVat),
    breakdown
  }
}

/**
 * Tính trọn bộ báo giá tem nhãn decal
 */
export function calculateStickerQuote(input, tiers = DEFAULT_STICKER_TIERS) {
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1))
  const sheetW = Number(input.sheetW) || 280
  const sheetH = Number(input.sheetH) || 300
  const marginMm = input.marginMm != null ? Number(input.marginMm) : 2

  const isSquareOrCircle = input.shape === 'circle' || input.shape === 'square'
  const w = Math.max(3, Number(input.w) || 50)
  const h = isSquareOrCircle ? w : Math.max(3, Number(input.h) || 50)

  const imp = calculateStickerImposition(w, h, qty, sheetW, sheetH, marginMm)
  const printRes = calculateBasePrintCost(imp.sheetsNeeded, tiers, 1.08)

  const material = DECAL_MATERIALS.find(m => m.id === input.materialId) || DECAL_MATERIALS[0]
  const lamination = LAMINATION_OPTIONS.find(l => l.id === input.laminationId) || LAMINATION_OPTIONS[0]

  const decalCost = Math.round(material.pricePerSheet * imp.sheetsNeeded)
  const laminationCost = Math.round(lamination.pricePerSheet * imp.sheetsNeeded)
  const smallCutFee = imp.itemsPerSheet >= 200 ? 500 * imp.sheetsNeeded : 0

  // Phụ phí in phủ trắng (tùy chọn, mặc định 0đ/tờ theo spec gốc)
  const whiteInkEnabled = Boolean(input.whiteInkEnabled && material.allowWhiteInk)
  const whiteInkPerSheet = whiteInkEnabled ? Math.max(0, Number(input.whiteInkFeePerSheet) || 0) : 0
  const whiteInkCost = Math.round(whiteInkPerSheet * imp.sheetsNeeded)

  const rawSubtotal = Math.round(
    printRes.basePrintWithVat + decalCost + laminationCost + smallCutFee + whiteInkCost
  )

  // Hệ số điều chỉnh tùy chọn (nhiều mẫu +20%, mã biến đổi +20%, đen trắng -15%)
  let adjustedSubtotal = rawSubtotal
  if (input.multiDesignSurcharge) adjustedSubtotal = Math.round(adjustedSubtotal * 1.2)
  if (input.variableDataSurcharge) adjustedSubtotal = Math.round(adjustedSubtotal * 1.2)
  if (input.blackWhiteDiscount) adjustedSubtotal = Math.round(adjustedSubtotal * 0.85)

  // Bước 4: Đơn giá/tem làm tròn lên số nguyên; Tổng tiền = Đơn giá × Q
  const unitPrice = Math.ceil(adjustedSubtotal / qty)
  const totalAmount = unitPrice * qty

  // Giảm giá theo %
  const discountPct = Math.max(0, Math.min(100, Number(input.discountPct || 0)))
  const discountAmount = Math.round((totalAmount * discountPct) / 100)
  const finalAmount = totalAmount - discountAmount

  return {
    qty,
    w,
    h,
    shape: input.shape || 'square',
    imposition: imp,
    material,
    lamination,
    whiteInkEnabled,
    basePrintBeforeVat: printRes.basePrintBeforeVat,
    basePrintWithVat: printRes.basePrintWithVat,
    tierBreakdown: printRes.breakdown,
    decalCost,
    laminationCost,
    smallCutFee,
    whiteInkCost,
    surchargesTotal: decalCost + laminationCost + smallCutFee + whiteInkCost,
    rawSubtotal,
    adjustedSubtotal,
    unitPrice,
    totalAmount,
    discountPct,
    discountAmount,
    finalAmount
  }
}

export function buildMilestoneTable(input, milestones = QUICK_MILESTONES, tiers = DEFAULT_STICKER_TIERS) {
  return milestones.map(q => {
    const res = calculateStickerQuote({ ...input, qty: q }, tiers)
    return {
      qty: q,
      sheets: res.imposition.sheetsNeeded,
      basePrintWithVat: res.basePrintWithVat,
      surchargesTotal: res.surchargesTotal,
      unitPrice: res.unitPrice,
      totalAmount: res.finalAmount
    }
  })
}

export function formatVnd(amount) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(amount) || 0))
}

// ============================================================================
// CHẾ ĐỘ NÂNG CAO: BÌNH TEM NHÃN 5 KHỔ GIẤY + MÁY BẾ (AVITECH / GRAPHTEC)
// ============================================================================

export const ADVANCED_STICKER_SHEETS = [
  { id: '33x48.3', label: '33x48.3', widthMm: 330, heightMm: 483, clickFactor: 2.1 },
  { id: '32x36', label: '32x36cm', widthMm: 320, heightMm: 360, clickFactor: 1.5 },
  { id: '33x36', label: '33x36cm', widthMm: 330, heightMm: 360, clickFactor: 1.5 },
  { id: '33x43', label: '33x43cm', widthMm: 330, heightMm: 430, clickFactor: 2.0 },
  { id: '32x33', label: '32x33', widthMm: 320, heightMm: 330, clickFactor: 1.2 }
]

export const CUTTER_MACHINE_PRESETS = {
  avitech: {
    id: 'avitech',
    name: 'AVITECH',
    margins: { top: 8, bottom: 8, left: 8, right: 8 },
    dieCutRatePerSheet: 750
  },
  graphtec: {
    id: 'graphtec',
    name: 'GRAPHTEC',
    margins: { top: 15, bottom: 20, left: 10, right: 10 },
    dieCutRatePerSheet: 1200
  },
  custom: {
    id: 'custom',
    name: 'Tùy chỉnh',
    margins: { top: 8, bottom: 8, left: 8, right: 8 },
    dieCutRatePerSheet: 750
  }
}

export const ADVANCED_DECAL_TYPES = [
  { id: 'nhua_mo_nmst', name: 'Decal Nhựa mờ NMST (5 khổ giấy)', ratePerM2: 25370, allowWhiteInk: false },
  { id: 'nhua_sua', name: 'Decal Nhựa sữa (5 khổ giấy)', ratePerM2: 25370, allowWhiteInk: false },
  { id: 'nhua_trong', name: 'Decal Nhựa trong (5 khổ giấy)', ratePerM2: 26500, allowWhiteInk: true },
  { id: 'giay_de_vang', name: 'Decal Giấy đế vàng/trắng (5 khổ giấy)', ratePerM2: 14500, allowWhiteInk: false },
  { id: 'kraft', name: 'Decal Kraft (5 khổ giấy)', ratePerM2: 16500, allowWhiteInk: true },
  { id: 'xi_bac', name: 'Decal Xi bạc (5 khổ giấy)', ratePerM2: 32000, allowWhiteInk: true },
  { id: 'bay_mau', name: 'Decal 7 màu Hologram (5 khổ giấy)', ratePerM2: 38000, allowWhiteInk: true },
  { id: 'vo_bao_hanh', name: 'Decal Vỡ bảo hành (5 khổ giấy)', ratePerM2: 85000, allowWhiteInk: false }
]

export const ADVANCED_LAMINATION_TYPES = [
  { id: 'none', name: 'Không', ratePerM2: 0, minFee: 0 },
  { id: 'glossy', name: 'Cán bóng', ratePerM2: 32300, minFee: 0 },
  { id: 'opat', name: 'OPAT', ratePerM2: 48000, minFee: 0 }
]

// Bảng giá Click A4 lũy tiến (15 bậc chuẩn xưởng)
const ADVANCED_CLICK_TIERS = [
  { from: 1, to: 5, price: 9800 },
  { from: 6, to: 10, price: 5800 },
  { from: 11, to: 50, price: 2800 },
  { from: 51, to: 100, price: 1980 },
  { from: 101, to: 300, price: 1780 },
  { from: 301, to: 500, price: 1680 },
  { from: 501, to: 1000, price: 1550 },
  { from: 1001, to: 2000, price: 1350 },
  { from: 2001, to: 3000, price: 1250 },
  { from: 3001, to: 4000, price: 1150 },
  { from: 4001, to: 5000, price: 1050 },
  { from: 5001, to: 6000, price: 980 },
  { from: 6001, to: 7000, price: 880 },
  { from: 7001, to: 10000, price: 780 },
  { from: 10001, to: null, price: 680 }
]

function calcProgressiveClick(clicks) {
  let total = 0
  for (const t of ADVANCED_CLICK_TIERS) {
    if (clicks < t.from) break
    const upper = t.to == null ? clicks : Math.min(clicks, t.to)
    const count = Math.max(0, upper - t.from + 1)
    total += count * t.price
  }
  return Math.round(total)
}

function packHexCircles(uW, uH, d, gap) {
  const stepX = d + gap
  const stepY = stepX * 0.8660254
  if (uW < d || uH < d) return 0

  function countDir(w, h) {
    const rows = Math.floor((h - d) / stepY) + 1
    const colsEven = Math.floor((w + gap) / stepX)
    const colsOdd = Math.floor((w - stepX / 2 + gap) / stepX)
    let sum = 0
    for (let r = 0; r < rows; r++) {
      sum += r % 2 === 0 ? Math.max(0, colsEven) : Math.max(0, colsOdd)
    }
    return sum
  }

  return Math.max(countDir(uW, uH), countDir(uH, uW))
}

function packItemsOnSheet(uW, uH, w, h, gap, shape) {
  if (uW <= 0 || uH <= 0 || w <= 0 || h <= 0) return 1
  const n1 = Math.floor((uW + gap) / (w + gap)) * Math.floor((uH + gap) / (h + gap))
  const n2 = Math.floor((uW + gap) / (h + gap)) * Math.floor((uH + gap) / (w + gap))
  let best = Math.max(n1, n2)
  if (shape === 'circle') {
    best = Math.max(best, packHexCircles(uW, uH, w, gap))
  }
  return Math.max(1, best)
}

export function calculateAdvancedStickerAllSheets(input) {
  const qty = Math.max(1, Math.floor(Number(input.qty) || 1))
  const shape = input.shape || 'circle'
  const w = Math.max(3, Number(input.w) || 30)
  const h = shape === 'circle' || shape === 'square' ? w : Math.max(3, Number(input.h) || 30)
  const gap = Math.max(0, Number(input.gapMm ?? 2))

  const mTop = Math.max(0, Number(input.marginTop ?? 8))
  const mBottom = Math.max(0, Number(input.marginBottom ?? 8))
  const mLeft = Math.max(0, Number(input.marginLeft ?? 8))
  const mRight = Math.max(0, Number(input.marginRight ?? 8))

  const decal = ADVANCED_DECAL_TYPES.find(d => d.id === input.decalId) || ADVANCED_DECAL_TYPES[0]
  const lam = ADVANCED_LAMINATION_TYPES.find(l => l.id === input.laminationId) || ADVANCED_LAMINATION_TYPES[0]
  const cutter = CUTTER_MACHINE_PRESETS[input.machineId] || CUTTER_MACHINE_PRESETS.avitech
  const vatRate = input.vatRate != null ? Number(input.vatRate) : 8

  const results = ADVANCED_STICKER_SHEETS.map(sheet => {
    const uW = sheet.widthMm - mLeft - mRight
    const uH = sheet.heightMm - mTop - mBottom
    const itemsPerSheet = packItemsOnSheet(uW, uH, w, h, gap, shape)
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

  const sortedByTotal = [...results].sort((a, b) => a.totalWithVat - b.totalWithVat)
  return {
    best: sortedByTotal[0],
    sheets: results
  }
}

/**
 * Sinh tọa độ trực quan (mm) để vẽ SVG Review sơ đồ bình tem tối ưu nhất trên 1 tờ giấy
 */
export function generateStickerLayout({
  sheetW = 330,
  sheetH = 483,
  marginTop = 8,
  marginBottom = 8,
  marginLeft = 8,
  marginRight = 8,
  w = 30,
  h = 30,
  gap = 2,
  shape = 'circle',
  maxRenderItems = 600
}) {
  const sw = Math.max(50, Number(sheetW) || 330)
  const sh = Math.max(50, Number(sheetH) || 483)
  const mt = Math.max(0, Number(marginTop) || 0)
  const mb = Math.max(0, Number(marginBottom) || 0)
  const ml = Math.max(0, Number(marginLeft) || 0)
  const mr = Math.max(0, Number(marginRight) || 0)
  const iw = Math.max(3, Number(w) || 30)
  const ih = shape === 'circle' || shape === 'square' ? iw : Math.max(3, Number(h) || 30)
  const g = Math.max(0, Number(gap) || 0)

  const uW = Math.max(1, sw - ml - mr)
  const uH = Math.max(1, sh - mt - mb)

  const candidates = []

  // 1. Lưới thẳng
  const c1 = Math.floor((uW + g) / (iw + g))
  const r1 = Math.floor((uH + g) / (ih + g))
  if (c1 > 0 && r1 > 0) {
    candidates.push({
      strategy: 'grid',
      strategyLabel: `Lưới thẳng (${c1} × ${r1})`,
      count: c1 * r1,
      build: () => {
        const items = []
        const usedW = c1 * iw + (c1 - 1) * g
        const usedH = r1 * ih + (r1 - 1) * g
        const ox = ml + (uW - usedW) / 2
        const oy = mt + (uH - usedH) / 2
        for (let r = 0; r < r1; r++) {
          for (let c = 0; c < c1; c++) {
            if (items.length >= maxRenderItems) return items
            const x = ox + c * (iw + g)
            const y = oy + r * (ih + g)
            items.push({ x, y, w: iw, h: ih, cx: x + iw / 2, cy: y + ih / 2, rx: iw / 2, ry: ih / 2 })
          }
        }
        return items
      }
    })
  }

  // 2. Lưới xoay 90°
  if (iw !== ih) {
    const c2 = Math.floor((uW + g) / (ih + g))
    const r2 = Math.floor((uH + g) / (iw + g))
    if (c2 > 0 && r2 > 0) {
      candidates.push({
        strategy: 'grid-rotated',
        strategyLabel: `Lưới xoay 90° (${c2} × ${r2})`,
        count: c2 * r2,
        build: () => {
          const items = []
          const usedW = c2 * ih + (c2 - 1) * g
          const usedH = r2 * iw + (r2 - 1) * g
          const ox = ml + (uW - usedW) / 2
          const oy = mt + (uH - usedH) / 2
          for (let r = 0; r < r2; r++) {
            for (let c = 0; c < c2; c++) {
              if (items.length >= maxRenderItems) return items
              const x = ox + c * (ih + g)
              const y = oy + r * (iw + g)
              items.push({ x, y, w: ih, h: iw, cx: x + ih / 2, cy: y + iw / 2, rx: ih / 2, ry: iw / 2 })
            }
          }
          return items
        }
      })
    }
  }

  // 3. Xếp tổ ong (Hexagonal packing) cho tem hình tròn
  if (shape === 'circle' && uW >= iw && uH >= iw) {
    const stepX = iw + g
    const stepY = stepX * 0.8660254

    // Hướng A: hàng ngang
    const rowsA = Math.floor((uH - iw) / stepY) + 1
    const colsEvenA = Math.floor((uW + g) / stepX)
    const colsOddA = Math.floor((uW - stepX / 2 + g) / stepX)
    let countA = 0
    for (let r = 0; r < rowsA; r++) countA += r % 2 === 0 ? Math.max(0, colsEvenA) : Math.max(0, colsOddA)
    if (countA > 0) {
      candidates.push({
        strategy: 'hex-row',
        strategyLabel: `Xếp tổ ong ngang (${rowsA} hàng)`,
        count: countA,
        build: () => {
          const items = []
          const usedH = iw + (rowsA - 1) * stepY
          const oy = mt + (uH - usedH) / 2
          const usedW = colsEvenA * iw + Math.max(0, colsEvenA - 1) * g
          const ox = ml + (uW - usedW) / 2
          for (let r = 0; r < rowsA; r++) {
            const cols = r % 2 === 0 ? colsEvenA : colsOddA
            const rowOffsetX = r % 2 === 0 ? 0 : stepX / 2
            for (let c = 0; c < cols; c++) {
              if (items.length >= maxRenderItems) return items
              const x = ox + rowOffsetX + c * stepX
              const y = oy + r * stepY
              items.push({ x, y, w: iw, h: iw, cx: x + iw / 2, cy: y + iw / 2, rx: iw / 2, ry: iw / 2 })
            }
          }
          return items
        }
      })
    }

    // Hướng B: cột dọc
    const colsB = Math.floor((uW - iw) / stepY) + 1
    const rowsEvenB = Math.floor((uH + g) / stepX)
    const rowsOddB = Math.floor((uH - stepX / 2 + g) / stepX)
    let countB = 0
    for (let c = 0; c < colsB; c++) countB += c % 2 === 0 ? Math.max(0, rowsEvenB) : Math.max(0, rowsOddB)
    if (countB > 0) {
      candidates.push({
        strategy: 'hex-col',
        strategyLabel: `Xếp tổ ong dọc (${colsB} cột)`,
        count: countB,
        build: () => {
          const items = []
          const usedW = iw + (colsB - 1) * stepY
          const ox = ml + (uW - usedW) / 2
          const usedH = rowsEvenB * iw + Math.max(0, rowsEvenB - 1) * g
          const oy = mt + (uH - usedH) / 2
          for (let c = 0; c < colsB; c++) {
            const rows = c % 2 === 0 ? rowsEvenB : rowsOddB
            const colOffsetY = c % 2 === 0 ? 0 : stepX / 2
            for (let r = 0; r < rows; r++) {
              if (items.length >= maxRenderItems) return items
              const x = ox + c * stepY
              const y = oy + colOffsetY + r * stepX
              items.push({ x, y, w: iw, h: iw, cx: x + iw / 2, cy: y + iw / 2, rx: iw / 2, ry: iw / 2 })
            }
          }
          return items
        }
      })
    }
  }

  candidates.sort((a, b) => b.count - a.count)
  const best = candidates[0] || {
    strategy: 'single',
    strategyLabel: '1 con/tờ',
    count: 1,
    build: () => [{ x: ml, y: mt, w: Math.min(iw, uW), h: Math.min(ih, uH), cx: ml + Math.min(iw, uW) / 2, cy: mt + Math.min(ih, uH) / 2, rx: Math.min(iw, uW) / 2, ry: Math.min(ih, uH) / 2 }]
  }

  const singleArea = shape === 'circle' || shape === 'oval'
    ? Math.PI * (iw / 2) * (ih / 2)
    : iw * ih
  const utilPct = Number(Math.min(100, ((best.count * singleArea) / (sw * sh)) * 100).toFixed(1))

  return {
    sheetW: sw,
    sheetH: sh,
    uW,
    uH,
    margins: { top: mt, bottom: mb, left: ml, right: mr },
    shape,
    count: best.count,
    strategy: best.strategy,
    strategyLabel: best.strategyLabel,
    utilPct,
    truncated: best.count > maxRenderItems,
    items: best.build()
  }
}

