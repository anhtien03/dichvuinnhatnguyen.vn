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

  // Hệ số điều chỉnh tùy chọn (biên độ tăng giá %, nhiều mẫu +20%, mã biến đổi +20%, đen trắng -15%)
  const markupPct = Number(input.markupPct || 0)
  let adjustedSubtotal = rawSubtotal
  if (input.multiDesignSurcharge) adjustedSubtotal = Math.round(adjustedSubtotal * 1.2)
  if (input.variableDataSurcharge) adjustedSubtotal = Math.round(adjustedSubtotal * 1.2)
  if (input.blackWhiteDiscount) adjustedSubtotal = Math.round(adjustedSubtotal * 0.85)
  if (markupPct !== 0) adjustedSubtotal = Math.round(adjustedSubtotal * (1 + markupPct / 100))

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
