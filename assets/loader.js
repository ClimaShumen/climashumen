/* Public V6 test catalog. No privileged key, no access to private workspace. */
'use strict';
const v6Base=window.CLIMA.url.replace(/\/$/,'')+'/rest/v1/';
async function v6Fetch(path,options={}){
  const res=await fetch(v6Base+path,{...options,headers:{apikey:CLIMA.key,'Content-Type':'application/json',...(options.headers||{})},credentials:'omit',cache:'no-store'});
  if(!res.ok)throw new Error('Supabase: '+res.status);
  return res.status===204?null:res.json();
}
function v6RPC(name,data){return v6Fetch('rpc/'+name,{method:'POST',body:JSON.stringify(data)});}
const v6Seen=new Set();
function v6TrackOnce(id){
  const key='clima-v6-view:'+id;
  try{if(sessionStorage.getItem(key))return false;}catch{}
  if(v6Seen.has(id))return false;
  v6Seen.add(id);try{sessionStorage.setItem(key,'1');}catch{}
  v6RPC('clima_v6_track',{p_product:id}).catch(()=>{v6Seen.delete(id);try{sessionStorage.removeItem(key)}catch{}});return true;
}
function v6Script(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.body.append(s)});}
(async function(){
  try{
    const [rows,metrics]=await Promise.all([v6Fetch('clima_v6_public?select=body,revision&id=eq.catalog'),v6Fetch('clima_v6_metrics?select=id,views').catch(()=>[])]);
    if(!Array.isArray(rows)||rows.length!==1||!Array.isArray(rows[0]?.body?.products))throw Error('Missing published catalog');
    const products=rows[0].body.products;
    if(products.some(p=>!p||typeof p.brand!=='string'||typeof p.model!=='string'||!['string','number'].includes(typeof p.id)||!/^[A-Za-z0-9_-]{1,80}$/.test(String(p.id))))throw Error('Invalid product data');
    const safeImage=u=>typeof u==='string'&&/^https:\/\//i.test(u)?u:'';
    window.V6_PRODUCTS=products.map((p,i)=>({...p,productId:String(p.id),id:i,image:safeImage(p.image),gallery:Array.isArray(p.gallery)?p.gallery.map(safeImage).filter(Boolean):[],specs:Array.isArray(p.specs)?p.specs.filter(r=>Array.isArray(r)&&r.length>=2).map(r=>[String(r[0]),String(r[1])]):[]}));
    window.V6_SETTINGS=rows[0].body.settings||{};
    window.V6_SETTINGS.gallery=Array.isArray(V6_SETTINGS.gallery)?V6_SETTINGS.gallery.filter(g=>g&&safeImage(g.src)).map(g=>({src:safeImage(g.src),title:String(g.title||'')})):[];
    window.V6_METRICS=Object.fromEntries((Array.isArray(metrics)?metrics:[]).filter(r=>r&&r.id).map(r=>[String(r.id),Number(r.views)||0]));
    await v6Script('/assets/site.js');await v6Script('/assets/legal.js');
  }catch(e){console.error('V6 catalog unavailable:',e.message);document.getElementById('app').innerHTML='<section class="detail"><h1>Тестовият каталог временно не е достъпен</h1><p>Провери дали SQL настройката за V6 е изпълнена. Реалният сайт V5.3 не е променен.</p><button onclick="location.reload()">Опитай отново</button><p><a href="tel:+359884849994">0884 84 99 94</a></p></section>';}
})();
