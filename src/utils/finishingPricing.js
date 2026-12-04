/**
 * BẢNG GIÁ GIA CÔNG THÀNH PHẨM CHUẨN XƯỞNG (22 HẠNG MỤC)
 * Dùng chung cho cả Tính Giá In Nhanh và Tính Giá In Offset.
 * Công thức chung: max(Khối lượng × Đơn giá, Giá 1 lô) + Tiền khuôn (nếu có)
 */

export const FINISHING_STORAGE_KEY = 'nhatnguyen_finishing_catalog_v1'

export const SIZE_MULTIPLIERS = [
  { id: 'a5', label: 'Khổ A5 (×0.5)', factor: 0.5 },
  { id: 'a4_portrait', label: 'Khổ A4 đứng (×1.0)', factor: 1.0 },
  { id: 'a4_landscape', label: 'Khổ A4 ngang (×1.5)', factor: 1.5 },
  { id: 'a3', label: 'Khổ A3 (×2.0)', factor: 2.0 }
]

export const SPIRAL_SIZE_MULTIPLIERS = [
  { id: 'a5', label: 'Khổ A5 (×1.0)', factor: 1.0 },
  { id: 'a4', label: 'Khổ A4 (×2.0)', factor: 2.0 },
  { id: 'a3', label: 'Khổ A3 (×4.0)', factor: 4.0 }
]

export const DEFAULT_FINISHING_CATALOG = [
  // 1. Cán màng & Bồi (m2)
  {
    id: 'can_mang_nhiet',
    group: 'Cán màng & Bồi',
    name: 'Cán màng nhiệt',
    calcType: 'm2',
    batchMin: 250000,
    unitPrice: 2500,
    unitLabel: 'đ/m²',
    note: 'Tính theo diện tích m² tờ in × số mặt cán'
  },
  {
    id: 'can_mang_keo',
    group: 'Cán màng & Bồi',
    name: 'Cán màng keo (OPAT)',
    calcType: 'm2',
    batchMin: 400000,
    unitPrice: 5500,
    unitLabel: 'đ/m²',
    note: 'Màng OPAT cao cấp'
  },
  {
    id: 'boi_keo_sua',
    group: 'Cán màng & Bồi',
    name: 'Bồi keo sữa',
    calcType: 'm2',
    batchMin: 150000,
    unitPrice: 2500,
    unitLabel: 'đ/m²',
    note: 'Bồi nhiều lớp giấy theo m²'
  },
  {
    id: 'boi_mo_phang',
    group: 'Cán màng & Bồi',
    name: 'Bồi mở phẳng',
    calcType: 'm2',
    batchMin: 200000,
    unitPrice: 3500,
    unitLabel: 'đ/m²',
    note: 'Tối thiểu 200.000đ/lô'
  },

  // 2. Bế, Cấn & Ép kim
  {
    id: 'be_can',
    group: 'Bế, Cấn & Ép kim',
    name: 'Bế, cấn',
    calcType: 'pass',
    batchMin: 150000,
    unitPrice: 150,
    unitLabel: 'đ/nhịp',
    note: 'Bao thư / phong bì / tag (120–150đ/nhịp)'
  },
  {
    id: 'be_noi',
    group: 'Bế, Cấn & Ép kim',
    name: 'Bế nổi (dập nổi)',
    calcType: 'pass_mold_cm2',
    batchMin: 250000,
    unitPrice: 200,
    moldRateCm2: 2500,
    unitLabel: 'đ/nhịp',
    note: 'Cộng thêm chi phí khuôn dập nổi (2.500đ/cm²)'
  },
  {
    id: 'ep_kim_thuong',
    group: 'Bế, Cấn & Ép kim',
    name: 'Ép kim (Nhũ vàng / bạc bóng)',
    calcType: 'foil_cm2',
    batchMin: 400000,
    unitPrice: 4,
    moldRateCm2: 1250,
    unitLabel: 'đ/cm²',
    note: 'Nhũ vàng/bạc bóng (3–4đ/cm²) + khuôn 1.250đ/cm²'
  },
  {
    id: 'ep_kim_dac_biet',
    group: 'Bế, Cấn & Ép kim',
    name: 'Ép kim (Nhũ đặc biệt mờ / trắng)',
    calcType: 'foil_cm2',
    batchMin: 600000,
    unitPrice: 6,
    moldRateCm2: 1250,
    unitLabel: 'đ/cm²',
    note: 'Nhũ mờ/trắng (5–7đ/cm²) + khuôn 1.250đ/cm²'
  },

  // 3. Gấp vạch (tờ)
  {
    id: 'gap_1_vach',
    group: 'Gấp vạch',
    name: 'Gấp 1 vạch',
    calcType: 'sheet',
    batchMin: 100000,
    unitPrice: 100,
    unitLabel: 'đ/tờ',
    note: 'Gấp đôi tờ rơi / thiệp'
  },
  {
    id: 'gap_2_vach',
    group: 'Gấp vạch',
    name: 'Gấp 2 vạch',
    calcType: 'sheet',
    batchMin: 120000,
    unitPrice: 150,
    unitLabel: 'đ/tờ',
    note: 'Gấp 3 (brochure)'
  },
  {
    id: 'gap_3_vach',
    group: 'Gấp vạch',
    name: 'Gấp 3 vạch',
    calcType: 'sheet',
    batchMin: 150000,
    unitPrice: 200,
    unitLabel: 'đ/tờ',
    note: 'Gấp 4 / gấp zic-zac'
  },

  // 4. Dán, Khoan lỗ, Túi giấy & Nẹp góc
  {
    id: 'khoan_lo',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Khoan lỗ',
    calcType: 'item',
    batchMin: 100000,
    unitPrice: 30,
    unitLabel: 'đ/cái',
    note: 'Khoan lỗ treo tag / thẻ bài'
  },
  {
    id: 'dan_folder_hop',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Dán folder / hộp',
    calcType: 'item',
    batchMin: 150000,
    unitPrice: 150,
    unitLabel: 'đ/cái',
    note: 'Dán tay gấp folder hoặc dán hông hộp'
  },
  {
    id: 'dan_pb_22x12',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Dán PB 22×12cm',
    calcType: 'envelope',
    batchMin: 150000,
    unitPrice: 150,
    glueFlapPrice: 200,
    windowPrice: 400,
    unitLabel: 'đ/cái',
    note: 'Keo nắp +200đ/cái | Cửa sổ kiếng +400đ/cái'
  },
  {
    id: 'dan_pb_23x16',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Dán PB 23×16cm',
    calcType: 'envelope',
    batchMin: 150000,
    unitPrice: 200,
    glueFlapPrice: 200,
    windowPrice: 400,
    unitLabel: 'đ/cái',
    note: 'Keo nắp +200đ/cái | Cửa sổ kiếng +400đ/cái'
  },
  {
    id: 'dan_pb_25x35',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Dán PB 25×35cm',
    calcType: 'envelope',
    batchMin: 200000,
    unitPrice: 300,
    glueFlapPrice: 300,
    windowPrice: 400,
    unitLabel: 'đ/cái',
    note: 'Keo nắp +300đ/cái | Cửa sổ kiếng +400đ/cái'
  },
  {
    id: 'tui_giay_1_manh',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Thành phẩm túi giấy (1 mảnh)',
    calcType: 'item',
    batchMin: 200000,
    unitPrice: 2000,
    unitLabel: 'đ/cái',
    note: 'Dán + đóng khoen túi 1 mảnh'
  },
  {
    id: 'tui_giay_2_manh',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Thành phẩm túi giấy (nối 2 mảnh)',
    calcType: 'item',
    batchMin: 300000,
    unitPrice: 3000,
    unitLabel: 'đ/cái',
    note: 'Dán + đóng khoen túi nối 2 mảnh'
  },
  {
    id: 'tui_giay_4_manh',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Thành phẩm túi giấy (nối 4 mảnh)',
    calcType: 'item',
    batchMin: 400000,
    unitPrice: 4000,
    unitLabel: 'đ/cái',
    note: 'Dán + đóng khoen túi nối 4 mảnh'
  },
  {
    id: 'nep_goc_kim_loai',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Nẹp góc (Kim loại)',
    calcType: 'corner',
    batchMin: 0,
    unitPrice: 2000,
    unitLabel: 'đ/cái',
    note: 'Bọc góc menu, sách bìa cứng'
  },
  {
    id: 'nep_goc_ruy_bang',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Nẹp góc (Ruy băng)',
    calcType: 'corner',
    batchMin: 0,
    unitPrice: 600,
    unitLabel: 'đ/cái',
    note: 'Nẹp ruy băng trang trí'
  },
  {
    id: 'nep_goc_giay',
    group: 'Dán, Túi giấy & Nẹp góc',
    name: 'Nẹp góc (Giấy)',
    calcType: 'corner',
    batchMin: 0,
    unitPrice: 500,
    unitLabel: 'đ/cái',
    note: 'Nẹp góc giấy'
  },

  // 5. Đóng cuốn (theo trang × hệ số khổ)
  {
    id: 'dong_ghim_catalogue',
    group: 'Đóng cuốn',
    name: 'Đóng ghim catalogue',
    calcType: 'book_page',
    batchMin: 150000,
    unitPrice: 90,
    unitLabel: 'đ/trang',
    note: '80–90đ/trang (A4 đứng) | A5 ×0.5 | A4 ngang ×1.5 | A3 ×2'
  },
  {
    id: 'keo_gay',
    group: 'Đóng cuốn',
    name: 'Keo gáy',
    calcType: 'book_page',
    batchMin: 180000,
    unitPrice: 150,
    unitLabel: 'đ/trang',
    note: '120–150đ/trang (A4 đứng) | A5 ×0.5 | A4 ngang ×1.5 | A3 ×2'
  },
  {
    id: 'may_chi_keo_gay',
    group: 'Đóng cuốn',
    name: 'May chỉ, keo gáy',
    calcType: 'book_page',
    batchMin: 220000,
    unitPrice: 180,
    unitLabel: 'đ/trang',
    note: '150–200đ/trang (A4 đứng) | A5 ×0.5 | A4 ngang ×1.5 | A3 ×2'
  },

  // 6. Thành phẩm theo bậc số lượng (Tiered)
  {
    id: 'ep_plastic_a4',
    group: 'Theo bậc số lượng',
    name: 'Ép plastic khổ A4',
    calcType: 'tiered_size',
    batchMin: 100000,
    unitPrice: 5000,
    unitLabel: 'đ/tờ',
    tiers: [
      { from: 1, to: 10, price: 10000 },
      { from: 11, to: 30, price: 8000 },
      { from: 31, to: 50, price: 7000 },
      { from: 51, to: 100, price: 5000 },
      { from: 101, to: 200, price: 4500 },
      { from: 201, to: 300, price: 4000 },
      { from: 301, to: null, price: 3600 }
    ],
    note: 'A5 = ×0.5 | A4 = ×1 | A3 = ×2'
  },
  {
    id: 'boi_bia_menu_a4',
    group: 'Theo bậc số lượng',
    name: 'Bồi bìa menu / đế chữ A (khổ A4)',
    calcType: 'tiered_item',
    batchMin: 200000,
    unitPrice: 25000,
    unitLabel: 'đ/cái',
    tiers: [
      { from: 1, to: 50, price: 30000 },
      { from: 51, to: 100, price: 25000 },
      { from: 101, to: 300, price: 22000 },
      { from: 301, to: null, price: 20000 }
    ],
    note: 'Đã gồm tiền carton + công bồi (tiền in + decal tính riêng)'
  },
  {
    id: 'duc_lo_lo_xo_a5',
    group: 'Theo bậc số lượng',
    name: 'Đục lỗ, gắn lò xo (khổ A5)',
    calcType: 'tiered_spiral',
    batchMin: 150000,
    unitPrice: 8000,
    unitLabel: 'đ/cuốn',
    tiers: [
      { from: 1, to: 50, price: 10000 },
      { from: 51, to: 100, price: 8000 },
      { from: 101, to: 300, price: 6000 },
      { from: 301, to: null, price: 5000 }
    ],
    note: 'Áp dụng < 200 trang | A4 = 2×A5 | A3 = 2×A4'
  },
  {
    id: 'dan_nhu_cao',
    group: 'Theo bậc số lượng',
    name: 'Dán nhũ cào',
    calcType: 'tiered_positions',
    batchMin: 100000,
    unitPrice: 400,
    unitLabel: 'đ/cái',
    tiers: [
      { from: 1, to: 200, price: 500 },
      { from: 201, to: 300, price: 450 },
      { from: 301, to: 500, price: 400 },
      { from: 501, to: 1000, price: 350 },
      { from: 1001, to: 5000, price: 300 },
      { from: 5001, to: null, price: 250 }
    ],
    note: '1 cái ~ 1 vị trí dán | 2 vị trí dán: giá × 2'
  },
  {
    id: 'dan_cuon_so_note',
    group: 'Theo bậc số lượng',
    name: 'Dán cuốn sổ note',
    calcType: 'tiered_item',
    batchMin: 150000,
    unitPrice: 1200,
    unitLabel: 'đ/cuốn',
    tiers: [
      { from: 1, to: 500, price: 1500 },
      { from: 501, to: 1000, price: 1200 },
      { from: 1001, to: null, price: 1000 }
    ],
    note: '1 cuốn khoảng 50–100 tờ ruột'
  }
]

export function loadFinishingCatalog() {
  try {
    const raw = localStorage.getItem(FINISHING_STORAGE_KEY)
    if (!raw) return DEFAULT_FINISHING_CATALOG.map(cloneItem)
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FINISHING_CATALOG.map(cloneItem)
}

export function saveFinishingCatalog(items) {
  try {
    localStorage.setItem(FINISHING_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // ignore storage errors
  }
}

export function resetFinishingCatalog() {
  try {
    localStorage.removeItem(FINISHING_STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FINISHING_CATALOG.map(cloneItem)
}

function cloneItem(item) {
  return {
    ...item,
    tiers: item.tiers ? item.tiers.map(t => ({ ...t })) : undefined
  }
}

function findTierPrice(qty, tiers, fallbackPrice) {
  if (!Array.isArray(tiers) || tiers.length === 0) return Number(fallbackPrice || 0)
  const n = Math.max(1, Math.floor(Number(qty) || 1))
  for (const t of tiers) {
    const okMin = n >= Number(t.from)
    const okMax = t.to === null || t.to === undefined || n <= Number(t.to)
    if (okMin && okMax) return Number(t.price)
  }
  return Number(tiers[tiers.length - 1].price)
}

function fmt(n) {
  return new Intl.NumberFormat('vi-VN').format(Math.round(Number(n) || 0))
}

/**
 * Tính chi tiết 1 hạng mục gia công đã chọn dựa trên ngữ cảnh đơn hàng (qty, printSheets, sheetAreaM2)
 */
export function calculateFinishingItemCost(catalogItem, selection = {}, context = {}) {
  const qty = Math.max(1, Math.floor(Number(context.qty) || 1))
  const printSheets = Math.max(1, Math.floor(Number(context.printSheets) || 1))
  const sheetAreaM2 = Math.max(0.01, Number(context.sheetAreaM2) || 0.0624) // mặc định ~A4

  const batchMin = Math.max(0, Number(catalogItem.batchMin) || 0)
  const unitPrice = Math.max(0, Number(catalogItem.unitPrice) || 0)

  let cost = 0
  let detail = ''

  switch (catalogItem.calcType) {
    case 'm2': {
      const sides = Number(selection.sides) === 2 ? 2 : 1
      const totalM2 = Number((sheetAreaM2 * printSheets * sides).toFixed(2))
      const raw = Math.round(totalM2 * unitPrice)
      cost = Math.max(raw, batchMin)
      detail = `${totalM2} m² (${sides} mặt) × ${fmt(unitPrice)} đ/m²${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'pass': {
      const raw = Math.round(printSheets * unitPrice)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(printSheets)} nhịp × ${fmt(unitPrice)} đ/nhịp${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'pass_mold_cm2': {
      const areaCm2 = Math.max(1, Number(selection.areaCm2) || 20)
      const moldCost = Math.round(areaCm2 * (Number(catalogItem.moldRateCm2) || 2500))
      const rawLabor = Math.round(printSheets * unitPrice)
      const labor = Math.max(rawLabor, batchMin)
      cost = moldCost + labor
      detail = `Khuôn ${areaCm2}cm² (${fmt(moldCost)}đ) + Công ${fmt(printSheets)} nhịp (${fmt(labor)}đ${batchMin > rawLabor ? ', tối thiểu lô' : ''})`
      break
    }

    case 'foil_cm2': {
      const areaCm2 = Math.max(1, Number(selection.areaCm2) || 20)
      const moldCost = Math.round(areaCm2 * (Number(catalogItem.moldRateCm2) || 1250))
      const rawLabor = Math.round(areaCm2 * qty * unitPrice)
      const labor = Math.max(rawLabor, batchMin)
      cost = moldCost + labor
      detail = `Khuôn ${areaCm2}cm² (${fmt(moldCost)}đ) + Ép ${fmt(qty)} SP × ${areaCm2}cm² × ${fmt(unitPrice)}đ (${fmt(labor)}đ${batchMin > rawLabor ? ', tối thiểu lô' : ''})`
      break
    }

    case 'sheet': {
      const raw = Math.round(printSheets * unitPrice)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(printSheets)} tờ × ${fmt(unitPrice)} đ/tờ${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'item': {
      const raw = Math.round(qty * unitPrice)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(qty)} cái × ${fmt(unitPrice)} đ/cái${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'envelope': {
      const extraGlue = selection.glueFlap ? Number(catalogItem.glueFlapPrice || 0) : 0
      const extraWin = selection.window ? Number(catalogItem.windowPrice || 0) : 0
      const totalUnit = unitPrice + extraGlue + extraWin
      const raw = Math.round(qty * totalUnit)
      cost = Math.max(raw, batchMin)
      const tags = []
      if (selection.glueFlap) tags.push(`+keo nắp ${fmt(extraGlue)}đ`)
      if (selection.window) tags.push(`+cửa sổ ${fmt(extraWin)}đ`)
      detail = `${fmt(qty)} cái × ${fmt(totalUnit)} đ/cái${tags.length ? ` (${tags.join(', ')})` : ''}${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'corner': {
      const cornersPerItem = Math.max(1, Number(selection.cornersPerItem) || 4)
      const totalCorners = qty * cornersPerItem
      const raw = Math.round(totalCorners * unitPrice)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(qty)} SP × ${cornersPerItem} góc × ${fmt(unitPrice)} đ/góc`
      break
    }

    case 'book_page': {
      const pages = Math.max(4, Math.floor(Number(selection.pages) || 16))
      const sizeObj = SIZE_MULTIPLIERS.find(s => s.id === selection.sizeId) || SIZE_MULTIPLIERS[1]
      const raw = Math.round(qty * pages * unitPrice * sizeObj.factor)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(qty)} cuốn × ${pages} trang × ${fmt(unitPrice)}đ × HS ${sizeObj.factor} (${sizeObj.label.split(' ')[1]})${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'tiered_size': {
      const tierPrice = findTierPrice(qty, catalogItem.tiers, unitPrice)
      const sizeObj = SIZE_MULTIPLIERS.find(s => s.id === selection.sizeId) || SIZE_MULTIPLIERS[1]
      const raw = Math.round(qty * tierPrice * sizeObj.factor)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(qty)} tờ × ${fmt(tierPrice)}đ × HS ${sizeObj.factor}${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'tiered_spiral': {
      const tierPrice = findTierPrice(qty, catalogItem.tiers, unitPrice)
      const sizeObj = SPIRAL_SIZE_MULTIPLIERS.find(s => s.id === selection.spiralSizeId) || SPIRAL_SIZE_MULTIPLIERS[0]
      const raw = Math.round(qty * tierPrice * sizeObj.factor)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(qty)} cuốn × ${fmt(tierPrice)}đ × HS ${sizeObj.factor} (${sizeObj.label.split(' ')[1]})${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'tiered_positions': {
      const positions = Math.max(1, Number(selection.positions) || 1)
      const tierPrice = findTierPrice(qty, catalogItem.tiers, unitPrice)
      const raw = Math.round(qty * tierPrice * positions)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(qty)} cái × ${fmt(tierPrice)}đ × ${positions} vị trí${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }

    case 'tiered_item':
    default: {
      const tierPrice = findTierPrice(qty, catalogItem.tiers, unitPrice)
      const raw = Math.round(qty * tierPrice)
      cost = Math.max(raw, batchMin)
      detail = `${fmt(qty)} SP × ${fmt(tierPrice)} đ/SP${batchMin > raw ? ` (Áp giá lô: ${fmt(batchMin)} đ)` : ''}`
      break
    }
  }

  return {
    id: catalogItem.id,
    name: catalogItem.name,
    detail,
    cost
  }
}
