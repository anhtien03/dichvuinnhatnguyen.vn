// Cấu hình & công thức tính giá In Catalog / Brochure
// Tái sử dụng bảng Click lũy tiến chuẩn xưởng từ quickPrintPricing.js

import { DEFAULT_CLICK_TIERS } from './quickPrintPricing.js'

export { DEFAULT_CLICK_TIERS }

export const CATALOG_SIZE_OPTIONS = [
  { id: 'a4_portrait', label: 'A4 đứng (21 × 29.7 cm)', shortLabel: 'A4 đứng', factor: 1.0 },
  { id: 'a4_landscape', label: 'A4 ngang (29.7 × 21 cm)', shortLabel: 'A4 ngang', factor: 1.2 },
  { id: 'a5_portrait', label: 'A5 đứng (14.8 × 21 cm)', shortLabel: 'A5 đứng', factor: 0.5 },
  { id: 'a5_landscape', label: 'A5 ngang (21 × 14.8 cm)', shortLabel: 'A5 ngang', factor: 0.5 }
]

// Bảng đơn giá giấy / 1 tờ A4 (đã kiểm chứng khớp 20/20 mốc thực tế)
export const DEFAULT_CATALOG_PAPER_PRICES_A4 = {
  80: 162,
  100: 202,
  115: 232,
  150: 303,
  200: 404,
  250: 504,
  300: 605
}

export const CATALOG_COVER_GSM_OPTIONS = [150, 200, 250, 300]
export const CATALOG_INNER_GSM_OPTIONS = [80, 100, 115, 150, 200, 250, 300]

export const CATALOG_PAGE_PRESETS = [8, 12, 16, 20, 24, 28, 32, 40, 48, 64]

export const CATALOG_LAMINATION_OPTIONS = [
  { id: 'none', label: 'Không cán màng', shortLabel: 'Không cán' },
  { id: '1m', label: 'Cán màng 1 mặt (1M)', shortLabel: 'Cán màng 1M' },
  { id: '2m', label: 'Cán màng 2 mặt (2M)', shortLabel: 'Cán màng 2M' }
]

// Bảng giá gia công đóng cuốn mặc định (đã đối chiếu với báo giá thực tế)
export const DEFAULT_CATALOG_BINDING_OPTIONS = [
  {
    id: 'saddle_stitch',
    label: 'Đóng kim lồng',
    minPrice: 150000,
    perBookPrice: 1500,
    hardcoverAddonPerBook: 0,
    note: 'Tối thiểu 150.000 đ'
  },
  {
    id: 'perfect_bind',
    label: 'Phay gáy vô bìa keo nhiệt',
    minPrice: 180000,
    perBookPrice: 2400,
    hardcoverAddonPerBook: 0,
    note: 'Tối thiểu 180.000 đ • 2.400 đ/cuốn (hòa vốn 75 cuốn)'
  },
  {
    id: 'sewn_softcover',
    label: 'May chỉ vô bìa keo nhiệt',
    minPrice: 220000,
    perBookPrice: 3200,
    hardcoverAddonPerBook: 0,
    note: 'Tối thiểu 220.000 đ'
  },
  {
    id: 'sewn_hardcover',
    label: 'May chỉ đóng bìa cứng',
    minPrice: 220000,
    perBookPrice: 3200,
    hardcoverAddonPerBook: 6360,
    note: 'Sàn 220.000 đ + phụ thu bồi bìa cứng 6.360 đ/cuốn'
  }
]

/**
 * Tính tiền Click In Nhanh lũy tiến hỗ trợ SỐ TRANG THẬP PHÂN (giữ đúng từng đồng
 * cho khổ A4 ngang hệ số 1.2 và bù hao ruột +15%: vd 14.4, 20.7, 41.4, 49.68).
 */
export function calculateCatalogClickCost(totalPages, tiers = DEFAULT_CLICK_TIERS) {
  const pages = Math.max(0, Number(totalPages) || 0)
  if (pages <= 0) {
    return { totalCost: 0, averageUnitPrice: 0, breakdown: [] }
  }

  const sorted = [...tiers].sort((a, b) => Number(a.from) - Number(b.from))
  let remaining = pages
  let totalCost = 0
  const breakdown = []

  for (const tier of sorted) {
    if (remaining <= 0) break
    const from = Number(tier.from)
    const hasUpper = tier.to !== null && tier.to !== undefined && tier.to !== ''
    const to = hasUpper ? Number(tier.to) : Infinity
    const width = hasUpper ? Math.max(0, to - from + 1) : remaining
    const used = Math.min(remaining, width)
    const price = Math.max(0, Number(tier.price) || 0)

    if (used > 0) {
      const cost = used * price
      totalCost += cost
      remaining -= used
      breakdown.push({
        id: tier.id,
        from,
        to: hasUpper ? to : null,
        pages: Number(used.toFixed(2)),
        price,
        cost: Math.round(cost)
      })
    }
  }

  const roundedTotal = Math.round(totalCost)
  return {
    totalCost: roundedTotal,
    averageUnitPrice: pages > 0 ? Math.round(totalCost / pages) : 0,
    breakdown
  }
}

/**
 * Tính tiền cán màng bìa theo số tờ bìa A4 (khớp các mốc thực tế:
 * 3 tờ -> 18.000 đ | 6 tờ -> 34.000 đ | 7.2 tờ -> 38.800 đ |
 * 20 tờ -> 65.000 đ | 200 tờ -> 210.000 đ).
 */
export function calculateCatalogLaminationCost(coverSheets, mode = '1m') {
  if (mode === 'none' || coverSheets <= 0) return 0

  let oneSideCost = 0
  const s = Number(coverSheets) || 0

  if (s <= 3) {
    oneSideCost = Math.max(12000, s * 6000)
  } else if (s <= 10) {
    oneSideCost = 10000 + s * 4000
  } else if (s <= 20) {
    // Nội suy tuyến tính từ mốc 10 tờ (50.000) -> 20 tờ (65.000)
    oneSideCost = 50000 + (s - 10) * 1500
  } else if (s <= 200) {
    // Nội suy tuyến tính từ mốc 20 tờ (65.000) -> 200 tờ (210.000)
    oneSideCost = 65000 + (s - 20) * (145000 / 180)
  } else {
    oneSideCost = 10000 + s * 1000
  }

  const roundedOneSide = Math.round(oneSideCost)
  return mode === '2m' ? roundedOneSide * 2 : roundedOneSide
}

/**
 * Tính tiền gia công đóng cuốn theo số lượng cuốn
 */
export function calculateCatalogBindingCost(qty, bindingConfig) {
  if (!bindingConfig) return 0
  const q = Math.max(1, Math.floor(Number(qty) || 1))
  const minPrice = Math.max(0, Number(bindingConfig.minPrice) || 0)
  const perBook = Math.max(0, Number(bindingConfig.perBookPrice) || 0)
  const addon = Math.max(0, Number(bindingConfig.hardcoverAddonPerBook) || 0)

  const baseCost = Math.max(minPrice, Math.round(q * perBook))
  const addonCost = Math.round(q * addon)
  return baseCost + addonCost
}

/**
 * Tính toàn bộ báo giá Catalog
 */
export function calculateCatalogQuote(input, config = {}) {
  const qty = Math.max(1, Math.floor(Number(input.quantity) || 1))
  const totalPages = Math.max(8, Math.floor(Number(input.totalPages) || 16))
  const coverPagesCount = 4
  const innerPagesPerBook = Math.max(4, totalPages - coverPagesCount)

  const sizeOpt = CATALOG_SIZE_OPTIONS.find(s => s.id === input.sizeId) || CATALOG_SIZE_OPTIONS[0]
  const factor = sizeOpt.factor

  const paperPrices = config.paperPricesA4 || DEFAULT_CATALOG_PAPER_PRICES_A4
  const clickTiers = config.clickTiers || DEFAULT_CLICK_TIERS
  const bindingOptions = config.bindingOptions || DEFAULT_CATALOG_BINDING_OPTIONS

  const coverGsm = Number(input.coverGsm) || 300
  const innerGsm = Number(input.innerGsm) || 200
  const coverPaperRate = Number(paperPrices[coverGsm] ?? Math.round(coverGsm * 2.02))
  const innerPaperRate = Number(paperPrices[innerGsm] ?? Math.round(innerGsm * 2.02))

  // 1. Số tờ A4 (KHÔNG cộng 15% bù hao vào giấy)
  const coverSheetsRaw = (coverPagesCount / 2) * qty * factor
  const innerSheetsRaw = (innerPagesPerBook / 2) * qty * factor

  // Giữ giá trị chính xác để VAT khớp từng đồng như hệ thống mẫu (vd: 8.726,4)
  const coverPaperCostRaw = coverSheetsRaw * coverPaperRate
  const innerPaperCostRaw = innerSheetsRaw * innerPaperRate
  const coverPaperCost = Math.round(coverPaperCostRaw)
  const innerPaperCost = Math.round(innerPaperCostRaw)

  // 2. Cán màng bìa
  const laminationMode = input.laminationMode || '1m'
  const laminationOpt = CATALOG_LAMINATION_OPTIONS.find(l => l.id === laminationMode) || CATALOG_LAMINATION_OPTIONS[1]
  const laminationCost = calculateCatalogLaminationCost(coverSheetsRaw, laminationMode)

  // 3. Tiền in bìa & ruột (dùng chung bảng click lũy tiến)
  const coverPrintPagesRaw = coverPagesCount * qty * factor
  const coverPrintCalc = calculateCatalogClickCost(coverPrintPagesRaw, clickTiers)
  const coverPrintCost = coverPrintCalc.totalCost

  const innerWastePct = Math.max(0, Number(input.innerWastePct ?? 15))
  const innerPrintPagesBaseRaw = innerPagesPerBook * qty * factor
  const innerPrintPagesTotalRaw = innerPrintPagesBaseRaw * (1 + innerWastePct / 100)
  const innerPrintCalc = calculateCatalogClickCost(innerPrintPagesTotalRaw, clickTiers)
  const innerPrintCost = innerPrintCalc.totalCost

  // 4. Gia công đóng cuốn
  const bindingOpt = bindingOptions.find(b => b.id === input.bindingId) || bindingOptions[1]
  const bindingCost = calculateCatalogBindingCost(qty, bindingOpt)

  // 5. Tổng tiền (tính VAT trên tổng chưa làm tròn để khớp chính xác)
  const subtotalRaw =
    coverPaperCostRaw +
    laminationCost +
    coverPrintCost +
    innerPaperCostRaw +
    innerPrintCost +
    bindingCost
  const subtotal = Math.round(subtotalRaw)

  const vatRate = Math.max(0, Number(input.vatRate ?? 8))
  const vatAmount = Math.round(subtotalRaw * (vatRate / 100))
  const totalWithVat = Math.round(subtotalRaw * (1 + vatRate / 100))
  const unitPriceWithVat = Math.round(totalWithVat / qty)
  const unitPriceNoVat = Math.round(subtotal / qty)

  return {
    qty,
    totalPages,
    innerPagesPerBook,
    sizeOpt,
    factor,
    coverGsm,
    innerGsm,
    coverPaperRate,
    innerPaperRate,
    coverSheetsRaw,
    coverSheetsDisplay: Math.round(coverSheetsRaw),
    innerSheetsRaw,
    innerSheetsDisplay: Math.round(innerSheetsRaw),
    coverPaperCost,
    innerPaperCost,
    laminationOpt,
    laminationCost,
    coverPrintPagesRaw,
    coverPrintPagesDisplay: Math.round(coverPrintPagesRaw),
    coverPrintCost,
    coverPrintBreakdown: coverPrintCalc.breakdown,
    innerWastePct,
    innerPrintPagesBaseRaw,
    innerPrintPagesBaseDisplay: Math.round(innerPrintPagesBaseRaw),
    innerPrintPagesTotalRaw,
    innerPrintPagesTotalDisplay: Math.round(innerPrintPagesTotalRaw),
    innerPrintCost,
    innerPrintBreakdown: innerPrintCalc.breakdown,
    bindingOpt,
    bindingCost,
    subtotal,
    vatRate,
    vatAmount,
    totalWithVat,
    unitPriceWithVat,
    unitPriceNoVat
  }
}

export function formatVnd(num) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(num) || 0))
}
