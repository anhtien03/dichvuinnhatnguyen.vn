/**
 * ENGINE BÌNH & TÍNH GIÁ TEM NHÃN NÂNG CAO (5 KHỔ GIẤY + MÁY BẾ AVITECH / GRAPHTEC)
 * Dùng chung bảng giá Click A4 lũy tiến 15 bậc với Tính Giá In Nhanh.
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

function calcProgressiveClick(clicks) {
  const tiers = loadSharedClickTiers()
  return calculateProgressiveClickCost(clicks, tiers).totalCost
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

  if (shape === 'circle' && uW >= iw && uH >= iw) {
    const stepX = iw + g
    const stepY = stepX * 0.8660254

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
