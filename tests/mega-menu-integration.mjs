import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
const base='http://127.0.0.1:8000'
assert.equal(process.env.APP_ENV,'testing')
assert.equal(process.env.DB_CONNECTION,'sqlite')
assert.match(process.env.DB_DATABASE,/^\/tmp\/seo-ci-[A-Za-z0-9]+\.sqlite$/)
const mutate=action=>execFileSync('php',['scripts/mega-menu-ci-mutate.php',action],{stdio:'inherit'})
const browser=await chromium.launch()
try {
 const page=await browser.newPage({viewport:{width:1366,height:900}})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base)
 await page.locator('header a[href="/san-pham"]').filter({hasText:'Ấn Phẩm In Ấn'}).hover()
 const link=slug=>page.locator('header a[href="/san-pham/'+slug+'"]:visible')
 await link('fixture-product').waitFor()
 const check=async(slug,old)=>{
   await link(slug).waitFor({timeout:65000})
   if(old)assert.equal(await link(old).count(),0)
 }
 const status=async(path,expected)=>assert.equal((await page.request.get(base+path)).status(),expected,path)
 mutate('create')
 await check('mega-integration-new')
 await status('/api/v1/products/mega-integration-new',200)
 mutate('rename')
 await check('mega-integration-renamed','mega-integration-new')
 await status('/api/v1/products/mega-integration-new',404)
 await status('/api/v1/products/mega-integration-renamed',200)
 assert.equal(await link('mega-integration-renamed').innerText(),'Mega integration renamed')
 mutate('hide')
 await link('mega-integration-renamed').waitFor({state:'hidden',timeout:65000})
 await status('/api/v1/products/mega-integration-renamed',404)
 mutate('restore')
 await check('mega-integration-renamed')
 mutate('delete')
 await link('mega-integration-renamed').waitFor({state:'hidden',timeout:65000})
 await status('/api/v1/products/mega-integration-renamed',404)
 await status('/san-pham/mega-integration-renamed',404)
 assert.deepEqual(errors,[])
 console.log('PASS real SQLite catalog lifecycle in open mega menu')
}finally{await browser.close()}
