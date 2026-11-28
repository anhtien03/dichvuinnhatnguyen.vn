import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('GA4 tracking implementation enforces SPA page_view guard, conversion events, and zero PII', () => {
  const appVue = readFileSync('src/App.vue', 'utf8')
  const routerJs = readFileSync('src/router/index.js', 'utf8')
  const quoteVue = readFileSync('src/views/QuoteRequestView.vue', 'utf8')

  // 1. GA4 ID validated before script injection
  assert.match(appVue, /\^\(G\|GT\|AW\|DC\)-/)

  // 2. SPA page_view only fires after initial navigation and skips admin
  assert.match(routerJs, /!to\.path\.startsWith\('\/he-thong-admin'\)/)
  assert.match(routerJs, /from\.matched\.length\s*>\s*0/)
  assert.match(routerJs, /window\.gtag\('event',\s*'page_view'/)

  // 3. click_to_call & click_zalo fire without phone/PII in payload
  assert.match(appVue, /trackContactClick\('click_zalo',\s*'zalo'\)/)
  assert.match(appVue, /trackContactClick\('click_to_call',\s*'tel'\)/)

  // 4. generate_lead fires strictly after await api.submitQuote(formData) without PII
  const submitIdx = quoteVue.indexOf('await api.submitQuote(formData)')
  const leadIdx = quoteVue.indexOf("window.gtag('event', 'generate_lead'")
  assert.ok(submitIdx > 0 && leadIdx > submitIdx, 'generate_lead must fire only after api.submitQuote succeeds')
  const leadBlock = quoteVue.slice(leadIdx, leadIdx + 250)
  assert.doesNotMatch(leadBlock, /customerName|phone|email|address/i)
})

test('Product Offer schema and self-canonical rules match displayed fields without fake ratings', () => {
  const productVue = readFileSync('src/views/ProductDetailView.vue', 'utf8')
  const productsVue = readFileSync('src/views/ProductsView.vue', 'utf8')

  assert.match(productVue, /const canonicalProductUrl = `https:\/\/dichvuinnhatnguyen\.vn\/san-pham\/\$\{prod\.slug\}`/)
  assert.match(productsVue, /const categoryUrl = `https:\/\/dichvuinnhatnguyen\.vn\/danh-muc\/\$\{cat\.slug\}`/)
  assert.match(productVue, /eligibleQuantity:\s*\{/)
  assert.doesNotMatch(productVue, /aggregateRating|reviewRating/i)
})

test('Banner zero-flicker, compact products, and valid category links are enforced', () => {
  const heroVue = readFileSync('src/components/home/HeroBanner.vue', 'utf8')
  const gridVue = readFileSync('src/components/home/CategoryGrid.vue', 'utf8')
  const productsVue = readFileSync('src/views/ProductsView.vue', 'utf8')
  const apiJs = readFileSync('src/services/api.js', 'utf8')

  assert.match(heroVue, /getCachedPublicSync\('\/banners'\)/)
  assert.match(heroVue, /v-if="sub1Banner\?\.image_url \|\| bannersLoaded"/)
  assert.doesNotMatch(heroVue, /bao-bi-tui-giay|lich-so-tay/)
  assert.doesNotMatch(gridVue, /bao-bi-tui-giay|lich-so-tay/)
  assert.match(productsVue, /api\.getProducts\(\{\s*compact:\s*1\s*\}\)/)
  assert.match(productsVue, /getCachedPublicSync\('\/categories'\)/)
  assert.match(apiJs, /getBuildCacheToken/)
  assert.match(apiJs, /nav\.type === 'reload'/)
  assert.ok(readFileSync('src/views/ProductDetailView.vue', 'utf8').includes("'<$1h2'"))
  assert.ok(readFileSync('src/views/PostDetailView.vue', 'utf8').includes("'<$1h2'"))
  const fallbackCats = readFileSync('src/data/categories.js', 'utf8')
  assert.doesNotMatch(fallbackCats, /bao-bi-tui-giay|lich-so-tay|unsplash\.com/i)
})
