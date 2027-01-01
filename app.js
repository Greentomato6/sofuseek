const $=id=>document.getElementById(id)
// Add records with a permanent numeric i, name, brand, state, height, price, color, rating and image URL.
const toys=[]
const brands=[...new Set(toys.map(t=>t.brand))]
function art(t){
 return t.image ? `<img class="photo" src="${t.image}" alt="${t.name}">` : `<span>${t.name}</span>`
}
const saved=new Set(JSON.parse(localStorage.getItem('sofuseek-collection')||'[]'))
let only=false
brands.forEach(b=>$('brand').add(new Option(b,b)))
function render(){
 const term=$('q').value.trim().toLowerCase(),p=$('price').selectedIndex,s=$('size').selectedIndex
 const list=toys.filter(t=>(!$("state").value||$("state").value===t.state)&&(!only||saved.has(t.i))&&(!$('brand').value||$('brand').value===t.brand)&&
 (t.name+t.brand+t.color+'色').toLowerCase().includes(term)&&
 (!p||p===(t.price<500?1:t.price<1000?2:3))&&(!s||s===(t.height<15?1:t.height<25?2:3)))
 list.sort([(a,b)=>a.i-b.i,(a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>a.height-b.height,(a,b)=>b.rating-a.rating][$('sort').selectedIndex])
 $('count').textContent=(only?'已收藏':'全部款式')+' · '+list.length
 $('fav').textContent='♡ 我的喜欢 '+saved.size
 $('fav').classList.toggle('on',only)
 $('empty').hidden=!!list.length
 $('empty').textContent=only&&!saved.size?'还没有收藏，点开图片即可收藏。':'没有匹配的款式，请重置筛选。'
 if(!toys.length&&!only)$('empty').innerHTML='<h2>暂无藏品</h2><a href="https://github.com/Greentomato6/sofuseek/issues" target="_blank" rel="noopener">进入交流区</a>'
 $('grid').innerHTML=list.map(t=>`<button class="tile" aria-label="${t.name}，${t.rating}星，${t.price}元" onclick="showToy(${t.i})">${art(t)}<span class="stars">${'★'.repeat(t.rating)}<span>${'★'.repeat(5-t.rating)}</span></span><b>¥${t.price.toLocaleString('en-US')}</b></button>`).join('')
}
function toggleToy(i){
 if(saved.has(i))saved.delete(i);else saved.add(i)
 localStorage.setItem('sofuseek-collection',JSON.stringify([...saved]))
 render()
}
function showToy(i){
 const t=toys[i],d=$('detail')
 d.innerHTML=art(t)+'<h2>'+t.name+' · ¥'+t.price+'</h2><p>'+t.brand+' / '+t.color+'色 / 高 '+t.height+' cm</p><p>'+t.state+'</p><a target="_blank" rel="noopener" href="https://github.com/Greentomato6/sofuseek/issues/new?title='+encodeURIComponent('【藏品交流】'+t.brand+' · '+t.name)+'">讨论这款藏品（GitHub 公开留言）</a><footer><button onclick="toggleToy('+i+');this.closest(\'dialog\').close()">'+(saved.has(i)?'取消收藏':'加入收藏')+'</button><button onclick="this.closest(\'dialog\').close()">关闭</button></footer>'
 d.showModal()
}
$('fav').onclick=()=>{only=!only;render()}
const fields=['q','state','brand','price','size','sort'].map($)
fields.forEach(el=>el.oninput=render)
$('reset').onclick=()=>{only=false;fields.forEach(el=>el.tagName==='INPUT'?el.value='':el.selectedIndex=0);render()}
render()
