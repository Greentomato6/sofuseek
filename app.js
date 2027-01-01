const $=id=>document.getElementById(id)
const brands=['Mogu Works','波波工房','Nori Toys','怪岛社']
const toys=['熔岩仔','薄荷海怪','星球猫','香蕉鬼','暮光兽','深海仔','汽水鬼','蜜桃猫','青苔兽','雪山鬼','金纹虎','珊瑚怪'].map((name,i)=>({
 name,i,state:['自藏','可转让','自藏','已转出','可转让'][i%5],brand:brands[i%4],height:[18,26,12,16,30,14,20,22,11,25,19,28][i],price:[680,1280,380,550,1560,420,720,880,320,1080,620,1360][i],
 color:'橙 绿 紫 黄 紫 蓝 蓝 粉 绿 白 黄 橙'.split(' ')[i],
 rating:[5,4,5,4,4,5,3,4,5,4,5,4][i]
}))
function art({i,name}){
 return `<span class="photo" role="img" aria-label="${name}" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></span>`
}
const saved=new Set(JSON.parse(localStorage.getItem('sofuseek')||'[]'))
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
 $('grid').innerHTML=list.map(t=>`<button class="tile" aria-label="${t.name}，${t.rating}星，${t.price}元" onclick="showToy(${t.i})">${art(t)}<span class="stars">${'★'.repeat(t.rating)}<span>${'★'.repeat(5-t.rating)}</span></span><b>¥${t.price.toLocaleString('en-US')}</b></button>`).join('')
}
function toggleToy(i){
 if(saved.has(i))saved.delete(i);else saved.add(i)
 localStorage.setItem('sofuseek',JSON.stringify([...saved]))
 render()
}
function showToy(i){
 const t=toys[i],d=$('detail')
 d.innerHTML=art(t)+'<h2>'+t.name+' · ¥'+t.price+'</h2><p>'+t.brand+' / '+t.color+'色 / 高 '+t.height+' cm</p><p>'+t.state+' · 示例藏品，暂不出售</p><a target="_blank" rel="noopener" href="https://github.com/Greentomato6/sofuseek/issues/new?title='+encodeURIComponent('【藏品交流】'+t.brand+' · '+t.name)+'">讨论这款藏品（GitHub 公开留言）</a><footer><button onclick="toggleToy('+i+');this.closest(\'dialog\').close()">'+(saved.has(i)?'取消收藏':'加入收藏')+'</button><button onclick="this.closest(\'dialog\').close()">关闭</button></footer>'
 d.showModal()
}
$('fav').onclick=()=>{only=!only;render()}
const fields=['q','state','brand','price','size','sort'].map($)
fields.forEach(el=>el.oninput=render)
$('reset').onclick=()=>{only=false;fields.forEach(el=>el.tagName==='INPUT'?el.value='':el.selectedIndex=0);render()}
render()
