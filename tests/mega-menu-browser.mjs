import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const base='http://127.0.0.1:4173'
try {
 for(const width of [1920,1366,768,390,360]){
  const page=await browser.newPage({viewport:{width,height:900}})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  const category={id:1,slug:'an-pham-van-phong',name:'Văn phòng',is_active:true}
  const product={id:1,slug:'mega-test-product',name:'Mega test product',category_id:1,category,is_active:true,base_price:1000}
  let mode='normal', requests=0
  await page.route('**/api/**',route=>{
   const p=new URL(route.request().url()).pathname
   if(p.endsWith('/products')||p.endsWith('/categories')){
    requests++
    if(mode==='error')return route.fulfill({status:500,json:{message:'test'}})
   }
   const data=p.endsWith('/products')?[product]:p.endsWith('/categories')?[category]:p.endsWith('/products/'+product.slug)?product:p.endsWith('/settings')?{}:[]
   return route.fulfill({json:{data}})
  })
  const open=async()=>{
   if(width>=1024){
    await page.locator('header a[href="/san-pham"]').filter({hasText:'Ấn Phẩm In Ấn'}).hover()
   }else{
    await page.getByRole('button',{name:'Menu',exact:true}).click()
    await page.locator('header').getByText('Văn Phòng',{exact:true}).click()
   }
  }
  await page.goto(base)
  await page.waitForTimeout(1000)
  await open()
  const link=page.locator('header a[href="/san-pham/mega-test-product"]:visible')
  await link.waitFor()
  await page.locator('header a[href="/danh-muc/an-pham-van-phong"]:visible').waitFor()
  assert.equal(await page.locator('header a[href="javascript:void(0)"]:visible').count(),0)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1))
  if(width>=1024){
   const panel=page.locator('.mega-menu-reveal')
   await panel.waitFor()
   assert.equal(await panel.evaluate(el=>getComputedStyle(el).animationDuration),'0.15s')
   await page.emulateMedia({reducedMotion:'reduce'})
   assert.equal(await panel.evaluate(el=>getComputedStyle(el).animationName),'none')
  }
  const before=requests
  await page.waitForTimeout(500)
  assert.equal(requests,before,'unexpected catalog request while open')
  await link.click()
  await page.waitForURL('**/san-pham/mega-test-product')
  assert.deepEqual(errors,[])
  console.log('PASS mega menu interaction',width)
  mode='error'
  await page.goto(base)
  await page.waitForTimeout(1500)
  if(width>=1024) await page.locator('header a[href="/san-pham"]').filter({hasText:'Ấn Phẩm In Ấn'}).hover()
  else await page.getByRole('button',{name:'Menu',exact:true}).click()
  assert.equal(await page.locator('header a[href="/san-pham/mega-test-product"]:visible').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS mega menu API failure',width)
  await page.close()
 }
}finally{await browser.close()}
