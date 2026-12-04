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

export const DEFAULT_PAPER_PRESETS = [
  {
    id: 'c300-sra3',
    name: 'Couche 300gsm (C300 - Khổ in có sẵn)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 1198
  },
  {
    id: 'c250-sra3',
    name: 'Couche 250gsm (C250 - Khổ in có sẵn)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 1050
  },
  {
    id: 'c150-sra3',
    name: 'Couche 150gsm (C150 - Khổ in có sẵn)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 680
  },
  {
    id: 'ford100-sra3',
    name: 'Fort 100gsm (F100 - Khổ in có sẵn)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 550
  },
  {
    id: 'bristol300-sra3',
    name: 'Bristol 300gsm (B300 - Khổ in có sẵn)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 1250
  },
  {
    id: 'ivory300-sra3',
    name: 'Ivory 300gsm (I300 - Khổ in có sẵn)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 1450
  },
  {
    id: 'decal-giay',
    name: 'Decal Giấy đế vàng/trắng (32×43)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 2500
  },
  {
    id: 'decal-nhua',
    name: 'Decal Nhựa sữa / Trong suốt (32×43)',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 5200
  },
  {
    id: 'c300-65x86',
    name: 'Couche 300gsm khổ lớn 65×86 (Xả 4)',
    sheetTypeLabel: 'tờ lớn xả 4',
    cutRatio: 4,
    largeSheetPrice: 4800
  },
  {
    id: 'custom',
    name: 'Tùy chỉnh loại giấy khác...',
    sheetTypeLabel: 'tờ in có sẵn',
    cutRatio: 1,
    largeSheetPrice: 1198
  }
]

export const SHEET_SIZE_PRESETS = [
  { id: '32x43', label: 'Khổ 32 × 43 cm / SRA3 (Vùng in 30.5 × 41.5 | HS 1.8)', printW: 30.5, printH: 41.5, clickFactor: 1.8 },
  { id: 'a3', label: 'Khổ A3 - 29.7 × 42 cm / 420×297mm (Vùng in 29.7 × 42 | HS 2.0)', printW: 29.7, printH: 42, clickFactor: 2.0 },
  { id: '33x48', label: 'Khổ 33 × 48 cm (Vùng in 31.5 × 46.5 | HS 2.0)', printW: 31.5, printH: 46.5, clickFactor: 2.0 },
  { id: 'a4-bleed', label: 'Khổ A4 tràn lề / 23 × 33 cm (Vùng in 21.5 × 30.5 | HS 1.2)', printW: 21.5, printH: 30.5, clickFactor: 1.2 },
  { id: 'a4', label: 'Khổ A4 không tràn lề - 21 × 29.7 cm (Vùng in 21 × 29.7 | HS 1.0)', printW: 21, printH: 29.7, clickFactor: 1.0 },
  { id: 'long-33x66', label: 'Khổ dài 33 × 66 cm (Vùng in 31.5 × 64.5 | HS 3.0)', printW: 31.5, printH: 64.5, clickFactor: 3.0 }
]

export const PRODUCT_SIZE_PRESETS = [
  { label: 'Namecard (5.4 × 9 cm)', w: 5.4, h: 9, sheetSizeId: '32x43' },
  { label: 'Thẻ nhỏ / Tem (5 × 9 cm)', w: 5, h: 9, sheetSizeId: '32x43' },
  { label: 'Tem tròn/vuông (5 × 5 cm)', w: 5, h: 5, sheetSizeId: '32x43' },
  { label: 'Tờ rơi A6 (10.5 × 14.8 cm)', w: 10.5, h: 14.8, sheetSizeId: '32x43' },
  { label: 'Tờ rơi A5 (14.8 × 21 cm)', w: 14.8, h: 21, sheetSizeId: '32x43' },
  { label: 'Tờ rơi A4 (21 × 29.7 cm)', w: 21, h: 29.7, sheetSizeId: 'a4-bleed' },
  { label: 'Poster / Menu A3 (29.7 × 42 cm)', w: 29.7, h: 42, sheetSizeId: 'a3' },
  { label: 'Voucher (7 × 18 cm)', w: 7, h: 18, sheetSizeId: '32x43' }
]

/**
 * Tự động tính số con tối ưu trên 1 tờ in (thử cả 2 chiều xoay 0° và 90°)
 */
export function calculateItemsPerSheet(printW, printH, itemW, itemH, gap = 0.2) {
  const w = Number(itemW)
  const h = Number(itemH)
  const pw = Number(printW)
  const ph = Number(printH)
  const g = Math.max(0, Number(gap) || 0)

  if (!w || !h || !pw || !ph || w <= 0 || h <= 0) {
    return { count: 1, cols: 1, rows: 1, rotated: false }
  }

  const colsNormal = Math.floor((pw + g) / (w + g))
  const rowsNormal = Math.floor((ph + g) / (h + g))
  const countNormal = Math.max(0, colsNormal * rowsNormal)

  const colsRot = Math.floor((pw + g) / (h + g))
  const rowsRot = Math.floor((ph + g) / (w + g))
  const countRot = Math.max(0, colsRot * rowsRot)

  if (countRot > countNormal) {
    return {
      count: Math.max(1, countRot),
      cols: colsRot,
      rows: rowsRot,
      rotated: true
    }
  }

  return {
    count: Math.max(1, countNormal),
    cols: Math.max(1, colsNormal),
    rows: Math.max(1, rowsNormal),
    rotated: false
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
 * Tính toàn bộ bảng giá in nhanh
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

  // 2. Tiền giấy
  const cutRatio = Math.max(1, Number(input.cutRatio) || 1)
  const largeSheetPrice = Math.max(0, Number(input.largeSheetPrice) || 0)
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

  // 4. Gia công: Cắt thành phẩm
  const cutEnabled = Boolean(input.cutEnabled)
  const cutPricePerSheet = Math.max(0, Number(input.cutPricePerSheet) || 0)
  const cutMinBatchPrice = Math.max(0, Number(input.cutMinBatchPrice) || 0)
  const cutRawCost = Math.round(netPrintSheets * cutPricePerSheet)
  const cutCost = cutEnabled ? Math.max(cutRawCost, cutMinBatchPrice) : 0
  const cutMinApplied = cutEnabled && cutMinBatchPrice > cutRawCost

  // 5. Gia công bổ sung (tùy chọn)
  const extraFinishing = []

  if (input.laminationEnabled) {
    const lamSides = Number(input.laminationSides) === 2 ? 2 : 1
    const lamMode = input.laminationMode === 'sheet' ? 'sheet' : 'click'
    const lamPrice = Math.max(0, Number(input.laminationPricePerSheet) || 0)
    const lamMin = Math.max(0, Number(input.laminationMinPrice) || 0)
    const lamClicks = Math.ceil(totalPrintSheets * clickFactor) * lamSides
    const lamRaw = lamMode === 'click'
      ? Math.round(lamClicks * lamPrice)
      : Math.round(totalPrintSheets * lamSides * lamPrice)
    const lamCost = Math.max(lamRaw, lamMin)
    const lamTypeLabel = input.laminationType === 'matte' ? 'mờ' : 'bóng'
    extraFinishing.push({
      key: 'lamination',
      title: 'Tiền cán màng',
      detail: lamMode === 'click'
        ? `Màng nhiệt ${lamTypeLabel} (${lamSides} mặt) · ${lamClicks.toFixed(1)} click A4 × ${formatVnd(lamPrice)} đ/click${lamMin > lamRaw ? ` (Tối thiểu: ${formatVnd(lamMin)} đ)` : ''}`
        : `Màng nhiệt ${lamTypeLabel} (${lamSides} mặt) · ${formatVnd(totalPrintSheets)} tờ × ${lamSides} mặt × ${formatVnd(lamPrice)} đ/tờ${lamMin > lamRaw ? ` (Tối thiểu: ${formatVnd(lamMin)} đ)` : ''}`,
      cost: lamCost
    })
  }

  if (input.dieCutEnabled) {
    const diePrice = Math.max(0, Number(input.dieCutPricePerSheet) || 0)
    const dieMin = Math.max(0, Number(input.dieCutMinPrice) || 0)
    const dieRaw = Math.round(netPrintSheets * diePrice)
    const dieCost = Math.max(dieRaw, dieMin)
    extraFinishing.push({
      key: 'diecut',
      title: 'Bế demi / Bế thành phẩm',
      detail: `${netPrintSheets} tờ in × ${formatVnd(diePrice)} đ/tờ${dieMin > dieRaw ? ` (Áp dụng tối thiểu: ${formatVnd(dieMin)} đ)` : ''}`,
      cost: dieCost
    })
  }

  if (input.creaseEnabled) {
    const creasePrice = Math.max(0, Number(input.creasePricePerSheet) || 0)
    const creaseMin = Math.max(0, Number(input.creaseMinPrice) || 0)
    const creaseRaw = Math.round(netPrintSheets * creasePrice)
    const creaseCost = Math.max(creaseRaw, creaseMin)
    extraFinishing.push({
      key: 'crease',
      title: 'Cấn gấp / Cấn đường',
      detail: `${netPrintSheets} tờ in × ${formatVnd(creasePrice)} đ/tờ${creaseMin > creaseRaw ? ` (Áp dụng tối thiểu: ${formatVnd(creaseMin)} đ)` : ''}`,
      cost: creaseCost
    })
  }

  const otherFee = Math.max(0, Math.round(Number(input.otherFee) || 0))
  if (otherFee > 0) {
    extraFinishing.push({
      key: 'other',
      title: input.otherFeeLabel?.trim() || 'Phí thiết kế / Gia công khác',
      detail: 'Phí cố định bổ sung cho đơn hàng',
      cost: otherFee
    })
  }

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
    quantity,
    itemsPerSheet,
    sides,
    wasteSheets,
    netPrintSheets,
    totalPrintSheets,
    maxItemsInSheets,
    cutRatio,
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
    cutPricePerSheet,
    cutMinBatchPrice,
    cutRawCost,
    cutCost,
    cutMinApplied,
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

export function formatVnd(amount) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(amount) || 0))
}
