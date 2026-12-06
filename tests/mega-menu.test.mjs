import test from 'node:test'
import assert from 'node:assert/strict'
import { buildMegaMenu } from '../src/data/megaMenuData.js'
const cats = [{id:1,name:'Văn phòng',slug:'an-pham-van-phong',is_active:true},{id:2,parent_id:1,name:'Danh thiếp',slug:'in-the-danh-thiep',is_active:true},{id:3,name:'Tem',slug:'tem-nhan-decal',is_active:true}]
const p = {id:10,name:'Danh thiếp',slug:'danh-thiep',category_id:2,is_active:true}
const links = (ps,cs=cats) => buildMegaMenu(ps,cs).flatMap(g=>g.columns.flatMap(c=>c.items.map(i=>i.href)))
test('new product and category fallback',()=>assert.deepEqual(links([p]),['/san-pham/danh-thiep','/danh-muc/in-the-danh-thiep']))
test('rename and slug update',()=>{const m=buildMegaMenu([{...p,name:'Mới',slug:'moi'}],cats);assert.equal(m[0].columns[0].items[0].name,'Mới');assert.deepEqual(links([{...p,slug:'moi'}]),['/san-pham/moi','/danh-muc/in-the-danh-thiep'])})
test('category move',()=>assert.deepEqual(links([{...p,category_id:3}]),['/san-pham/danh-thiep','/danh-muc/tem-nhan-decal']))
test('hidden, deleted and restored',()=>{assert.deepEqual(links([{...p,is_active:false}]),[]);assert.deepEqual(links([]),[]);assert.equal(links([p]).length,2)})
test('invalid slug, orphan and inactive parent',()=>{assert.deepEqual(links([{...p,slug:'../admin'},{...p,category_id:99}]),[]);assert.deepEqual(links([p],cats.map(c=>c.id===1?{...c,is_active:false}:c)),[])})
test('cyclic hierarchy is rejected',()=>assert.deepEqual(links([p],cats.map(c=>c.id===1?{...c,parent_id:2}:c)),[]))
test('new category, duplicates and bounded group',()=>{const c={id:4,name:'Mới',slug:'moi'};const ps=Array.from({length:15},(_,i)=>({...p,id:i,slug:'tem-'+i,category_id:4}));const m=buildMegaMenu([...ps,ps[0]],[...cats,c]);assert.equal(m[0].title,'Mới');assert.equal(m[0].columns[0].items.length,13);assert.equal(m[0].columns[0].items.at(-1).href,'/danh-muc/moi')})
