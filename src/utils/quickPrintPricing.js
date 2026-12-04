// Cấu hình & công thức tính giá In Nhanh (Kỹ thuật số)

export const DEFAULT_CLICK_TIERS = [
  { id: 1, from: 1, to: 5, price: 9800 },
  { id: 2, from: 6, to: 10, price: 5800 },
  { id: 3, from: 11, to: 50, price: 2800 },
  { id: 4, from: 51, to: 100, price: 1980 },
  { id: 5, from: 101, to: 300, price: 1780 },
  { id: 6, from: 301, to: 500, price: 1680 },
  { id: 7, from: 501, to: 1000, price: 1550 },
  { id: 8, from: 1001, to: 2000, price: 1350 },
  { id: 9, from: 2001, to: 3000, price: 1250 },
  { id: 10, from: 3001, to: 4000, price: 1150 },
  { id: 11, from: 4001, to: 5000, price: 1050 },
  { id: 12, from: 5001, to: 6000, price: 980 },
  { id: 13, from: 6001, to: 7000, price: 880 },
  { id: 14, from: 7001, to: 10000, price: 780 },
  { id: 15, from: 10001, to: null, price: 680 }
]

// 5 khổ giấy in nhanh ưu tiên (có sẵn) & hệ số Click A4 chuẩn xưởng
export const SHEET_SIZE_PRESETS = [
  {
    id: '28.6x32',
    name: '28.6x32',
    label: '28.6x32 (286×320)',
    widthMm: 286,
    heightMm: 320,
    printW: 27.6,
    printH: 31.0,
    clickFactor: 1.2
  },
  {
    id: '32.3x35.5',
    name: '32.3x35.5',
    label: '32.3x35.5 (323×355)',
    widthMm: 323,
    heightMm: 355,
    printW: 31.3,
    printH: 34.5,
    clickFactor: 1.5
  },
  {
    id: '32x39',
    name: '32x39',
    label: '32x39 (320×390)',
    widthMm: 320,
    heightMm: 390,
    printW: 31.0,
    printH: 38.0,
    clickFactor: 1.8
  },
  {
    id: '32.3x42.8',
    name: '32.3x42.8',
    label: '32.3x42.8 (323×428)',
    widthMm: 323,
    heightMm: 428,
    printW: 31.3,
    printH: 41.8,
    clickFactor: 2.0
  },
  {
    id: '32.3x48.7',
    name: '32.3x48.7',
    label: '32.3x48.7 (323×487)',
    widthMm: 323,
    heightMm: 487,
    printW: 31.3,
    printH: 47.7,
    clickFactor: 2.1
  }
]

// Giới hạn khổ in theo click (chiều dài tối đa mm, ngang max 330mm)
export const CLICK_LIMIT_PRESETS = [
  { id: 'all', label: 'Không giới hạn (Max: 48.7 cm)', maxHeightMm: 500 },
  { id: '1.5', label: 'Khổ ≤ 1.5 Click (Max: 35.5 cm)', maxHeightMm: 355 },
  { id: '1.8', label: 'Khổ ≤ 1.8 Click (Max: 39.0 cm)', maxHeightMm: 390 },
  { id: '2.0', label: 'Khổ ≤ 2.0 Click (Max: 42.8 cm)', maxHeightMm: 428 }
]

// Bảng giá Bế kỹ thuật số AVITECH theo mốc số lượng tờ in
export const DIGITAL_DIECUT_TIERS = [
  { id: 1, from: 1, to: 10, price: 8000 },
  { id: 2, from: 11, to: 50, price: 5500 },
  { id: 3, from: 51, to: 100, price: 4200 },
  { id: 4, from: 101, to: 300, price: 3500 },
  { id: 5, from: 301, to: 500, price: 3000 },
  { id: 6, from: 501, to: 1000, price: 2600 },
  { id: 7, from: 1001, to: null, price: 2200 }
]

// Preset chất liệu giấy phổ biến (hỗ trợ cả Giá tấn + gsm và Đơn giá tờ)
export const DEFAULT_PAPER_PRESETS = [
  { id: 'c300', name: 'Couche 300gsm (C300)', mode: 'ton', gsm: 300, pricePerTon: 32000000, sheetPrice: 1500 },
  { id: 'c250', name: 'Couche 250gsm (C250)', mode: 'ton', gsm: 250, pricePerTon: 32000000, sheetPrice: 1250 },
  { id: 'c150', name: 'Couche 150gsm (C150)', mode: 'ton', gsm: 150, pricePerTon: 32000000, sheetPrice: 750 },
  { id: 'ford100', name: 'Fort 100gsm (F100)', mode: 'ton', gsm: 100, pricePerTon: 30000000, sheetPrice: 550 },
  { id: 'ivory300', name: 'Ivory 300gsm (I300)', mode: 'ton', gsm: 300, pricePerTon: 36000000, sheetPrice: 1650 },
  { id: 'bristol300', name: 'Bristol 300gsm (B300)', mode: 'ton', gsm: 300, pricePerTon: 34000000, sheetPrice: 1550 },
  { id: 'decal-giay', name: 'Decal Giấy đế vàng/trắng (tính theo tờ)', mode: 'sheet', gsm: 150, pricePerTon: 0, sheetPrice: 2500 },
  { id: 'decal-nhua', name: 'Decal Nhựa sữa / Trong suốt (tính theo tờ)', mode: 'sheet', gsm: 150, pricePerTon: 0, sheetPrice: 5200 }
]

export const PRODUCT_SIZE_PRESETS = [
  { label: 'Namecard (5.4 × 9 cm)', w: 5.4, h: 9 },
  { label: 'Thẻ nhỏ / Tem (5 × 9 cm)', w: 5, h: 9 },
  { label: 'Tem vuông (5 × 5 cm)', w: 5, h: 5 },
  { label: 'Tờ rơi A6 (10.5 × 14.8 cm)', w: 10.5, h: 14.8 },
  { label: 'Tờ rơi A5 (14.8 × 21 cm)', w: 14.8, h: 21 },
  { label: 'Tờ rơi A4 (21 × 29.7 cm)', w: 21, h: 29.7 },
  { label: 'Poster A3 (29.7 × 42 cm)', w: 29.7, h: 42 },
  { label: 'Voucher (7 × 18 cm)', w: 7, h: 18 }
]

// Bảng tra đơn giá cắt thành phẩm (đ/tờ in) theo số con/tờ
const CUT_PRICE_LOOKUP = {
  1: 120,
  2: 130,
  3: 150,
  4: 160,
  5: 180,
  6: 200,
  7: 220,
  8: 240,
  9: 265,
  10: 290
}

export function getAutoCutPricePerSheet(itemsPerSheet) {
  const n = Math.max(1, Math.floor(Number(itemsPerSheet) || 1))
  if (CUT_PRICE_LOOKUP[n]) return CUT_PRICE_LOOKUP[n]
  // Trên 10 con: 290 + (n - 10) * 30 => 24 con/tờ = 710 đ/tờ
  return 290 + (n - 10) * 30
}

/**
 * Tính giá 1 tờ in từ giá tấn (VNĐ/tấn) & định lượng (gsm)
 * Công thức: (W_mm / 1000) * (H_mm / 1000) * gsm * (pricePerTon / 1_000_000)
 */
export function calculateSheetPriceFromTon(widthMm, heightMm, gsm, pricePerTon) {
  const wM = Math.max(0, Number(widthMm) || 0) / 1000
  const hM = Math.max(0, Number(heightMm) || 0) / 1000
  const g = Math.max(0, Number(gsm) || 0)
  const ton = Math.max(0, Number(pricePerTon) || 0)
  return Math.round(wM * hM * g * (ton / 1000000))
}

/**
 * Tự động tính số con tối ưu trên 1 tờ in (thử cả 2 chiều xoay 0° và 90°)
 * bleedMm: tràn màu chừa xén mỗi cạnh (mm) => mỗi con cộng 2 * bleedMm khi xếp
 */
export function calculateItemsPerSheet(printW, printH, itemW, itemH, bleedMm = 1.5) {
  const w = Number(itemW)
  const h = Number(itemH)
  const pw = Number(printW)
  const ph = Number(printH)
  const extraCm = (Math.max(0, Number(bleedMm) || 0) * 2) / 10

  if (!w || !h || !pw || !ph || w <= 0 || h <= 0) {
    return { count: 0, cols: 0, rows: 0, rotated: false, fits: false }
  }

  const effW = w + extraCm
  const effH = h + extraCm

  const colsNormal = Math.floor(pw / effW)
  const rowsNormal = Math.floor(ph / effH)
  const countNormal = Math.max(0, colsNormal * rowsNormal)

  const colsRot = Math.floor(pw / effH)
  const rowsRot = Math.floor(ph / effW)
  const countRot = Math.max(0, colsRot * rowsRot)

  if (countRot > countNormal) {
    return {
      count: countRot,
      cols: colsRot,
      rows: rowsRot,
      rotated: true,
      fits: countRot > 0
    }
  }

  return {
    count: countNormal,
    cols: colsNormal,
    rows: rowsNormal,
    rotated: false,
    fits: countNormal > 0
  }
}

/**
 * Tính tiền Click In Nhanh Lũy Tiến (cộng dồn từng bậc giống biểu thuế/điện)
 */
export function calculateProgressiveClickCost(totalClicks, tiers = DEFAULT_CLICK_TIERS) {
  const clicks = Math.max(1, Math.floor(Number(totalClicks) || 1))
  const sorted = [...tiers].sort((a, b) => Number(a.from) - Number(b.from))

  let totalCost = 0
  let activeTier = sorted[0]
  const breakdown = []

  for (const tier of sorted) {
    const from = Number(tier.from)
    const hasUpper = tier.to !== null && tier.to !== undefined && tier.to !== ''
    const to = hasUpper ? Number(tier.to) : Infinity
    const price = Math.max(0, Number(tier.price) || 0)

    if (clicks < from) break

    const upperBound = Math.min(clicks, to)
    const clicksInTier = Math.max(0, upperBound - from + 1)
    if (clicksInTier > 0) {
      const cost = Math.round(clicksInTier * price)
      totalCost += cost
      activeTier = tier
      breakdown.push({
        id: tier.id,
        from,
        to: hasUpper ? to : null,
        clicks: clicksInTier,
        price,
        cost
      })
    }
  }

  const averageUnitPrice = Math.round(totalCost / clicks)

  return {
    totalCost: Math.round(totalCost),
    averageUnitPrice,
    activeTier,
    breakdown
  }
}

/**
 * Tra bậc giá Bế kỹ thuật số AVITECH theo số tờ in
 */
export function findDigitalDieCutTier(sheets, tiers = DIGITAL_DIECUT_TIERS) {
  const count = Math.max(1, Math.floor(Number(sheets) || 1))
  for (const tier of tiers) {
    const withinLower = count >= tier.from
    const withinUpper = tier.to === null || count <= tier.to
    if (withinLower && withinUpper) return tier
  }
  return tiers[tiers.length - 1]
}

/**
 * Tính bảng báo giá cho 1 khổ giấy cụ thể
 */
export function calculateQuickPrintQuote(input, clickTiers = DEFAULT_CLICK_TIERS) {
  const quantity = Math.max(1, Math.floor(Number(input.quantity) || 1))
  const itemsPerSheet = Math.max(1, Math.floor(Number(input.itemsPerSheet) || 1))
  const sides = Number(input.sides) === 2 ? 2 : 1
  const wasteSheets = Math.max(0, Math.floor(Number(input.wasteSheets) || 0))

  // 1. Số tờ in
  const netPrintSheets = Math.ceil(quantity / itemsPerSheet)
  const totalPrintSheets = netPrintSheets + wasteSheets
  const maxItemsInSheets = netPrintSheets * itemsPerSheet

  // 2. Tiền giấy (Giá tấn + gsm HOẶC Đơn giá tờ có sẵn)
  const paperSource = input.paperSource === 'large' ? 'large' : 'ready'
  const cutRatio = paperSource === 'large' ? Math.max(1, Number(input.cutRatio) || 1) : 1
  const paperCalcMode = input.paperCalcMode === 'sheet' ? 'sheet' : 'ton'

  const sheetWidthMm = Number(input.sheetWidthMm) || 320
  const sheetHeightMm = Number(input.sheetHeightMm) || 390

  const unitSheetPrice =
    paperCalcMode === 'ton'
      ? calculateSheetPriceFromTon(sheetWidthMm, sheetHeightMm, input.gsm, input.pricePerTon)
      : Math.max(0, Math.round(Number(input.unitSheetPrice) || 0))

  const largeSheetPrice = paperSource === 'large' ? Math.max(0, Math.round(Number(input.largeSheetPrice) || unitSheetPrice * cutRatio)) : unitSheetPrice
  const largeSheetsNeeded = Math.ceil(totalPrintSheets / cutRatio)
  const paperCost = Math.round(largeSheetsNeeded * largeSheetPrice)

  // 3. Tiền in (Click A4 quy đổi — tính LŨY TIẾN cộng dồn từng bậc)
  const clickFactor = Math.max(0.1, Number(input.clickFactor) || 1.8)
  const printPasses = totalPrintSheets * sides
  const rawSystemClicks = Number((printPasses * clickFactor).toFixed(2))
  const billableClicks = Math.ceil(rawSystemClicks)
  const clickCalc = calculateProgressiveClickCost(billableClicks, clickTiers)
  const activeTier = clickCalc.activeTier
  const clickUnitPrice = clickCalc.averageUnitPrice
  const clickBreakdown = clickCalc.breakdown
  const printCost = clickCalc.totalCost

  // 4. Gia công bổ sung (Cán màng, Cấn bế, Cấn gấp, Phí khác)
  const extraFinishing = []

  // 4a. Cán màng nhiệt
  let laminationCost = 0
  if (input.laminationEnabled) {
    const lamSides = Number(input.laminationSides) === 2 ? 2 : 1
    const lamMode = input.laminationMode === 'sheet' ? 'sheet' : 'click'
    const lamPrice = Math.max(0, Number(input.laminationPricePerSheet) || 0)
    const lamMin = Math.max(0, Number(input.laminationMinPrice) || 0)
    const lamClicks = Math.ceil(totalPrintSheets * clickFactor) * lamSides
    const lamRaw = lamMode === 'click'
      ? Math.round(lamClicks * lamPrice)
      : Math.round(totalPrintSheets * lamSides * lamPrice)
    laminationCost = Math.max(lamRaw, lamMin)
    const lamTypeLabel = input.laminationType === 'matte' ? 'bóng/mờ (mờ)' : 'bóng/mờ (bóng)'
    extraFinishing.push({
      key: 'lamination',
      title: 'Tiền cán màng',
      accent: 'purple',
      detail: lamMode === 'click'
        ? `Màng nhiệt ${lamTypeLabel} (${lamSides} mặt) · ${lamClicks.toFixed(1)} click A4 × ${formatVnd(lamPrice)} đ/click${lamMin > lamRaw ? ` (Tối thiểu: ${formatVnd(lamMin)} đ)` : ''}`
        : `Màng nhiệt ${lamTypeLabel} (${lamSides} mặt) · ${formatVnd(totalPrintSheets)} tờ × ${lamSides} mặt × ${formatVnd(lamPrice)} đ/tờ${lamMin > lamRaw ? ` (Tối thiểu: ${formatVnd(lamMin)} đ)` : ''}`,
      cost: laminationCost
    })
  }

  // 4b. Cấn bế (Không bế | Bế khuôn | Bế KTS AVITECH)
  let dieCutCost = 0
  let dieCutInfo = null
  const dieCutMode = input.dieCutMode || 'none'
  if (dieCutMode === 'mold') {
    const moldFee = Math.max(0, Math.round(Number(input.dieCutMoldFee) || 0))
    const splitRatio = Math.max(1, Number(input.dieCutSplitRatio) || 1)
    const unitPassPrice = Math.max(0, Number(input.dieCutPassPrice) || 0)
    const minBatch = Math.max(0, Math.round(Number(input.dieCutMinBatchPrice) || 0))
    const totalPasses = netPrintSheets * splitRatio
    const rawLabor = Math.round(totalPasses * unitPassPrice)
    const laborCost = Math.max(rawLabor, minBatch)
    dieCutCost = moldFee + laborCost
    dieCutInfo = {
      mode: 'mold',
      moldFee,
      totalPasses,
      laborCost,
      minApplied: minBatch > rawLabor,
      cost: dieCutCost
    }
    extraFinishing.push({
      key: 'diecut',
      title: 'Tiền cấn bế (Khuôn)',
      accent: 'indigo',
      detail: `Khuôn (${formatVnd(moldFee)} đ) + Công bế (${formatVnd(totalPasses)} lượt × ${formatVnd(unitPassPrice)} đ = ${formatVnd(laborCost)} đ${minBatch > rawLabor ? `, tối thiểu ${formatVnd(minBatch)} đ` : ''})`,
      cost: dieCutCost
    })
  } else if (dieCutMode === 'digital') {
    const tier = findDigitalDieCutTier(netPrintSheets)
    const unitPrice = input.dieCutDigitalCustomPrice > 0 ? Number(input.dieCutDigitalCustomPrice) : tier.price
    dieCutCost = Math.round(netPrintSheets * unitPrice)
    const rangeLabel = tier.to ? `${formatVnd(tier.from)}-${formatVnd(tier.to)} tờ` : `≥ ${formatVnd(tier.from)} tờ`
    dieCutInfo = {
      mode: 'digital',
      tier,
      rangeLabel,
      unitPrice,
      sheets: netPrintSheets,
      cost: dieCutCost
    }
    extraFinishing.push({
      key: 'diecut',
      title: 'Tiền bế KTS AVITECH',
      accent: 'indigo',
      detail: `Bế KTS Avitech (mốc ${rangeLabel}): ${formatVnd(unitPrice)} đ/tờ × ${formatVnd(netPrintSheets)} tờ = ${formatVnd(dieCutCost)} đ`,
      cost: dieCutCost
    })
  }

  // 4c. Cấn gấp
  if (input.creaseEnabled) {
    const creasePrice = Math.max(0, Number(input.creasePricePerSheet) || 0)
    const creaseMin = Math.max(0, Number(input.creaseMinPrice) || 0)
    const creaseRaw = Math.round(netPrintSheets * creasePrice)
    const creaseCost = Math.max(creaseRaw, creaseMin)
    extraFinishing.push({
      key: 'crease',
      title: 'Cấn gấp / Cấn đường',
      accent: 'slate',
      detail: `${formatVnd(netPrintSheets)} tờ in × ${formatVnd(creasePrice)} đ/tờ${creaseMin > creaseRaw ? ` (Tối thiểu: ${formatVnd(creaseMin)} đ)` : ''}`,
      cost: creaseCost
    })
  }

  // 4d. Thành phẩm chọn từ Bảng giá thành phẩm (FinishingCatalogPanel)
  if (Array.isArray(input.catalogFinishingItems)) {
    input.catalogFinishingItems.forEach((ci, idx) => {
      const c = Math.max(0, Math.round(Number(ci.cost) || 0))
      if (c > 0) {
        extraFinishing.push({
          key: `catalog_${ci.id}_${idx}`,
          title: ci.name,
          accent: 'purple',
          detail: ci.detail || 'Tính theo bảng giá thành phẩm',
          cost: c
        })
      }
    })
  }

  // 4e. Phí khác
  const otherFee = Math.max(0, Math.round(Number(input.otherFee) || 0))
  if (otherFee > 0) {
    extraFinishing.push({
      key: 'other',
      title: input.otherFeeLabel?.trim() || 'Phí thiết kế / Gia công khác',
      accent: 'slate',
      detail: 'Phí cố định bổ sung cho đơn hàng',
      cost: otherFee
    })
  }

  // 5. Tiền cắt thành phẩm (tự động tra theo số con/tờ hoặc nhập tay)
  const cutEnabled = Boolean(input.cutEnabled)
  const autoCutPrice = getAutoCutPricePerSheet(itemsPerSheet)
  const cutPricePerSheet = input.cutAutoPrice ? autoCutPrice : Math.max(0, Number(input.cutPricePerSheet) || 0)
  const cutMinBatchPrice = Math.max(0, Number(input.cutMinBatchPrice) || 0)
  const cutRawCost = Math.round(netPrintSheets * cutPricePerSheet)
  const cutCost = cutEnabled ? Math.max(cutRawCost, cutMinBatchPrice) : 0
  const cutMinApplied = cutEnabled && cutMinBatchPrice > cutRawCost

  const extraFinishingTotal = extraFinishing.reduce((sum, item) => sum + item.cost, 0)

  // 6. Tổng hợp & VAT
  const subtotal = paperCost + printCost + cutCost + extraFinishingTotal
  const vatRate = Math.max(0, Number(input.vatRate) || 0)
  const vatAmount = Math.round((subtotal * vatRate) / 100)
  const grandTotal = subtotal + vatAmount

  const unitPriceBeforeVat = Math.round(subtotal / quantity)
  const unitPriceAfterVat = Math.round(grandTotal / quantity)
  const unitPriceIfFullSheet = Math.round(grandTotal / maxItemsInSheets)

  return {
    sheetId: input.sheetId || '',
    sheetLabel: input.sheetLabel || `${sheetWidthMm / 10}×${sheetHeightMm / 10}`,
    sheetWidthMm,
    sheetHeightMm,
    quantity,
    itemsPerSheet,
    sides,
    wasteSheets,
    netPrintSheets,
    totalPrintSheets,
    maxItemsInSheets,
    paperSource,
    paperCalcMode,
    cutRatio,
    unitSheetPrice,
    largeSheetPrice,
    largeSheetsNeeded,
    paperCost,
    clickFactor,
    printPasses,
    rawSystemClicks,
    billableClicks,
    activeTier,
    clickUnitPrice,
    clickBreakdown,
    printCost,
    cutEnabled,
    autoCutPrice,
    cutPricePerSheet,
    cutMinBatchPrice,
    cutRawCost,
    cutCost,
    cutMinApplied,
    laminationCost,
    dieCutCost,
    dieCutInfo,
    extraFinishing,
    extraFinishingTotal,
    subtotal,
    vatRate,
    vatAmount,
    grandTotal,
    unitPriceBeforeVat,
    unitPriceAfterVat,
    unitPriceIfFullSheet
  }
}

/**
 * Tự động chạy so sánh tất cả các khổ giấy được tick (trong giới hạn chiều dài)
 * và trả về phương án RẺ NHẤT cùng bảng so sánh các khổ
 */
export function findOptimalQuickPrintQuote(form, clickTiers = DEFAULT_CLICK_TIERS) {
  const limitObj = CLICK_LIMIT_PRESETS.find(l => l.id === form.clickLimitId) || CLICK_LIMIT_PRESETS[0]
  const allowedSheets = SHEET_SIZE_PRESETS.filter(s => s.heightMm <= limitObj.maxHeightMm)
  let activeSheets = allowedSheets.filter(s => (form.selectedSheetIds || []).includes(s.id))
  if (activeSheets.length === 0) {
    activeSheets = allowedSheets.length > 0 ? [allowedSheets[0]] : [SHEET_SIZE_PRESETS[0]]
  }

  const candidates = []

  for (const sheet of activeSheets) {
    let itemsPerSheet = Math.max(1, Math.floor(Number(form.manualItemsPerSheet) || 1))
    let imposition = { count: itemsPerSheet, cols: 1, rows: 1, rotated: false, fits: true }

    if (form.impositionMode === 'auto') {
      imposition = calculateItemsPerSheet(sheet.printW, sheet.printH, form.itemW, form.itemH, form.bleedMm)
      if (!imposition.fits) {
        candidates.push({
          sheet,
          fits: false,
          imposition,
          quote: null
        })
        continue
      }
      itemsPerSheet = imposition.count
    }

    const clickFactor = form.useCustomClickFactor ? form.customClickFactor : sheet.clickFactor
    const quote = calculateQuickPrintQuote(
      {
        ...form,
        sheetId: sheet.id,
        sheetLabel: sheet.label,
        sheetWidthMm: sheet.widthMm,
        sheetHeightMm: sheet.heightMm,
        clickFactor,
        itemsPerSheet
      },
      clickTiers
    )

    candidates.push({
      sheet,
      fits: true,
      imposition,
      quote
    })
  }

  const valid = candidates.filter(c => c.fits && c.quote)
  if (valid.length === 0) {
    // Fallback nếu kích thước sản phẩm lớn hơn tất cả khổ được tick -> thử trên khổ lớn nhất
    const fallbackSheet = SHEET_SIZE_PRESETS[SHEET_SIZE_PRESETS.length - 1]
    const fallbackQuote = calculateQuickPrintQuote(
      {
        ...form,
        sheetId: fallbackSheet.id,
        sheetLabel: fallbackSheet.label,
        sheetWidthMm: fallbackSheet.widthMm,
        sheetHeightMm: fallbackSheet.heightMm,
        clickFactor: form.useCustomClickFactor ? form.customClickFactor : fallbackSheet.clickFactor,
        itemsPerSheet: 1
      },
      clickTiers
    )
    return {
      best: { sheet: fallbackSheet, fits: false, imposition: { count: 1, cols: 1, rows: 1, rotated: false, fits: false }, quote: fallbackQuote },
      candidates
    }
  }

  valid.sort((a, b) => a.quote.grandTotal - b.quote.grandTotal)
  return {
    best: valid[0],
    candidates
  }
}

export function formatVnd(amount) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(amount) || 0))
}
