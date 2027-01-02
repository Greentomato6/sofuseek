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
    [t.name,t.brand,t.color,t.description].join(' ').toLowerCase().includes(term))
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
  document.querySelector('.filters').hidden=items.length<2 && !filtered
  $('grid').innerHTML=list.map(t=>`<article>
    <button data-open="${t.i}">${photo(t)}<span>${esc(t.brand)}<br>${esc(t.name)}</span>
    <p>${label(t)} · ${esc(t.unit || "单只")}</p><b>${yuan(t.price)}</b></button>
    <button data-like="${t.i}" aria-label="收藏商品" aria-pressed="${liked.has(t.i)}">${icon('fav')}</button>
    <button data-add="${t.i}" aria-label="加入购物袋" ${available(t)?'':'disabled'}>${icon('bag')}</button></article>`).join('')
}
function icon(id){return $(id).querySelector('svg').outerHTML}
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
  const specs={'成色':t.condition,'尺寸':t.size,'配件':t.accessories,'瑕疵':t.defects,'预售截止':t.deadline,'定金':t.deposit!=null?yuan(t.deposit):'','尾款':t.deposit!=null?yuan(t.price-t.deposit):''}
  show(`<div class="detail"><div><img id="hero" src="${esc(t.image)}" alt="${esc(t.name)}">
    <div class="thumbs">${[t.image,...t.gallery||[]].map((src,i)=>`<button aria-label="商品图 ${i+1}" aria-pressed="${!i}" data-img="${esc(src)}"><img src="${esc(src)}" alt=""></button>`).join('')}</div></div>
    <div><small>${esc(t.brand)} / ${label(t)}</small><h2>${esc(t.name)}</h2>
    <p>${esc(t.description)}</p>
    ${t.detail?`<p class="story">${esc(t.detail)}</p>`:""}
    ${t.edition?`<div class="notes"><strong>${esc(t.edition)}</strong>
    <h3>品牌与作品</h3><p>${esc(t.origin)}</p>
    <h3>收藏看点</h3><p>${esc(t.collect)}</p></div>`:''}
    ${Object.entries(specs).filter(([,v])=>v).map(([k,v])=>'<p>'+k+' · '+esc(v)+'</p>').join('')}
    <p>${esc(t.shipping)}</p>
    <button class="primary" data-buy="${t.i}" ${available(t)?'':'disabled'}>${available(t)?t.type==='预售新品'?'立即预订':'立即购买':label(t)}</button>
    <button class="secondary" data-add="${t.i}" ${available(t)?'':'disabled'}>${cart.has(t.i)?'查看购物袋':'加入购物袋'}</button></div></div>`)
}
const bagItems=()=>items.filter(t=>cart.has(t.i))
const total=rows=>yuan(rows.filter(available).reduce((s,t)=>s+t.price,0))
function summary(rows,editable){
  return rows.map(t=>`<div class="row">${photo(t)}<div>${esc(t.name)}<p>${label(t)} × 1</p></div><b>${yuan(t.price)}</b>${editable?`<button data-remove="${t.i}">移除</button>`:''}</div>`).join('')
}
function basket(){
  const rows=bagItems()
  show('<h2>购物袋</h2>'+(rows.length?summary(rows,true)+
    `<button class="primary" id="pay" ${rows.every(available)?'':'disabled'}>去结算　${total(rows)}</button>`:'<p>购物袋还是空的。</p>')+'<button class="secondary" id="back">继续逛逛</button>')
  $('back').onclick=()=>panel.close()
  if($('pay'))$('pay').onclick=()=>checkout(rows,true)
}
function checkout(rows,fromBag){
  if(!rows.every(available))return
  show(`<button id="return">← 返回</button><h2>确认订单</h2>${summary(rows,false)}
  <p>${esc(rows[0].shipping)}</p><h3>收货地址</h3><p>示例收件人　138 **** 0000<br>北京市朝阳区示例路 1 号</p>
  <h3>支付方式</h3><label><input type="radio" name="method" checked> 微信支付</label>　<label><input type="radio" name="method"> 支付宝</label>
  <button class="primary" id="simulate">模拟支付　${total(rows)}</button>
  <p>仅演示商品金额，不会扣款或生成订单。</p>`)
  $('return').onclick=fromBag?basket:detail
  $('simulate').onclick=()=>{
    show('<h2>支付演示完成</h2><p>未实际扣款或提交订单。</p><button class="primary" id="finish">返回商品列表</button>')
    $('finish').onclick=()=>panel.close()
  }
}
$('bag').onclick=basket
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if(d.open) location.hash='item-'+d.open
  if(d.like)toggle(liked,find(d.like).i)
  if(d.img){
    $('hero').src=d.img
    document.querySelectorAll('.thumbs button').forEach(el=>el.setAttribute('aria-pressed',el===b))
  }
  if(d.buy)checkout([find(d.buy)],false)
  if(d.add){
    const t=find(d.add)
    if(!available(t))return render()
    if(!cart.has(t.i))toggle(cart,t.i)
    basket()
  }
  if(d.remove){toggle(cart,find(d.remove).i);basket()}
})
window.onhashchange=detail
render()
if(location.hash.startsWith('#item-'))detail()
