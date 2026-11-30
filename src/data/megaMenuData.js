// Public catalog is the only source of product links. Static configuration is presentation only.
const tabs = [
  ['van-phong', 'Văn Phòng', ['an-pham-van-phong', 'in-the-danh-thiep']],
  ['tiep-thi', 'Tiếp Thị', ['tiep-thi-quang-cao']],
  ['bao-bi', 'Bao Bì', ['hop-giay-tui-giay', 'bao-bi-tui-giay']],
  ['tem-nhan', 'Tem Nhãn', ['tem-nhan-decal']],
  ['su-kien', 'Sự Kiện', ['su-kien-trien-lam']],
  ['qua-tang', 'Quà Tặng', ['lich-bao-li-xi-qua-tang', 'lich-qua-tang', 'lich-so-tay']]
]
const validSlug = s => typeof s === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(s)
const active = x => x && (x.is_active === true || x.is_active === 1 || x.is_active === '1' || x.is_active === undefined)
export function buildMegaMenu(products = [], categories = []) {
  const byId = new Map(categories.filter(c => active(c) && validSlug(c.slug)).map(c => [String(c.id), c]))
  function root(c) {
    const seen = new Set()
    while (c && c.parent_id != null) {
      if (seen.has(String(c.id))) return null
      seen.add(String(c.id))
      c = byId.get(String(c.parent_id))
    }
    return c
  }
  const groups = new Map()
  const seenProducts = new Set()
  for (const p of products) {
    if (!active(p) || !validSlug(p.slug) || !p.name || seenProducts.has(p.slug)) continue
    const c = byId.get(String(p.category_id ?? p.category?.id))
    const parent = root(c)
    if (!parent) continue
    seenProducts.add(p.slug)
    const tab = tabs.find(t => t[2].includes(parent.slug)) || ['category-' + parent.id, parent.name]
    if (!groups.has(tab[0])) groups.set(tab[0], { id: tab[0], title: tab[1], columns: [], order: tabs.indexOf(tab) })
    const group = groups.get(tab[0])
    let col = group.columns.find(x => x.id === c.id)
    if (!col) {
      col = { id: c.id, heading: c.name, items: [], categorySlug: c.slug }
      group.columns.push(col)
    }
    col.items.push({ name: p.name, href: '/san-pham/' + p.slug, hasDetail: true, badge: typeof p.tag === 'string' ? p.tag : '' })
  }
  return [...groups.values()].sort((a,b) => (a.order < 0 ? 999 : a.order) - (b.order < 0 ? 999 : b.order)).map(group => ({
    ...group,
    columns: group.columns.map(col => ({
      ...col,
      items: [...col.items.slice(0, 12), { name: 'Xem tất cả ' + col.heading, href: '/danh-muc/' + col.categorySlug, hasDetail: false }]
    }))
  }))
}
