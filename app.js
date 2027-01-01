const $ = id => document.getElementById(id)
const tabs = [...document.querySelectorAll('nav button')]
const types = tabs.map(b => b.textContent)
const fields = ['q','brand','price','sort'].map($)
const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const yuan = n => '¥' + n.toLocaleString('zh-CN')
const available = t => t.stock > 0 && t.status !== '已售' && (!t.deadline || Date.now() < Date.parse(t.deadline))
const label = t => available(t) ? t.type : t.deadline && Date.now() >= Date.parse(t.deadline) ? '预售结束' : '已售'
const items = toys.filter(t => t.status !== '下架')
const find = id => items.find(t => String(t.i) === String(id))
const photo = t => t.image ? '<img loading="lazy" src="'+esc(t.image)+'" alt="'+esc(t.name)+'">' : ''
function read(key){
  try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')) } catch { return new Set() }
}
const liked = read('sofuseek-collection'), cart = read('sofuseek-cart')
function toggle(set,id){
  if(set.has(id)) set.delete(id)
  else set.add(id)
  try { localStorage.setItem(set===cart?'sofuseek-cart':'sofuseek-collection',JSON.stringify([...set])) } catch {}
  render()
}
let tab = 0
function clearFilters(){
  fields.forEach(el => el === $('q') ? el.value='' : el.selectedIndex=0)
}
function choose(n){
  tab=n
  clearFilters()
  render()
}
tabs.forEach((b,n) => b.onclick=()=>choose(n))
$('fav').onclick=()=>choose(tab===4?0:4)
$('search').onclick=()=>{
  $('q').hidden=!$('q').hidden
  $('search').setAttribute('aria-expanded',!$('q').hidden)
  if($('q').hidden){ $('q').value=''; render() }
  else $('q').focus()
}
for(const brand of new Set(items.map(t=>t.brand).filter(Boolean))) $('brand').add(new Option(brand,brand))
fields.forEach(el=>el.oninput=render)
$('reset').onclick=()=>{clearFilters();render()}
function render(){
  const term=$('q').value.trim().toLowerCase(), price=$('price').selectedIndex
  const filtered=!!(term || price || $('brand').value)
  const list=items.filter(t=>(tab===4 ? liked.has(t.i) : !tab || t.type===types[tab]) &&
    (!$('brand').value || t.brand===$('brand').value) &&
    (!price || price===(t.price<500?1:t.price<1000?2:3)) &&
    [t.name,t.brand,t.color].join(' ').toLowerCase().includes(term))
  const sort=$('sort').selectedIndex
  list.sort((a,b)=>Number(available(b))-Number(available(a)) ||
    (sort ? (a.price-b.price)*(sort===1?1:-1) : b.i-a.i))
  ;[...tabs,$('fav')].forEach((b,n)=>{
    b.classList.toggle('active',tab===n)
    b.setAttribute('aria-pressed',tab===n)
  })
  $('fav').querySelector('sup').textContent=items.filter(t=>liked.has(t.i)).length||''
  $('bag').querySelector('sup').textContent=items.filter(t=>cart.has(t.i)).length||''
  $('en').textContent=['ALL ITEMS','IN STOCK','PRE-OWNED','PRE-ORDER','FAVORITES'][tab]
  $('heading').innerHTML=(types[tab]||'我的收藏')+'<em>'+list.length+' 件</em>'
  $('reset').hidden=!filtered && !sort
  $('empty').hidden=!!list.length
  $('message').textContent=filtered?'没有匹配的商品':tab===4?'还没有收藏':tab?'暂无'+types[tab]:'商品准备中'
  $('hint').textContent=filtered?'换个关键词，或清空筛选试试。':tab===4?'点击商品右上角的爱心，即可收藏。':'上架后会在这里展示。'
  $('grid').innerHTML=list.map(t=>`<article><button data-open="${t.i}">${photo(t)}<i>${label(t)}</i><span>${esc(t.name)}</span><b>${yuan(t.price)}</b></button>
    <button data-like="${t.i}" aria-label="收藏商品" aria-pressed="${liked.has(t.i)}">${liked.has(t.i)?'♥':'♡'}</button></article>`).join('')
}
const panel=$('panel')
function show(html){
  $('body').innerHTML=html
  if(!panel.open) panel.showModal()
  panel.scrollTop=0
}
$('close').onclick=()=>panel.close()
panel.onclose=()=>{if(location.hash.startsWith('#item-')) history.replaceState(null,'',location.pathname+location.search)}
$('about').onclick=()=>show('<h2>关于 SofuSeek</h2><p>一家专注于 Sofubi 软胶玩具的小店，精选全新现货、中古收藏和预售新品。</p>')
function detail(){
  const t=find(location.hash.slice(6))
  if(!t){panel.close();return}
  const specs={'成色':t.condition,'尺寸':t.size,'配件':t.accessories,'瑕疵':t.defects,'预计发货':t.shipping,'预售截止':t.deadline,'定金':t.deposit!=null?yuan(t.deposit):'','尾款':t.deposit!=null?yuan(t.price-t.deposit):''}
  show(`<div class="detail"><div>${photo(t)}${(t.gallery||[]).map(image=>photo({...t,image})).join('')}</div><div>
    <small>${esc(t.brand)} / ${label(t)}</small><h2>${esc(t.name)}</h2><h2>${yuan(t.price)}</h2>
    ${Object.entries(specs).filter(([,v])=>v).map(([k,v])=>'<p>'+k+' · '+esc(v)+'</p>').join('')}
    <p>${esc(t.description)}</p>
    <button class="primary" data-add="${t.i}" ${available(t)?'':'disabled'}>${!available(t)?label(t):cart.has(t.i)?'查看购物车':'加入购物车'}</button>
    <button data-like="${t.i}">${liked.has(t.i)?'♥ 取消收藏':'♡ 加入收藏'}</button></div></div>`)
}
function basket(){
  const rows=items.filter(t=>cart.has(t.i))
  show('<h2>购物车</h2>'+(rows.length?rows.map(t=>`<div class="row"><b>${esc(t.name)}</b>${available(t)?yuan(t.price):label(t)}<button data-remove="${t.i}">移除</button></div>`).join('')+
    '<h2>合计 '+yuan(rows.filter(available).reduce((s,t)=>s+t.price,0))+'</h2><p>每款限一件，暂未开放结算。</p>':'<p>购物车还是空的。</p>')+'<button class="primary" id="back">继续逛逛</button>')
  $('back').onclick=()=>panel.close()
}
$('bag').onclick=basket
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(d.open) location.hash='item-'+d.open
  if(d.like){toggle(liked,find(d.like).i);if(panel.open)detail()}
  if(d.add){
    const t=find(d.add)
    if(!available(t))return detail()
    if(!cart.has(t.i))toggle(cart,t.i)
    basket()
  }
  if(d.remove){toggle(cart,find(d.remove).i);basket()}
})
window.onhashchange=detail
render()
if(location.hash.startsWith('#item-'))detail()
