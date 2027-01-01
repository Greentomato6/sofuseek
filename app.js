const $=id=>document.getElementById(id)
const brands=['Mogu Works','波波工房','Nori Toys','怪岛社']
const toys=['熔岩仔','薄荷海怪','星球猫','香蕉鬼','暮光兽','深海仔','汽水鬼','蜜桃猫','青苔兽','雪山鬼','柠檬猫','珊瑚怪'].map((name,i)=>({
 name,i,state:['自藏','可转让','自藏','已转出','可转让'][i%5],brand:brands[i%4],height:[18,26,12,16,30,14,20,22,11,25,19,28][i],price:[680,1280,380,550,1560,420,720,880,320,1080,620,1360][i],
 color:'橙 绿 紫 黄 紫 蓝 蓝 粉 绿 白 黄 橙'.split(' ')[i],
 fill:'#ff5826 #28b99c #aa86fa #ffcb26 #945be3 #387cf9 #51ccef #ff85aa #94c731 #fff #ffe049 #ff7759'.split(' ')[i],
 bg:'#ffdfb9 #c5ebdf #e2d9fa #fff0b5 #f4d3ea #ccdefb #c3eff4 #ffdadb #e1edbd #d6dcec #fae3bd #ffd5bf'.split(' ')[i]
}))
function art({i,fill,bg,name}){
 const k=[0,1,2,3,1,0,3,2,0,3,2,1][i],eye=k===3?[120]:[91,149]
 return `<svg role="img" aria-label="${name}" viewBox="0 0 240 240" style="background:${bg}">
 <defs><radialGradient id="g${i}" cx=".32" cy=".24" r=".8"><stop stop-color="white" stop-opacity=".45"/><stop offset=".48" stop-opacity="0"/><stop offset="1" stop-opacity=".24"/></radialGradient></defs>
 <ellipse cx="120" cy="212" rx="75" ry="8" opacity=".14"/>
 <g stroke="#231e28" stroke-width="4" fill="${fill}" stroke-linejoin="round" stroke-linecap="round">
 ${[1,-1].map(d=>`<g transform="translate(120 0) scale(${d} 1)">
 <path d="M30 140Q75 128 78 174Q67 190 46 170"/>
 <path d="M5 176Q60 154 55 204Q50 218 9 211Z"/>
 </g>`).join('')}
 <path d="M68 171Q66 110 120 112Q174 110 172 171C178 215 62 215 68 171Z"/>
 <ellipse cx="120" cy="166" rx="31" ry="29" fill="#fff0ba"/>
 <path d="M100 163H140M104 176H136" stroke-width="3"/>
 <g transform="rotate(${i%2?6:-6} 120 100)">
 ${['<path fill="#ffd444" d="M74 67L82 29L106 49L128 17L143 51L174 37L166 77Z"/>','<path d="M68 75L24 57L37 89L21 101L66 124M172 75L216 57L203 89L219 101L174 124Z"/>','<path d="M51 86L54 25L104 58H136L186 25L189 86Z"/>','<path fill="#fff6d9" d="M100 60L125 15L140 64Z"/>'][k]}
 <rect x="48" y="49" width="144" height="102" rx="${k===0?36:51}"/>
 <rect x="48" y="49" width="144" height="102" rx="${k===0?36:51}" fill="url(#g${i})"/>
 ${eye.map(x=>`<circle cx="${x}" cy="93" r="${k===3?30:20}" fill="#fff9de"/><circle cx="${x+3}" cy="94" r="${k===3?17:11}" fill="#211d29"/><circle cx="${x}" cy="89" r="4" fill="white" stroke="none"/>`).join('')}
 ${k===3?'<path d="M109 133Q120 141 131 133" fill="none"/>':'<path d="M91 122Q120 147 149 122Z" fill="white"/><path d="M110 123V131M130 123V131" stroke-width="2"/>'}
 <path d="M69 73Q79 61 97 61" stroke="white" opacity=".65" stroke-width="6"/>
 </g></g></svg>`
}
const saved=new Set(JSON.parse(localStorage.getItem('sofuseek')||'[]'))
let only=false
brands.forEach(b=>$('brand').add(new Option(b,b)))
function render(){
 const term=$('q').value.trim().toLowerCase(),p=$('price').selectedIndex,s=$('size').selectedIndex
 const list=toys.filter(t=>(!$("state").value||$("state").value===t.state)&&(!only||saved.has(t.i))&&(!$('brand').value||$('brand').value===t.brand)&&
 (t.name+t.brand+t.color+'色').toLowerCase().includes(term)&&
 (!p||p===(t.price<500?1:t.price<1000?2:3))&&(!s||s===(t.height<15?1:t.height<25?2:3)))
 list.sort([(a,b)=>a.i-b.i,(a,b)=>a.price-b.price,(a,b)=>b.price-a.price,(a,b)=>a.height-b.height][$('sort').selectedIndex])
 $('count').textContent=(only?'已收藏':'全部款式')+' · '+list.length
 $('fav').textContent='♡ 我的喜欢 '+saved.size
 $('fav').classList.toggle('on',only)
 $('empty').hidden=!!list.length
 $('empty').textContent=only&&!saved.size?'还没有收藏，点击爱心保存喜欢的款式。':'没有匹配的款式，请重置筛选。'
 $('grid').innerHTML=list.map(t=>`<div class="card"><button class="tile" onclick="showToy(${t.i})">${art(t)}</button><button class="heart ${saved.has(t.i)?'saved':''}" aria-label="收藏${t.name}" aria-pressed="${saved.has(t.i)}" onclick="toggleToy(${t.i})">${saved.has(t.i)?'♥':'♡'}</button><footer><b>${t.name}</b><b>¥${t.price}</b></footer><small><em>${t.state}</em>${t.brand} · ${t.height} cm</small></div>`).join('')
}
function toggleToy(i){
 if(saved.has(i))saved.delete(i);else saved.add(i)
 localStorage.setItem('sofuseek',JSON.stringify([...saved]))
 render()
}
function showToy(i){
 const t=toys[i],d=$('detail')
 d.innerHTML=art(t)+'<h2>'+t.name+' · ¥'+t.price+'</h2><p>'+t.brand+' / '+t.color+'色 / 高 '+t.height+' cm</p><p>'+t.state+' · 示例藏品，暂不出售</p><a target="_blank" rel="noopener" href="https://github.com/Greentomato6/sofuseek/issues/new?title='+encodeURIComponent('【藏品交流】'+t.brand+' · '+t.name)+'">讨论这款藏品（GitHub 公开留言）</a><article><button onclick="toggleToy('+i+');this.closest(\'dialog\').close()">'+(saved.has(i)?'取消收藏':'加入收藏')+'</button><button onclick="this.closest(\'dialog\').close()">关闭</button></article>'
 d.showModal()
}
$('fav').onclick=()=>{only=!only;render()}
const fields=['q','state','brand','price','size','sort'].map($)
fields.forEach(el=>el.oninput=render)
$('reset').onclick=()=>{only=false;fields.forEach(el=>el.tagName==='INPUT'?el.value='':el.selectedIndex=0);render()}
render()
