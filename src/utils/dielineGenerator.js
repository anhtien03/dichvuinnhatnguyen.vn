/**
 * ENGINE TẠO KHUÔN BẾ BAO BÌ 1:1 (DIELINE GENERATOR)
 * - Đơn vị chuẩn: milimet (mm) tỷ lệ 1:1
 * - 3 lớp tiêu chuẩn ngành in:
 *     + CUT    (Đỏ nét liền): đường dao cắt bế & lỗ xỏ dây
 *     + CREASE (Xanh nét đứt): đường dao cấn gấp
 *     + BLEED  (Hồng nhạt): khung tràn lề tham chiếu
 * - Xuất SVG 1:1 (mở chuẩn mm trên Illustrator / CorelDRAW)
 * - Xuất DXF R12 (3 layer CUT / CREASE / BLEED cho xưởng làm khuôn laser)
 */

export const DIELINE_TYPES = [
  { id: 'shopping_bag', label: 'Túi shopping quai dây' },
  { id: 'diecut_bag', label: 'Túi quai đục lỗ hột xoài' },
  { id: 'tuck_end_box', label: 'Hộp nắp gài đầu đuôi' },
  { id: 'lock_bottom_box', label: 'Hộp nắp cài đáy khóa' },
  { id: 'folder', label: 'Folder / Kẹp file A4' },
  { id: 'red_envelope', label: 'Bao lì xì' }
]

export function getDefaultParamsForType(typeId) {
  switch (typeId) {
    case 'diecut_bag':
      return {
        type: 'diecut_bag',
        w: 250,
        d: 100,
        h: 320,
        glueFlap: 15,
        bleed: 3,
        tuckTongue: 12,
        topFold: 35,
        bottomOverlap: 10,
        holeDia: 22,
        holeSpacing: 80,
        paperThickness: 0.3,
        splitTwoPieces: false
      }
    case 'tuck_end_box':
      return {
        type: 'tuck_end_box',
        w: 80,
        d: 60,
        h: 140,
        glueFlap: 15,
        bleed: 3,
        tuckTongue: 15,
        topFold: 0,
        bottomOverlap: 0,
        holeDia: 0,
        holeSpacing: 0,
        paperThickness: 0.35,
        splitTwoPieces: false
      }
    case 'lock_bottom_box':
      return {
        type: 'lock_bottom_box',
        w: 100,
        d: 80,
        h: 150,
        glueFlap: 15,
        bleed: 3,
        tuckTongue: 15,
        topFold: 0,
        bottomOverlap: 15,
        holeDia: 0,
        holeSpacing: 0,
        paperThickness: 0.4,
        splitTwoPieces: false
      }
    case 'folder':
      return {
        type: 'folder',
        w: 220,
        d: 5,
        h: 310,
        glueFlap: 15,
        bleed: 3,
        tuckTongue: 12,
        topFold: 75,
        bottomOverlap: 0,
        holeDia: 0,
        holeSpacing: 0,
        paperThickness: 0.35,
        splitTwoPieces: false
      }
    case 'red_envelope':
      return {
        type: 'red_envelope',
        w: 80,
        d: 0,
        h: 160,
        glueFlap: 12,
        bleed: 3,
        tuckTongue: 25,
        topFold: 0,
        bottomOverlap: 12,
        holeDia: 0,
        holeSpacing: 0,
        paperThickness: 0.2,
        splitTwoPieces: false
      }
    case 'shopping_bag':
    default:
      return {
        type: 'shopping_bag',
        w: 350,
        d: 200,
        h: 250,
        glueFlap: 15,
        bleed: 3,
        tuckTongue: 12,
        topFold: 30,
        bottomOverlap: 10,
        holeDia: 6,
        holeSpacing: 50,
        paperThickness: 0.3,
        splitTwoPieces: false
      }
  }
}

function n(val, fallback = 0, min = 0) {
  const num = Number(val)
  if (!Number.isFinite(num)) return fallback
  return Math.max(min, num)
}

function addLine(arr, x1, y1, x2, y2) {
  arr.push({ type: 'line', x1, y1, x2, y2 })
}

function addRectCut(arr, x, y, w, h) {
  addLine(arr, x, y, x + w, y)
  addLine(arr, x + w, y, x + w, y + h)
  addLine(arr, x + w, y + h, x, y + h)
  addLine(arr, x, y + h, x, y)
}

function addPolyline(arr, pts, closed = false) {
  for (let i = 0; i < pts.length - 1; i++) {
    addLine(arr, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1])
  }
  if (closed && pts.length > 2) {
    addLine(arr, pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1])
  }
}

function addRoundedHandleCut(arr, cx, cy, rw, rh) {
  const w = Math.max(rh, rw)
  const r = rh / 2
  const halfStraight = Math.max(0, w / 2 - r)
  const segments = 12
  const pts = []
  // Right semicircle (top to bottom)
  for (let i = 0; i <= segments; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / segments
    pts.push([cx + halfStraight + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  // Left semicircle (bottom to top)
  for (let i = 0; i <= segments; i++) {
    const a = Math.PI / 2 + (Math.PI * i) / segments
    pts.push([cx - halfStraight + r * Math.cos(a), cy + r * Math.sin(a)])
  }
  addPolyline(arr, pts, true)
}

function buildShoppingBag(p, isDiecutHandle = false) {
  const W = n(p.w, 350, 40)
  const D = n(p.d, 200, 20)
  const H = n(p.h, 250, 50)
  const glue = n(p.glueFlap, 15, 5)
  const topFold = n(p.topFold, 30, 10)
  const overlap = n(p.bottomOverlap, 10, 0)
  const bottomH = D / 2 + overlap
  const holeDia = n(p.holeDia, isDiecutHandle ? 22 : 6, 2)
  const holeSpacing = n(p.holeSpacing, isDiecutHandle ? 80 : 50, 10)
  const split = Boolean(p.splitTwoPieces)

  const cut = []
  const crease = []

  // Bố cục ngang: [Tai dán] + [Mặt chính W] + [Hông D] (+ [Mặt sau W] + [Hông D] nếu 1 mảnh)
  const totalW = split ? (glue + W + D) : (glue + W + D + W + D)
  const totalH = topFold + H + bottomH

  // Khung cắt ngoài chữ nhật chuẩn túi giấy
  addRectCut(cut, 0, 0, totalW, totalH)

  // Các đường cấn ngang: gập miệng túi & đường gấp đáy
  addLine(crease, 0, topFold, totalW, topFold)
  addLine(crease, 0, topFold + H, totalW, topFold + H)

  // Các đường cấn dọc chia panel
  const xPanels = split
    ? [glue, glue + W, glue + W + D / 2]
    : [glue, glue + W, glue + W + D / 2, glue + W + D, glue + W + D + W, glue + W + D + W + D / 2]

  xPanels.forEach(x => {
    addLine(crease, x, 0, x, totalH)
  })

  // Đường cấn tam giác gập đáy ở các mặt hông (D)
  const gussetStarts = split ? [glue + W] : [glue + W, glue + W + D + W]
  gussetStarts.forEach(gx => {
    const midX = gx + D / 2
    const yBottomLine = topFold + H
    const triDepth = Math.min(bottomH, D / 2)
    // Hai đường chéo V tạo nếp gấp hông đáy túi
    addLine(crease, gx, yBottomLine, midX, yBottomLine + triDepth)
    addLine(crease, gx + D, yBottomLine, midX, yBottomLine + triDepth)
  })

  // Lỗ xỏ dây hoặc lỗ quai hột xoài trên các mặt chính
  const faceStarts = split ? [glue] : [glue, glue + W + D]
  faceStarts.forEach(fx => {
    const cx = fx + W / 2
    if (isDiecutHandle) {
      const hy = topFold + Math.min(35, H * 0.14)
      addRoundedHandleCut(cut, cx, hy, Math.min(holeSpacing, W - 30), Math.min(holeDia, 32))
    } else {
      const r = holeDia / 2
      const halfSpan = Math.min(holeSpacing / 2, W / 2 - 15)
      const yInner = topFold + Math.min(18, topFold * 0.65)
      const yFoldMirror = Math.max(r + 2, topFold - Math.min(18, topFold * 0.65))
      // 2 lỗ chính trên thân túi + 2 lỗ đối xứng trên phần gập miệng túi (để gập xuống khớp lỗ)
      cut.push({ type: 'circle', cx: cx - halfSpan, cy: yInner, r })
      cut.push({ type: 'circle', cx: cx + halfSpan, cy: yInner, r })
      cut.push({ type: 'circle', cx: cx - halfSpan, cy: yFoldMirror, r })
      cut.push({ type: 'circle', cx: cx + halfSpan, cy: yFoldMirror, r })
    }
  })

  const fullSingleW = glue + W + D + W + D
  return {
    flatW: Number(totalW.toFixed(1)),
    flatH: Number(totalH.toFixed(1)),
    pieceCount: split ? 2 : 1,
    suggestSplit: !split && fullSingleW > 1020,
    cut,
    crease,
    summaryNote: split
      ? `Túi ghép 2 mảnh (mỗi mảnh ${Math.round(totalW)}×${Math.round(totalH)} mm — cần ×2 số tờ in)`
      : `Túi nguyên 1 mảnh (${Math.round(totalW)}×${Math.round(totalH)} mm)${fullSingleW > 1020 ? ' • Vượt khổ máy Offset 79×109, nên bật tách 2 mảnh' : ''}`
  }
}

function buildTuckEndBox(p, isLockBottom = false) {
  const W = n(p.w, 80, 15)
  const D = n(p.d, 60, 15)
  const H = n(p.h, 140, 20)
  const glue = n(p.glueFlap, 15, 6)
  const tongue = n(p.tuckTongue, 15, 8)
  const dustH = Math.min(D * 0.72, W * 0.45)
  const topFlapH = D + tongue
  const bottomFlapH = isLockBottom ? Math.round(D * 0.72 + n(p.bottomOverlap, 10, 0)) : (D + tongue)

  const cut = []
  const crease = []

  const x0 = 0
  const x1 = glue
  const x2 = x1 + W
  const x3 = x2 + D
  const x4 = x3 + W
  const x5 = x4 + D

  const yTop = 0
  const yBodyTop = topFlapH
  const yBodyBot = yBodyTop + H
  const yBot = yBodyBot + bottomFlapH

  // 1. Tai dán bên trái (vát nhẹ 4mm hai đầu)
  const bevel = Math.min(6, glue * 0.4)
  addPolyline(cut, [
    [x1, yBodyTop],
    [x0, yBodyTop + bevel],
    [x0, yBodyBot - bevel],
    [x1, yBodyBot]
  ])
  addLine(crease, x1, yBodyTop, x1, yBodyBot)

  // 2. Các đường cấn dọc thân hộp
  addLine(crease, x2, yBodyTop, x2, yBodyBot)
  addLine(crease, x3, yBodyTop, x3, yBodyBot)
  addLine(crease, x4, yBodyTop, x4, yBodyBot)
  addLine(cut, x5, yBodyTop, x5, yBodyBot)

  // 3. Nắp gài phía TRÊN gắn vào Mặt chính [x1..x2]
  addLine(crease, x1, yBodyTop, x2, yBodyTop)
  addLine(crease, x1, yBodyTop - D, x2, yBodyTop - D)
  addPolyline(cut, [
    [x1, yBodyTop],
    [x1, yBodyTop - D],
    [x1 + 3, yTop],
    [x2 - 3, yTop],
    [x2, yBodyTop - D],
    [x2, yBodyTop]
  ])

  // 4. Hai tai chống bụi (dust flaps) phía trên ở [x2..x3] và [x4..x5]
  ;[x2, x4].forEach(dx => {
    addLine(crease, dx, yBodyTop, dx + D, yBodyTop)
    addPolyline(cut, [
      [dx, yBodyTop],
      [dx + 3, yBodyTop - dustH],
      [dx + D - 3, yBodyTop - dustH],
      [dx + D, yBodyTop]
    ])
  })
  // Mép trên mặt sau [x3..x4]
  addLine(cut, x3, yBodyTop, x4, yBodyTop)

  // 5. ĐÁY HỘP
  if (!isLockBottom) {
    // Nắp gài đáy gắn vào Mặt sau [x3..x4] (Reverse tuck-end chuẩn)
    addLine(cut, x1, yBodyBot, x2, yBodyBot)
    addLine(crease, x3, yBodyBot, x4, yBodyBot)
    addLine(crease, x3, yBodyBot + D, x4, yBodyBot + D)
    addPolyline(cut, [
      [x3, yBodyBot],
      [x3, yBodyBot + D],
      [x3 + 3, yBot],
      [x4 - 3, yBot],
      [x4, yBodyBot + D],
      [x4, yBodyBot]
    ])
    ;[x2, x4].forEach(dx => {
      addLine(crease, dx, yBodyBot, dx + D, yBodyBot)
      addPolyline(cut, [
        [dx, yBodyBot],
        [dx + 3, yBodyBot + dustH],
        [dx + D - 3, yBodyBot + dustH],
        [dx + D, yBodyBot]
      ])
    })
  } else {
    // Đáy khóa tự động 4 cánh
    const lockH = bottomFlapH
    const panels = [
      { x: x1, w: W, notch: true },
      { x: x2, w: D, notch: false },
      { x: x3, w: W, notch: true },
      { x: x4, w: D, notch: false }
    ]
    panels.forEach(pn => {
      addLine(crease, pn.x, yBodyBot, pn.x + pn.w, yBodyBot)
      const hFlap = pn.notch ? lockH : Math.round(lockH * 0.8)
      addPolyline(cut, [
        [pn.x, yBodyBot],
        [pn.x + 4, yBodyBot + hFlap],
        [pn.x + pn.w - 4, yBodyBot + hFlap],
        [pn.x + pn.w, yBodyBot]
      ])
      if (pn.notch) {
        addLine(crease, pn.x, yBodyBot, pn.x + pn.w * 0.45, yBodyBot + hFlap)
      }
    })
  }

  return {
    flatW: Number(x5.toFixed(1)),
    flatH: Number(yBot.toFixed(1)),
    pieceCount: 1,
    suggestSplit: false,
    cut,
    crease,
    summaryNote: `${isLockBottom ? 'Hộp đáy khóa' : 'Hộp nắp gài'} (${Math.round(x5)}×${Math.round(yBot)} mm)`
  }
}

function buildFolder(p) {
  const W = n(p.w, 220, 120)
  const spine = n(p.d, 5, 0)
  const H = n(p.h, 310, 150)
  const pocketH = n(p.topFold, 75, 35)
  const glue = n(p.glueFlap, 15, 8)

  const cut = []
  const crease = []

  const totalW = W + spine + W + glue
  const totalH = H + pocketH

  // Bìa trái (mặt trước) + gáy + bìa phải (mặt sau)
  addPolyline(cut, [
    [0, 0],
    [W + spine + W, 0],
    [W + spine + W, H],
    [totalW, H + 8],
    [totalW, totalH - 6],
    [W + spine + W, totalH],
    [W + spine + 12, totalH],
    [W + spine, H],
    [0, H],
    [0, 0]
  ])

  // Cấn gáy
  addLine(crease, W, 0, W, H)
  if (spine > 0) {
    addLine(crease, W + spine, 0, W + spine, H)
  }
  // Cấn tay gấp dưới & tai dán
  addLine(crease, W + spine, H, W + spine + W, H)
  addLine(crease, W + spine + W, H, W + spine + W, totalH)

  // Khe gài Namecard 90mm trên tay gấp
  const cardCx = W + spine + W / 2
  const cardCy = H + pocketH * 0.52
  addLine(cut, cardCx - 45, cardCy - 5, cardCx + 45, cardCy - 5)
  addLine(cut, cardCx - 45, cardCy - 5, cardCx - 45, cardCy + 5)
  addLine(cut, cardCx + 45, cardCy - 5, cardCx + 45, cardCy + 5)

  return {
    flatW: Number(totalW.toFixed(1)),
    flatH: Number(totalH.toFixed(1)),
    pieceCount: 1,
    suggestSplit: false,
    cut,
    crease,
    summaryNote: `Folder kẹp file (${Math.round(totalW)}×${Math.round(totalH)} mm, tay gấp ${pocketH} mm)`
  }
}

function buildRedEnvelope(p) {
  const W = n(p.w, 80, 50)
  const H = n(p.h, 160, 80)
  const glue = n(p.glueFlap, 12, 6)
  const flapTop = n(p.tuckTongue, 25, 12)
  const flapBot = n(p.bottomOverlap, 12, 6)

  const cut = []
  const crease = []

  const totalW = glue + W + W
  const totalH = flapTop + H + flapBot

  // Tai dán trái
  addPolyline(cut, [
    [glue, flapTop],
    [0, flapTop + 5],
    [0, flapTop + H - 5],
    [glue, flapTop + H]
  ])
  addLine(crease, glue, flapTop, glue, flapTop + H)

  // Nắp gài trên (vát bo)
  addPolyline(cut, [
    [glue, flapTop],
    [glue + 6, 0],
    [glue + W - 6, 0],
    [glue + W, flapTop]
  ])
  addLine(crease, glue, flapTop, glue + W, flapTop)

  // Nắp dán đáy
  addPolyline(cut, [
    [glue, flapTop + H],
    [glue + 5, totalH],
    [glue + W - 5, totalH],
    [glue + W, flapTop + H]
  ])
  addLine(crease, glue, flapTop + H, glue + W, flapTop + H)

  // Mặt sau
  addLine(crease, glue + W, flapTop, glue + W, flapTop + H)
  addPolyline(cut, [
    [glue + W, flapTop],
    [totalW, flapTop],
    [totalW, flapTop + H],
    [glue + W, flapTop + H]
  ])

  return {
    flatW: Number(totalW.toFixed(1)),
    flatH: Number(totalH.toFixed(1)),
    pieceCount: 1,
    suggestSplit: false,
    cut,
    crease,
    summaryNote: `Bao lì xì (${Math.round(totalW)}×${Math.round(totalH)} mm)`
  }
}

/**
 * Tạo đối tượng khuôn bế hoàn chỉnh theo thông số (mm)
 */
export function generateDieline(params = {}) {
  const type = params.type || 'shopping_bag'
  const bleed = n(params.bleed, 3, 0)

  let core
  switch (type) {
    case 'diecut_bag':
      core = buildShoppingBag(params, true)
      break
    case 'tuck_end_box':
      core = buildTuckEndBox(params, false)
      break
    case 'lock_bottom_box':
      core = buildTuckEndBox(params, true)
      break
    case 'folder':
      core = buildFolder(params)
      break
    case 'red_envelope':
      core = buildRedEnvelope(params)
      break
    case 'shopping_bag':
    default:
      core = buildShoppingBag(params, false)
      break
  }

  return {
    ...core,
    type,
    typeLabel: DIELINE_TYPES.find(t => t.id === type)?.label || type,
    bleed,
    bleedW: Number((core.flatW + bleed * 2).toFixed(1)),
    bleedH: Number((core.flatH + bleed * 2).toFixed(1)),
    paperThickness: n(params.paperThickness, 0.3, 0)
  }
}

/**
 * Xuất chuỗi SVG chuẩn 1:1 (mm) — mở thẳng trong Illustrator / CorelDRAW đúng kích thước thật
 */
export function exportDielineSvg(dieline) {
  const b = dieline.bleed || 0
  const pad = Math.max(b + 5, 8)
  const vw = dieline.flatW + pad * 2
  const vh = dieline.flatH + pad * 2

  const renderShape = (el, attrs) => {
    if (el.type === 'line') {
      return `    <line x1="${el.x1.toFixed(2)}" y1="${el.y1.toFixed(2)}" x2="${el.x2.toFixed(2)}" y2="${el.y2.toFixed(2)}" ${attrs} />`
    }
    if (el.type === 'circle') {
      return `    <circle cx="${el.cx.toFixed(2)}" cy="${el.cy.toFixed(2)}" r="${el.r.toFixed(2)}" ${attrs} />`
    }
    return ''
  }

  const cutSvg = dieline.cut.map(el => renderShape(el, 'stroke="#dc2626" stroke-width="0.35" fill="none"')).join('\n')
  const creaseSvg = dieline.crease.map(el => renderShape(el, 'stroke="#0284c7" stroke-width="0.35" stroke-dasharray="3 2" fill="none"')).join('\n')
  const bleedSvg = b > 0
    ? `    <rect x="${(-b).toFixed(2)}" y="${(-b).toFixed(2)}" width="${dieline.bleedW.toFixed(2)}" height="${dieline.bleedH.toFixed(2)}" stroke="#f43f5e" stroke-opacity="0.45" stroke-width="0.25" fill="none" />`
    : ''

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${vw.toFixed(2)}mm" height="${vh.toFixed(2)}mm" viewBox="${(-pad).toFixed(2)} ${(-pad).toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}">
  <!-- Dieline 1:1 mm | ${dieline.typeLabel} | Flat: ${dieline.flatW}x${dieline.flatH}mm | Bleed: ${b}mm -->
  <g id="BLEED">
${bleedSvg}
  </g>
  <g id="CREASE">
${creaseSvg}
  </g>
  <g id="CUT">
${cutSvg}
  </g>
</svg>
`
}

/**
 * Xuất file AutoCAD DXF R12 chuẩn mm (3 layer CUT / CREASE / BLEED cho máy cắt khuôn laser)
 */
export function exportDielineDxf(dieline) {
  const lines = []
  const push = (...vals) => vals.forEach(v => lines.push(String(v)))

  // DXF axis Y goes UP, SVG goes DOWN => flip Y using flatH
  const fy = y => (dieline.flatH - y).toFixed(3)
  const fx = x => x.toFixed(3)

  push('0', 'SECTION', '2', 'HEADER')
  push('9', '$INSUNITS', '70', '4') // 4 = Millimeters
  push('0', 'ENDSEC')

  push('0', 'SECTION', '2', 'TABLES')
  push('0', 'TABLE', '2', 'LAYER', '70', '3')
  // Layer CUT (Red = 1)
  push('0', 'LAYER', '2', 'CUT', '70', '0', '62', '1', '6', 'CONTINUOUS')
  // Layer CREASE (Cyan = 4)
  push('0', 'LAYER', '2', 'CREASE', '70', '0', '62', '4', '6', 'DASHED')
  // Layer BLEED (Magenta = 6)
  push('0', 'LAYER', '2', 'BLEED', '70', '0', '62', '6', '6', 'CONTINUOUS')
  push('0', 'ENDTAB', '0', 'ENDSEC')

  push('0', 'SECTION', '2', 'ENTITIES')

  const emitLine = (layer, x1, y1, x2, y2) => {
    push('0', 'LINE', '8', layer, '10', fx(x1), '20', fy(y1), '30', '0.0', '11', fx(x2), '21', fy(y2), '31', '0.0')
  }

  const emitCircle = (layer, cx, cy, r) => {
    push('0', 'CIRCLE', '8', layer, '10', fx(cx), '20', fy(cy), '30', '0.0', '40', r.toFixed(3))
  }

  dieline.cut.forEach(el => {
    if (el.type === 'line') emitLine('CUT', el.x1, el.y1, el.x2, el.y2)
    else if (el.type === 'circle') emitCircle('CUT', el.cx, el.cy, el.r)
  })

  dieline.crease.forEach(el => {
    if (el.type === 'line') emitLine('CREASE', el.x1, el.y1, el.x2, el.y2)
  })

  if (dieline.bleed > 0) {
    const b = dieline.bleed
    const x1 = -b
    const y1 = -b
    const x2 = dieline.flatW + b
    const y2 = dieline.flatH + b
    emitLine('BLEED', x1, y1, x2, y1)
    emitLine('BLEED', x2, y1, x2, y2)
    emitLine('BLEED', x2, y2, x1, y2)
    emitLine('BLEED', x1, y2, x1, y1)
  }

  push('0', 'ENDSEC', '0', 'EOF')
  return lines.join('\r\n') + '\r\n'
}
