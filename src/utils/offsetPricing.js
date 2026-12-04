/**
 * STANDARD OFFSET PRINTING PRICING & IMPOSITION ENGINE (ESM)
 * Đã chuẩn hóa & khắc phục đầy đủ 5 điểm nghiệp vụ:
 * 1. Khổ giấy nguyên chuẩn VN: 650×860, 700×1000, 790×1090.
 * 2. Hỗ trợ bảng giá riêng theo từng khổ giấy lớn khi tính theo tờ (mode: 'sheet').
 * 3. Sửa vòng lặp v-strip & h-strip (k <= maxColsNormal / maxRowsNormal) không bỏ sót phương án tối ưu.
 * 4. Chế độ 'auto' tự nhận diện in 1 mặt khi colorsBack === 0.
 * 5. Bù hao mặt 2 thực tế cho Tự trở (+25%), giảm giá 1–2 màu cho mô hình trọn gói, hỗ trợ Markup & Margin.
 */

export const DEFAULT_MACHINE_PROFILES = [
  {
    id: 'sm52',
    name: 'Máy nhỏ (520×370)',
    gripperMin: 210,
    gripperMax: 520,
    depthMin: 140,
    depthMax: 370,
    setupSheetsPerPlateSet: 80,
    platePrice: 45000,
    baseRunFee: 180000,
    baseImpressions: 1000,
    extraPer1000Fee: 60000,
    packagePricing: {
      basePackageFee: 450000,
      basePackageImpressions: 3000,
      extraPerImpressionFee: 100,
      stockSurchargePerSet: 50000,
      heavyGsmThreshold: 350,
      heavyGsmSurchargePct: 0.2
    }
  },
  {
    id: 'gto52',
    name: 'Máy trung (650×450)',
    gripperMin: 297,
    gripperMax: 650,
    depthMin: 210,
    depthMax: 450,
    setupSheetsPerPlateSet: 120,
    platePrice: 60000,
    baseRunFee: 250000,
    baseImpressions: 1000,
    extraPer1000Fee: 80000,
    packagePricing: {
      basePackageFee: 600000,
      basePackageImpressions: 3000,
      extraPerImpressionFee: 120,
      stockSurchargePerSet: 70000,
      heavyGsmThreshold: 350,
      heavyGsmSurchargePct: 0.2
    }
  },
  {
    id: 'cd74',
    name: 'Máy vừa (790×540)',
    gripperMin: 400,
    gripperMax: 790,
    depthMin: 280,
    depthMax: 540,
    setupSheetsPerPlateSet: 150,
    platePrice: 80000,
    baseRunFee: 350000,
    baseImpressions: 2000,
    extraPer1000Fee: 100000,
    packagePricing: {
      basePackageFee: 740000,
      basePackageImpressions: 3000,
      extraPerImpressionFee: 140,
      stockSurchargePerSet: 100000,
      heavyGsmThreshold: 350,
      heavyGsmSurchargePct: 0.2
    }
  },
  {
    id: 'cd102',
    name: 'Máy lớn (1020×720)',
    gripperMin: 480,
    gripperMax: 1020,
    depthMin: 340,
    depthMax: 720,
    setupSheetsPerPlateSet: 200,
    platePrice: 110000,
    baseRunFee: 500000,
    baseImpressions: 3000,
    extraPer1000Fee: 130000,
    packagePricing: {
      basePackageFee: 1120000,
      basePackageImpressions: 3000,
      extraPerImpressionFee: 200,
      stockSurchargePerSet: 100000,
      heavyGsmThreshold: 350,
      heavyGsmSurchargePct: 0.2
    }
  }
]

export const DEFAULT_PREFERRED_PRINT_SIZES = [
  { w: 320, h: 430 },
  { w: 360, h: 390 },
  { w: 390, h: 540 },
  { w: 430, h: 650 },
  { w: 540, h: 790 },
  { w: 650, h: 860 },
  { w: 720, h: 1020 },
  { w: 260, h: 360 }
]

// Chuẩn 3 khổ giấy nguyên công nghiệp tại Việt Nam (65×86, 70×100, 79×109)
export const DEFAULT_LARGE_PAPER_SIZES = [
  { key: '650x860', label: '65 × 86 cm', w: 650, h: 860, defaultSheetPrice: 2700 },
  { key: '700x1000', label: '70 × 100 cm', w: 700, h: 1000, defaultSheetPrice: 3400 },
  { key: '790x1090', label: '79 × 109 cm', w: 790, h: 1090, defaultSheetPrice: 4200 }
]

export const OFFSET_PAPER_PRESETS = [
  { id: 'c150', name: 'Couche 150gsm (Tờ rơi, Brochure)', stockType: 'couche', gsm: 150, pricePerTon: 32000000 },
  { id: 'c200', name: 'Couche 200gsm (Tờ rơi dày, Ruột đẹp)', stockType: 'couche', gsm: 200, pricePerTon: 32000000 },
  { id: 'c250', name: 'Couche 250gsm (Bìa Catalogue, Voucher)', stockType: 'couche', gsm: 250, pricePerTon: 32000000 },
  { id: 'c300', name: 'Couche 300gsm (Namecard, Bìa, Thẻ)', stockType: 'couche', gsm: 300, pricePerTon: 32000000 },
  { id: 'f100', name: 'Fort 100gsm (Bao thư, Tiêu đề thư)', stockType: 'fort', gsm: 100, pricePerTon: 30000000 },
  { id: 'f120', name: 'Fort 120gsm (Bao thư A4/A5 dày)', stockType: 'fort', gsm: 120, pricePerTon: 30000000 },
  { id: 'i300', name: 'Ivory 300gsm (Hộp giấy, Túi giấy)', stockType: 'ivory', gsm: 300, pricePerTon: 35000000 },
  { id: 'i350', name: 'Ivory 350gsm (Hộp cứng, Túi dày)', stockType: 'ivory', gsm: 350, pricePerTon: 35000000 },
  { id: 'd300', name: 'Duplex 300gsm (Hộp giấy giá rẻ)', stockType: 'duplex', gsm: 300, pricePerTon: 23000000 },
  { id: 'k250', name: 'Kraft nâu 250gsm (Túi giấy Kraft)', stockType: 'kraft', gsm: 250, pricePerTon: 28000000 }
]

export const OFFSET_PRODUCT_PRESETS = [
  { label: 'Tờ rơi A4 (210×297)', w: 210, h: 297, qty: 2000, colorsFront: 4, colorsBack: 4, paperId: 'c150' },
  { label: 'Tờ rơi A5 (148×210)', w: 148, h: 210, qty: 3000, colorsFront: 4, colorsBack: 4, paperId: 'c150' },
  { label: 'Namecard (90×55)', w: 90, h: 55, qty: 5000, colorsFront: 4, colorsBack: 4, paperId: 'c300' },
  { label: 'Bìa Folder (440×310)', w: 440, h: 310, qty: 1000, colorsFront: 4, colorsBack: 4, paperId: 'c300' },
  { label: 'Vỏ hộp trải phẳng (250×350)', w: 250, h: 350, qty: 3000, colorsFront: 4, colorsBack: 0, paperId: 'i350' },
  { label: 'Voucher (70×180)', w: 70, h: 180, qty: 2000, colorsFront: 4, colorsBack: 4, paperId: 'c300' }
]

export const METHOD_SPECS = {
  in_1_mat: {
    code: 'in_1_mat',
    label: 'In 1 mặt',
    isTwoSided: false,
    plateSets: 1,
    setupMultiplier: 1.0,
    defaultMargins: { top: 12, bottom: 3, left: 3, right: 3 },
    parityAxis: null,
    allowMixedStrip: true
  },
  tu_tro_tay: {
    code: 'tu_tro_tay',
    label: 'Tự trở tay kê (Work & Turn)',
    isTwoSided: true,
    plateSets: 1,
    setupMultiplier: 1.25, // +25% bù hao canh mặt 2 thực tế
    defaultMargins: { top: 12, bottom: 3, left: 5, right: 5 },
    parityAxis: 'cols',
    allowMixedStrip: false
  },
  tu_tro_nhip: {
    code: 'tu_tro_nhip',
    label: 'Tự trở nhíp (Work & Tumble)',
    isTwoSided: true,
    plateSets: 1,
    setupMultiplier: 1.25,
    defaultMargins: { top: 12, bottom: 12, left: 5, right: 5 },
    parityAxis: 'rows',
    allowMixedStrip: false
  },
  ab: {
    code: 'ab',
    label: 'In AB (Work & Back)',
    isTwoSided: true,
    plateSets: 2,
    setupMultiplier: 2.0,
    defaultMargins: { top: 12, bottom: 3, left: 3, right: 3 },
    parityAxis: null,
    allowMixedStrip: true
  }
}

function roundToStep(value, step) {
  return Math.ceil(value / step) * step
}

function slots(usableDim, itemDim, gutter) {
  if (usableDim < itemDim || itemDim <= 0) return 0
  return Math.floor((usableDim + gutter) / (itemDim + gutter))
}

function fitsMachine(sheetW, sheetH, machine) {
  const gMin = machine.gripperMin ?? 0
  const gMax = machine.gripperMax ?? 0
  const dMin = machine.depthMin ?? 0
  const dMax = machine.depthMax ?? 0
  return sheetW >= gMin && sheetW <= gMax && sheetH >= dMin && sheetH <= dMax
}

export function advancedFit(itemW, itemH, sheetW, sheetH, gutter, margins, options = {}) {
  const allowRotate = options.allowRotate !== false
  const allowMixedStrip = options.allowMixedStrip !== false
  const parityAxis = options.parityAxis || null

  const uW = sheetW - (margins.left + margins.right)
  const uH = sheetH - (margins.top + margins.bottom)
  if (uW <= 0 || uH <= 0) return null

  const candidates = []

  function isValidParity(nc, nr) {
    if (parityAxis === 'cols') return nc > 0 && nc % 2 === 0 && nr > 0
    if (parityAxis === 'rows') return nr > 0 && nr % 2 === 0 && nc > 0
    return nc > 0 && nr > 0
  }

  // 1. Lưới thẳng
  const nc1 = slots(uW, itemW, gutter)
  const nr1 = slots(uH, itemH, gutter)
  if (isValidParity(nc1, nr1)) {
    candidates.push({
      strategy: 'grid',
      rotated: false,
      nc: nc1,
      nr: nr1,
      count: nc1 * nr1,
      desc: `${nc1}×${nr1}`
    })
  }

  // 2. Lưới xoay 90°
  if (allowRotate) {
    const nc2 = slots(uW, itemH, gutter)
    const nr2 = slots(uH, itemW, gutter)
    if (isValidParity(nc2, nr2)) {
      candidates.push({
        strategy: 'grid',
        rotated: true,
        nc: nc2,
        nr: nr2,
        count: nc2 * nr2,
        desc: `${nc2}×${nr2} (xoay)`
      })
    }
  }

  // 3. Chia dải dọc & ngang (Fix: k <= maxColsNormal / maxRowsNormal để không bỏ sót lề thừa!)
  if (allowRotate && allowMixedStrip && !parityAxis) {
    const maxColsNormal = slots(uW, itemW, gutter)
    for (let k = 1; k <= maxColsNormal; k++) {
      const usedW = k * itemW + (k - 1) * gutter
      const remW = uW - usedW - gutter
      const rCols = slots(remW, itemH, gutter)
      const rowsN = slots(uH, itemH, gutter)
      const rowsR = slots(uH, itemW, gutter)
      if (rCols > 0 && rowsN > 0 && rowsR > 0) {
        candidates.push({
          strategy: 'v-strip',
          rotated: false,
          nc: k + rCols,
          nr: Math.max(rowsN, rowsR),
          count: k * rowsN + rCols * rowsR,
          desc: `${k}C(${rowsN}) + ${rCols}C xoay(${rowsR})`
        })
      }
    }

    const maxRowsNormal = slots(uH, itemH, gutter)
    for (let k = 1; k <= maxRowsNormal; k++) {
      const usedH = k * itemH + (k - 1) * gutter
      const remH = uH - usedH - gutter
      const rRows = slots(remH, itemW, gutter)
      const colsN = slots(uW, itemW, gutter)
      const colsR = slots(uW, itemH, gutter)
      if (rRows > 0 && colsN > 0 && colsR > 0) {
        candidates.push({
          strategy: 'h-strip',
          rotated: false,
          nc: Math.max(colsN, colsR),
          nr: k + rRows,
          count: k * colsN + rRows * colsR,
          desc: `${k}H(${colsN}) + ${rRows}H xoay(${colsR})`
        })
      }
    }
  }

  if (candidates.length === 0) return null

  candidates.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count
    if ((a.strategy === 'grid') !== (b.strategy === 'grid')) {
      return a.strategy === 'grid' ? -1 : 1
    }
    if (a.rotated !== b.rotated) return a.rotated ? 1 : -1
    return 0
  })

  const best = candidates[0]
  const usedArea = best.count * (itemW * itemH)
  const sheetArea = sheetW * sheetH
  best.utilPct = (usedArea / sheetArea) * 100
  best.wastePct = 100 - best.utilPct
  return best
}

function buildCandidatePrintSheets(itemW, itemH, gutter, margins, methodSpec, machine, preferredSizes) {
  const map = new Map()

  function addSheet(w, h, isPreferred) {
    if (!fitsMachine(w, h, machine)) return
    const key = `${w}x${h}`
    if (map.has(key)) {
      if (isPreferred) map.get(key).isPreferred = true
      return
    }
    map.set(key, { w, h, isPreferred: Boolean(isPreferred) })
  }

  ;(preferredSizes || []).forEach(s => {
    addSheet(s.w, s.h, true)
    if (s.w !== s.h) addSheet(s.h, s.w, true)
  })

  const maxCols = 16
  const maxRows = 16
  const gMax = machine.gripperMax
  const dMax = machine.depthMax
  const orientations = [
    { iw: itemW, ih: itemH },
    { iw: itemH, ih: itemW }
  ]

  orientations.forEach(ori => {
    for (let nc = 1; nc <= maxCols; nc++) {
      if (methodSpec.parityAxis === 'cols' && nc % 2 !== 0) continue
      const contentW = nc * ori.iw + (nc - 1) * gutter
      const sW = roundToStep(contentW + margins.left + margins.right, 5)
      if (sW > gMax) break

      for (let nr = 1; nr <= maxRows; nr++) {
        if (methodSpec.parityAxis === 'rows' && nr % 2 !== 0) continue
        const contentH = nr * ori.ih + (nr - 1) * gutter
        const sH = roundToStep(contentH + margins.top + margins.bottom, 5)
        if (sH > dMax) break

        addSheet(sW, sH, false)
      }
    }
  })

  return Array.from(map.values())
}

export function calculatePaperCost(largeSheet, largeSheetsNeeded, paperPricing) {
  const mode = (paperPricing && paperPricing.mode) || 'ton'
  if (mode === 'ton') {
    const gsm = Number(paperPricing.gsm) || 0
    const pricePerTon = Number(paperPricing.pricePerTon) || 0
    const weightKgPerSheet = (largeSheet.w / 1000) * (largeSheet.h / 1000) * (gsm / 1000)
    const totalKg = weightKgPerSheet * largeSheetsNeeded
    const pricePerKg = pricePerTon / 1000
    const totalPaperCost = Math.round(totalKg * pricePerKg)
    const unitSheetCost = Math.round(weightKgPerSheet * pricePerKg)
    return {
      mode: 'ton',
      unitSheetCost,
      totalKg: Number(totalKg.toFixed(2)),
      totalPaperCost
    }
  }

  // Fix: Hỗ trợ đơn giá riêng cho từng khổ giấy lớn (650x860, 700x1000, 790x1090)
  const sizeKey = `${largeSheet.w}x${largeSheet.h}`
  const bySize = paperPricing && paperPricing.pricesBySize
  const pricePerSheet =
    bySize && bySize[sizeKey] != null
      ? Number(bySize[sizeKey])
      : Number((paperPricing && paperPricing.pricePerSheet) || largeSheet.defaultSheetPrice || 0)

  return {
    mode: 'sheet',
    unitSheetCost: pricePerSheet,
    totalKg: null,
    totalPaperCost: Math.round(largeSheetsNeeded * pricePerSheet)
  }
}

export function calculatePlateAndPressCost(methodSpec, totalPrintSheets, colorsFront, colorsBack, machine, options = {}) {
  const pricingModel = options.pricingModel === 'package' ? 'package' : 'itemized'
  const cFront = Math.max(1, Number(colorsFront) || 4)
  const cBack = methodSpec.isTwoSided ? Math.max(1, Number(colorsBack) || cFront) : 0

  let plateCount = cFront
  if (methodSpec.code === 'ab') {
    plateCount = cFront + cBack
  } else if (methodSpec.code === 'tu_tro_tay' || methodSpec.code === 'tu_tro_nhip') {
    plateCount = Math.max(cFront, cBack)
  }

  const plateUnitPrice = Number(machine.platePrice || 0)
  const totalImpressions = methodSpec.isTwoSided ? totalPrintSheets * 2 : totalPrintSheets

  if (pricingModel === 'package') {
    const pkg = machine.packagePricing || {
      basePackageFee: 740000,
      basePackageImpressions: 3000,
      extraPerImpressionFee: 140,
      stockSurchargePerSet: 100000,
      heavyGsmThreshold: 350,
      heavyGsmSurchargePct: 0.2
    }

    const impressionsPerPlateSet =
      methodSpec.isTwoSided && methodSpec.plateSets === 1 ? totalPrintSheets * 2 : totalPrintSheets
    const extraImpressionsPerSet = Math.max(0, impressionsPerPlateSet - Number(pkg.basePackageImpressions || 0))
    const totalExtraImpressions = extraImpressionsPerSet * methodSpec.plateSets

    const stockType = String(options.paperStockType || 'couche').toLowerCase()
    const needsStockSurcharge = ['duplex', 'ivory', 'kraft', 'special'].includes(stockType)
    const stockSurcharge = needsStockSurcharge ? Number(pkg.stockSurchargePerSet || 0) * methodSpec.plateSets : 0

    const gsm = Number(options.paperGsm || 0)
    const heavyMultiplier = gsm >= Number(pkg.heavyGsmThreshold || 350) ? 1 + Number(pkg.heavyGsmSurchargePct || 0) : 1

    // Fix: Hệ số giảm cho bài 1–2 màu trong mô hình trọn gói
    const maxColorsPerSet = Math.max(cFront, cBack)
    const lowColorFactor = maxColorsPerSet === 1 ? 0.6 : maxColorsPerSet === 2 ? 0.78 : 1.0

    const basePackageTotal =
      Math.round(methodSpec.plateSets * Number(pkg.basePackageFee || 0) * heavyMultiplier * lowColorFactor) + stockSurcharge
    const extraRunCost = Math.round(totalExtraImpressions * Number(pkg.extraPerImpressionFee || 0) * heavyMultiplier * lowColorFactor)

    const includedPlates = 4 * methodSpec.plateSets
    const extraColorPlates = Math.max(0, plateCount - includedPlates)
    const extraPlateCost = Math.round(extraColorPlates * plateUnitPrice)

    return {
      pricingModel: 'package',
      plateCount,
      includedPlatesInPackage: Math.min(plateCount, includedPlates),
      plateUnitPrice,
      plateCost: extraPlateCost,
      totalImpressions,
      extraImpressions: totalExtraImpressions,
      pressCost: basePackageTotal + extraRunCost,
      packageBreakdown: {
        basePackageTotal,
        stockSurcharge,
        heavyMultiplier,
        lowColorFactor,
        extraRunCost,
        extraPlateCost
      }
    }
  }

  // Mô hình tách riêng kẽm + công in
  const plateCost = Math.round(plateCount * plateUnitPrice)
  const baseImpressions = Number(machine.baseImpressions || 1000)
  const baseRunFee = Number(machine.baseRunFee || 0)
  const extraPer1000Fee = Number(machine.extraPer1000Fee || 0)

  const minIncludedImpressions = methodSpec.plateSets * baseImpressions
  const extraImpressions = Math.max(0, totalImpressions - minIncludedImpressions)
  const extraBlocks = Math.ceil(extraImpressions / 1000)
  const pressCost = Math.round(methodSpec.plateSets * baseRunFee + extraBlocks * extraPer1000Fee)

  return {
    pricingModel: 'itemized',
    plateCount,
    includedPlatesInPackage: 0,
    plateUnitPrice,
    plateCost,
    totalImpressions,
    extraImpressions,
    pressCost,
    packageBreakdown: null
  }
}

export function calculateFinishingCost(qty, printW, printH, totalPrintSheets, largeSheetsNeeded, cfg = {}) {
  const breakdown = []
  let total = 0

  // 1. Cắt xả & Xén thành phẩm
  if (cfg.cuttingEnabled !== false) {
    const cuttingFee = Number(cfg.cuttingBaseFee || 0) + largeSheetsNeeded * Number(cfg.cuttingPerLargeSheet || 0)
    if (cuttingFee > 0) {
      const val = Math.round(cuttingFee)
      total += val
      breakdown.push({ name: 'Cắt xả & Xén thành phẩm', cost: val })
    }
  }

  // 2. Cán màng (m² tờ in × số mặt cán)
  const lamSides = Number(cfg.laminationSides || 0)
  const lamRateM2 = Number(cfg.laminationRatePerM2 || 0)
  const lamMinFee = Number(cfg.laminationMinFee || 0)
  if (lamSides > 0 && lamRateM2 > 0) {
    const sheetM2 = (printW / 1000) * (printH / 1000)
    const totalM2 = Number((sheetM2 * totalPrintSheets * lamSides).toFixed(2))
    const rawLam = totalM2 * lamRateM2
    const val = Math.round(Math.max(lamMinFee, rawLam))
    total += val
    breakdown.push({
      name: `Cán màng (${lamSides} mặt · ${totalM2} m²${lamMinFee > rawLam ? ', tối thiểu' : ''})`,
      cost: val
    })
  }

  // 3. Bế khuôn (hộp / túi / tem)
  if (cfg.dieCutEnabled) {
    const moldFee = Math.max(0, Math.round(Number(cfg.dieCutMoldFee || 0)))
    const passRate = Math.max(0, Number(cfg.dieCutPassRate || 0))
    const minFee = Math.max(0, Math.round(Number(cfg.dieCutMinFee || 0)))
    const labor = Math.max(minFee, Math.round(totalPrintSheets * passRate))
    const val = moldFee + labor
    if (val > 0) {
      total += val
      breakdown.push({
        name: `Bế khuôn (Khuôn ${formatVnd(moldFee)} đ + Công bế ${formatVnd(labor)} đ)`,
        cost: val
      })
    }
  }

  // 4. Thành phẩm chọn từ Bảng giá thành phẩm (FinishingCatalogPanel)
  if (Array.isArray(cfg.catalogFinishingItems)) {
    cfg.catalogFinishingItems.forEach(ci => {
      const c = Math.max(0, Math.round(Number(ci.cost) || 0))
      if (c > 0) {
        total += c
        breakdown.push({
          name: `${ci.name} (${ci.detail})`,
          cost: c
        })
      }
    })
  }

  // 5. Gia công khác (ép kim / đóng cuốn / dán hộp / thiết kế)
  const otherFee = Math.max(0, Math.round(Number(cfg.otherFee || 0)))
  if (otherFee > 0) {
    total += otherFee
    breakdown.push({
      name: cfg.otherFeeLabel?.trim() || 'Gia công khác / Thiết kế / Giao hàng',
      cost: otherFee
    })
  }

  return { totalFinishingCost: total, breakdown }
}

export function calculateOffset(input) {
  const ktpW = Number(input.ktpW)
  const ktpH = Number(input.ktpH)
  const qty = Math.max(1, Math.floor(Number(input.qty) || 0))
  if (!(ktpW > 0 && ktpH > 0 && qty > 0)) {
    return { bestOption: null, options: [], totalCandidatesEvaluated: 0 }
  }

  const bleed = input.bleed != null ? Number(input.bleed) : 1.5
  const gutter = input.gutter != null ? Number(input.gutter) : 0
  const itemW = ktpW + 2 * bleed
  const itemH = ktpH + 2 * bleed

  const colorsFront = Math.max(1, Number(input.colorsFront) || 4)
  const colorsBack = Math.max(0, Number(input.colorsBack ?? 4))

  // Fix: auto tự chọn in_1_mat khi colorsBack === 0
  const selectedMethod = input.method || 'auto'
  const methodKeys =
    selectedMethod === 'auto'
      ? colorsBack === 0
        ? ['in_1_mat']
        : ['tu_tro_tay', 'tu_tro_nhip', 'ab']
      : [selectedMethod]

  const machines = input.machineId && input.machineId !== 'auto'
    ? DEFAULT_MACHINE_PROFILES.filter(m => m.id === input.machineId)
    : DEFAULT_MACHINE_PROFILES

  const preferredSizes = input.preferredPrintSizes || DEFAULT_PREFERRED_PRINT_SIZES
  const largeSizes = input.largePaperSizes || DEFAULT_LARGE_PAPER_SIZES
  const enforceGrain = Boolean(input.enforceGrain)
  const profitPct = Math.max(0, Number(input.profitPct || 0))
  const profitMode = input.profitMode === 'margin' ? 'margin' : 'markup'
  const vatPct = Math.max(0, Number(input.vatPct || 0))

  const allOptions = []

  machines.forEach(machine => {
    methodKeys.forEach(mKey => {
      const spec = METHOD_SPECS[mKey]
      if (!spec) return

      const margins = Object.assign({}, spec.defaultMargins)
      const candidateSheets = buildCandidatePrintSheets(
        itemW,
        itemH,
        gutter,
        margins,
        spec,
        machine,
        preferredSizes
      )

      candidateSheets.forEach(sheet => {
        const fit = advancedFit(itemW, itemH, sheet.w, sheet.h, gutter, margins, {
          allowRotate: true,
          allowMixedStrip: spec.allowMixedStrip,
          parityAxis: spec.parityAxis
        })
        if (!fit || fit.count <= 0) return

        const netPrintSheets = Math.ceil(qty / fit.count)
        const wastePctCfg = input.finishingWastePct != null ? Number(input.finishingWastePct) / 100 : 0.02
        const setupSheets = Math.round(machine.setupSheetsPerPlateSet * spec.setupMultiplier)
        const finishingSpoilage = Math.ceil(netPrintSheets * wastePctCfg)
        const totalPrintSheets = netPrintSheets + setupSheets + finishingSpoilage

        const largeCutOptions = []
        largeSizes.forEach(large => {
          const cut = advancedFit(
            sheet.w,
            sheet.h,
            large.w,
            large.h,
            0,
            { top: 0, bottom: 0, left: 0, right: 0 },
            { allowRotate: !enforceGrain, allowMixedStrip: !enforceGrain, parityAxis: null }
          )
          if (!cut || cut.count <= 0) return

          const largeSheetsNeeded = Math.ceil(totalPrintSheets / cut.count)
          const paperRes = calculatePaperCost(large, largeSheetsNeeded, input.paperPricing)

          largeCutOptions.push({
            largeW: large.w,
            largeH: large.h,
            cutCount: cut.count,
            cutDesc: cut.desc,
            cutUtilPct: Number(cut.utilPct.toFixed(1)),
            largeSheetsNeeded,
            paper: paperRes
          })
        })

        if (largeCutOptions.length === 0) return

        largeCutOptions.sort((a, b) => {
          if (a.paper.totalPaperCost !== b.paper.totalPaperCost) {
            return a.paper.totalPaperCost - b.paper.totalPaperCost
          }
          if (b.cutUtilPct !== a.cutUtilPct) return b.cutUtilPct - a.cutUtilPct
          return a.largeSheetsNeeded - b.largeSheetsNeeded
        })

        const bestLarge = largeCutOptions[0]
        const pressRes = calculatePlateAndPressCost(
          spec,
          totalPrintSheets,
          colorsFront,
          colorsBack,
          machine,
          {
            pricingModel: input.pricingModel || 'package',
            paperStockType: input.paperPricing && input.paperPricing.stockType,
            paperGsm: input.paperPricing && input.paperPricing.gsm
          }
        )

        const finishRes = calculateFinishingCost(
          qty,
          sheet.w,
          sheet.h,
          totalPrintSheets,
          bestLarge.largeSheetsNeeded,
          input.finishing
        )

        const totalCost =
          bestLarge.paper.totalPaperCost +
          pressRes.plateCost +
          pressRes.pressCost +
          finishRes.totalFinishingCost

        const rate = profitPct / 100
        const sellingPriceBeforeVat =
          profitMode === 'margin' && rate < 0.95
            ? Math.round(totalCost / (1 - rate))
            : Math.round(totalCost * (1 + rate))
        const profitAmount = sellingPriceBeforeVat - totalCost
        const vatAmount = Math.round((sellingPriceBeforeVat * vatPct) / 100)
        const sellingPriceWithVat = sellingPriceBeforeVat + vatAmount

        allOptions.push({
          key: `${machine.id}_${spec.code}_${sheet.w}x${sheet.h}`,
          machineId: machine.id,
          machineName: machine.name,
          method: spec.code,
          methodLabel: spec.label,
          plateSets: spec.plateSets,
          sheetW: sheet.w,
          sheetH: sheet.h,
          isPreferred: sheet.isPreferred,
          fitCount: fit.count,
          fitDesc: fit.desc,
          fitUtilPct: Number(fit.utilPct.toFixed(1)),
          netPrintSheets,
          spoilage: {
            setupSheets,
            finishingSpoilage,
            totalSpoilage: setupSheets + finishingSpoilage
          },
          totalPrintSheets,
          bestLargeCut: bestLarge,
          allLargeCuts: largeCutOptions,
          costs: {
            pricingModel: pressRes.pricingModel,
            paperCost: bestLarge.paper.totalPaperCost,
            plateCount: pressRes.plateCount,
            includedPlatesInPackage: pressRes.includedPlatesInPackage,
            plateCost: pressRes.plateCost,
            totalImpressions: pressRes.totalImpressions,
            extraImpressions: pressRes.extraImpressions,
            pressCost: pressRes.pressCost,
            packageBreakdown: pressRes.packageBreakdown,
            finishingCost: finishRes.totalFinishingCost,
            finishingBreakdown: finishRes.breakdown,
            totalCost,
            profitAmount,
            sellingPriceBeforeVat,
            vatAmount,
            sellingPriceWithVat,
            unitPriceBeforeVat: Math.round(sellingPriceBeforeVat / qty),
            unitPriceWithVat: Math.round(sellingPriceWithVat / qty)
          }
        })
      })
    })
  })

  allOptions.sort((a, b) => {
    if (a.costs.totalCost !== b.costs.totalCost) return a.costs.totalCost - b.costs.totalCost
    if (a.plateSets !== b.plateSets) return a.plateSets - b.plateSets
    if (a.isPreferred !== b.isPreferred) return a.isPreferred ? -1 : 1
    return b.fitUtilPct - a.fitUtilPct
  })

  // Lọc trùng để top 6 phương án đa dạng hơn (mỗi cặp máy+kỹ thuật giữ phương án rẻ nhất)
  const deduped = []
  const seen = new Set()
  for (const opt of allOptions) {
    const groupKey = `${opt.machineId}_${opt.method}`
    if (!seen.has(groupKey)) {
      seen.add(groupKey)
      deduped.push(opt)
    }
    if (deduped.length >= 6) break
  }

  return {
    bestOption: allOptions[0] || null,
    topOptions: deduped,
    totalCandidatesEvaluated: allOptions.length
  }
}

export function comparePricingModels(input) {
  const itemized = calculateOffset({ ...input, pricingModel: 'itemized' })
  const pkg = calculateOffset({ ...input, pricingModel: 'package' })
  const c1 = itemized.bestOption ? itemized.bestOption.costs.totalCost : null
  const c2 = pkg.bestOption ? pkg.bestOption.costs.totalCost : null
  return {
    itemized,
    package: pkg,
    cheaperModel: c1 != null && c2 != null ? (c1 <= c2 ? 'itemized' : 'package') : null,
    costDiff: c1 != null && c2 != null ? Math.abs(c1 - c2) : 0
  }
}

export function formatVnd(amount) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(amount) || 0))
}
