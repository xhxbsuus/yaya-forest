/* 森林寻宝。存档只有五站编号；照片不经由此模块。 */
;(()=>{
'use strict'
const land=$('#trail')
const spots=[
 ['瞭望树屋',17.4,75.6,10,'拆开盲盒','找到指南针啦！它指向藏着精灵的小方盒。'],
 ['小牙工坊',31.3,36.2,3,'转转漱口杯','牙齿朝向舌头的那一面，叫作内侧。'],
 ['微笑相机',50.8,64.7,22,'拼回合影','美牙牙把大家的合影，变成了一盒小拼图。'],
 ['背包营地',71.7,32.3,21,'开合杯盖','牙刷和牙膏装好了，再带上一杯水吧！'],
 ['树洞书屋',84.7,75.8,25,'贴出小剧场','早晚各一颗，一周能点亮十四颗星。']
]
const site=$('.tr-sites'),pass=$('.tr-pass')
const key='yy.forest.stamps.v1'
const stamps=new Set()
try{for(let n of JSON.parse(localStorage.getItem(key)||'[]'))if(spots[n]&&Number.isInteger(n))stamps.add(n)}catch{}
const badge=n=>`<img alt="" src="${pic('b'+n)}">`
const sprite=n=>`<img alt="" src="${pic('c'+n)}">`
const item=n=>`<img alt="${catalog[n-1][0]}" src="${productImg(n)}" style="clip-path:${window.yayaMask[n]||'none'}">`
const name=n=>people[n][0]
// 锚点为两幅原画中草地和窗灯的相对位置。
const vertical=[[24.8,33],[77.4,30],[50,52.5],[24.2,70.7],[76.2,72.9]]
const coords=(x,y,[u,v])=>`--x:${x}%;--y:${y}%;--px:${u}%;--py:${v}%`
site.innerHTML=spots.map(([title,x,y],n)=>`<button type="button" class="tr-site" data-station="${n}" style="${coords(x,y,vertical[n])};--j:${n}">
 <span class="tr-plate"><span class="tr-medal"><span>${sprite(n)}</span><b>${n+1}</b></span>${title}<i aria-hidden="true"><svg viewBox="0 0 10 16"><path d="m2 2 6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i></span></button>`).join('')
const windows=[
 [[10,47.8,18,20.9],[18.1,60.2,33.9,28.6],[6.8,60.7,9.7,29.4]],
 [[26.6,22.6,72,21.6],[30.9,24.1,78.6,22.6],[34.6,22.4,85.3,21.4]],
 [[52.9,36,52.5,36.6],[45.2,45.1,39.6,41.6],[47.6,53.1,43.2,46.4]],
 [[71.7,25.9,23.5,66.6],[60.6,23.2,6.2,66.6],[72.4,18.9,23.5,62.6]],
 [[84.9,61.2,77,66.6],[81.4,61.4,68.7,66.2],[88.3,61.4,83.3,66.4]]
]
const lamps=windows.map((set,i)=>`<div class="tr-lamps">${set.map(([x,y,u,v],j)=>`<i style="${coords(x,y,[u,v])};--lag:-${(i*3+j)*.49}s"></i>`).join('')}</div>`).join('')
const flies=Array.from({length:32},(_,i)=>{
 const x=(i*67.43+3)%96+2,y=(i*37.17+7)%86+6
 return `<i class="tr-fly" style="left:${x}%;top:${y}%;--lag:-${i*1.67}s;--speed:${5+i%7*.67}s;--fly:${i%3+2}px"></i>`
}).join('')
land.querySelector('.tr-glow').innerHTML=lamps+flies+'<i class="tr-glint"></i>'
const lights=land.querySelectorAll('.tr-lamps')
function refresh(){
 for(let b of land.querySelectorAll('[data-station]')){
  const n=+b.dataset.station,done=stamps.has(n)
  b.classList.toggle('got',done)
  b.setAttribute('aria-label',spots[n][0]+' · '+name(n)+(done?' · 已盖章':''))
  b.querySelector('b').textContent=done?'✓':n+1
  lights[n].classList.toggle('lit',done)
 }
 pass.querySelector('span').textContent=stamps.size===5?'领取护照':'探险护照'
 pass.querySelector('b').textContent=stamps.size+' / 5'
 pass.classList.toggle('full',stamps.size===5)
}
refresh()
const popup=document.createElement('dialog')
popup.id='trailGame'
popup.setAttribute('aria-labelledby','tg-h')
popup.innerHTML='<button class="x" aria-label="回到地图">×</button><div class="tg-content"></div>'
document.body.appendChild(popup)
const box=popup.lastElementChild
let step=-1,seq=0,closing=false,newLamp=-1
function shut(){
 ++seq
 if(!popup.open||closing)return
 closing=true;dismiss(popup)
}
popup.firstElementChild.onclick=shut
popup.addEventListener('cancel',e=>{e.preventDefault();shut()})
popup.addEventListener('click',e=>{if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)shut()}})
popup.addEventListener('close',()=>{
 if(popup.open)return
 ++seq;closing=false;box.replaceChildren()
 const lamp=newLamp
 newLamp=-1
 if(lamp<0||calm||!land.classList.contains('active')||document.querySelector('dialog[open]:not(.ip-window)'))return
 // 关掉奖品页，才让刚刚收集的徽章弹起，窗灯逐渐亮起来。
 const medal=site.children[lamp].querySelector('.tr-medal')
 medal.animate([{transform:'translateY(19%) rotate(4deg)'},{transform:'translateY(-10%) rotate(-8deg) scale(1.14)',offset:.38},{transform:'none'}],{duration:780,easing:'ease-out'})
 lights[lamp].animate([{opacity:.12},{opacity:1,offset:.34},{opacity:.78}],{duration:1450})
 for(const bulb of lights[lamp].children){
  bulb.animate([{scale:.61},{scale:1.76,offset:.34},{scale:1.24}],{duration:1450,easing:'ease-out'})
 }
})
function panel(which,html){
 ++seq;closing=false
 popup.dataset.view=which
 box.innerHTML=html
 popup.style.setProperty('--tint',['#0d705c','#21678e','#b44157','#9a4b1e','#126851'][step]||'#16573c')
 if(!popup.open)popup.showModal()
 else{
  popup.querySelector('.x').focus({preventScroll:true})
  if(!calm)box.animate([{opacity:.15,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
 }
 popup.scrollTop=0
}
function stamp(n){
 if(stamps.has(n))return
 stamps.add(n)
 try{localStorage.setItem(key,JSON.stringify([...stamps]))}catch{}
 refresh()
}
function win(n,delay=330){
 if(box.classList.contains('tg-found'))return
 box.classList.add('tg-found')
 stamp(n);chord([7,12,16,19])
 const check=seq
 setTimeout(()=>{if(check===seq&&popup.open&&!closing)prize(n,true)},calm?0:delay)
}
function jump(n){
 step=n
 box.classList.remove('tg-found')
 if(stamps.has(n))prize(n,false)
 else task(n)
}
function task(n){
 step=n
 box.classList.remove('tg-found')
 if(n===2){
  if(popup.open)popup.close()
  window.inPlace.open(7)
  return
 }
 if(n===0)return spyglass()
 if(n===3)return pack()
 quiz(n)
}
let freshPhoto=false
window.smileStamp=()=>{
 if(!stamps.has(2))freshPhoto=true
 stamp(2)
}
window.cameraReward=()=>{
 if(!stamps.has(2))return
 prize(2,freshPhoto);freshPhoto=false
}
window.backToTrail=()=>{
 if(window.inPlace.returnCamera())return
 window.inPlace.open(5)
}
for(const b of site.children){
 const n=+b.dataset.station
 const light=on=>lights[n].classList.toggle('on',on)
 b.onpointerenter=b.onfocus=()=>light(true)
 b.onpointerleave=b.onblur=()=>light(false)
 b.onclick=()=>{
  light(false)
  if(n===2)task(n)
  else jump(n)
 }
}
land.querySelector('.tr-shop').onclick=()=>window.treasureBag()
pass.onclick=passport
const topLine=n=>`<div class="tg-eyebrow">${badge(n)}${spots[n][0]}　·　${name(n)}</div>`
function tip(text){
 const t=box.querySelector('.tg-tip')
 t.textContent=text
 if(!calm)t.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'none'}],250)
}
function quiz(n){
 const tooth=n===1
 const prompt=tooth?'哪一面挨着舌头？':'一周能点亮几颗星？'
 const story=tooth?'舌尖躲在牙齿后面，和哪一面做邻居？':'早、晚刷完牙各贴一颗星。数一数，七天有多少颗？'
 const a=tooth?['外侧','内侧','咬合面']:['7 颗','12 颗','14 颗']
 const correct=tooth?1:2
 const clues=tooth?['外侧靠近嘴唇和脸颊，换一面试试。','','咬合面帮忙嚼食物。再找找靠近舌头的那一面。']:['你数完了早上的星星，别忘了晚上那一排。','看看第七天，早晚还有两颗星哦。','']
 const calendar='<div class="tg-week" aria-hidden="true">'+Array.from('一二三四五六日',c=>'<b>'+c+'<i>★</i><i>★</i></b>').join('')+'</div>'
 const diagram=`<svg viewBox="0 0 280 112" class="tg-teeth" aria-hidden="true">
 <defs><radialGradient id="tg-enamel" cx=".44" cy=".3" r=".7"><stop stop-color="#fff"/><stop stop-color="#fff7ed" offset=".67"/><stop offset="1" stop-color="#dcb397"/></radialGradient></defs>
 <path d="M22 33Q140 128 258 33" fill="none" stroke="#e9917f" stroke-width="40" stroke-linecap="round"/>
 <path d="M63 31C92 -8 188 -8 217 31Q140 108 63 31" fill="#ffb39e"/><path d="M140 12v25" stroke="#ec857c" stroke-width="6" stroke-linecap="round"/>
 ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${8+33*i}" y="${56-(i-3.5)**2*3.36}" width="31" height="36" rx="12" fill="url(#tg-enamel)" transform="rotate(${(3.5-i)*10} ${23+33*i} ${74-(i-3.5)**2*3.36})"/>`).join('')}</svg>`
 panel('quiz',`<div class="tg-guide">${sprite(n)}</div><div class="tg-copy">${topLine(n)}<h2 id="tg-h">${prompt}</h2><p>${story}</p>
 ${tooth?diagram:calendar}
 <div class="tg-answers">${a.map((s,i)=>`<button data-choice="${i}">${s}</button>`).join('')}</div>
 <div role="status" class="tg-tip"></div></div>`)
 for(let b of box.querySelectorAll('[data-choice]'))b.onclick=()=>{
  if(box.classList.contains('tg-found'))return
  const i=+b.dataset.choice
  if(i===correct){b.classList.add('right');tip('答对啦！');win(n)}
  else{b.classList.add('wrong');note(4);tip(clues[i])}
 }
}
function pack(){
 const products=[20,2,1,24]
 panel('pack',`<div class="tg-guide">${sprite(3)}</div><div class="tg-copy">${topLine(3)}<h2 id="tg-h">带上哪两件？</h2><p>明早要在营地刷牙，选两件装进背包吧。</p>
 <div class="tg-pack">${products.map((v,i)=>`<button data-gear="${v}" aria-pressed="false"><span>${item(v)}</span>${['雨伞','牙膏','牙刷','手账'][i]}<i>✓</i></button>`).join('')}</div>
 <div class="tg-tip" role="status">背包里还空着两格</div></div>`)
 const set=new Set()
 for(let b of box.querySelectorAll('[data-gear]'))b.onclick=()=>{
  if(box.classList.contains('tg-found'))return
  const v=+b.dataset.gear
  if(v>2){tip(v===20?'下雨才用得上它。再找找刷牙用品吧！':'手账可以记故事。刷牙时还需要什么？');note(4);return}
  if(set.has(v))set.delete(v)
  else set.add(v)
  b.setAttribute('aria-pressed',String(set.has(v)))
  if(set.size===2){tip('装好啦，出发！');win(3,460)}
  else{tip(set.size?'选对一件，还差一件！':'背包里还空着两格');note(12)}
 }
}

function spyglass(){
 const pick=[[31.7,61.4,'小河上的木桥'],[54.2,46.3,'粉色相机的镜头'],[85.1,67.5,'树洞书屋门口'],[30.2,25.7,'小牙工坊的门口']][Math.floor(Math.random()*4)]
 const [x,y,hint]=pick
 panel('find',`<div class="tg-searchtitle">${topLine(0)}<h2 id="tg-h">指南针藏在哪儿？</h2>
 <p>把探照灯移到<strong>${hint}</strong>，点亮指南针。</p></div>
 <div class="tg-search">
  <img alt="" src="${pic('dusk')}">
  <button class="tg-target" aria-label="找到${hint}的指南针" style="left:${x}%;top:${y}%">${badge(0)}</button>
  <i class="tg-lens"></i>
 </div><div class="tg-tip" role="status">拖动或轻点画面，让灯光跟着你走。</div>`)
 const area=box.querySelector('.tg-search'),aim=box.querySelector('.tg-target')
 function move(cx,cy){
  if(!popup.open||box.classList.contains('tg-found'))return
  const r=area.getBoundingClientRect(),xx=cx-r.x,yy=cy-r.y
  area.style.setProperty('--x',xx+'px');area.style.setProperty('--y',yy+'px')
  const d=Math.hypot(x*r.width/100-xx,y*r.height/100-yy)
  aim.classList.toggle('near',d<r.width*.19)
  box.querySelector('.tg-tip').textContent=d<r.width*.1?'找到啦，点一下指南针！':d<r.width*.24?'越来越亮了，就在附近！':'顺着线索找一找'+hint+'。'
  return d<Math.max(26,r.width*.065)
 }
 area.onpointermove=e=>move(e.clientX,e.clientY)
 area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);move(e.clientX,e.clientY)}
 area.onpointerup=e=>{if(move(e.clientX,e.clientY))win(0,510)}
 aim.onfocus=()=>{if(!aim.matches(':focus-visible'))return;const r=aim.getBoundingClientRect();move(r.x+r.width/2,r.y+r.height/2)}
 aim.onclick=e=>{if(e.detail===0)win(0)}
}
function prize(n,fresh){
 if(fresh)newLamp=n
 step=n
 box.classList.remove('tg-found')
 const [title,,,id,play,why]=spots[n]
 const full=stamps.size===5
 panel('prize',`<div class="tg-loot">
 <div class="tg-rays"></div><div class="tg-plinth"></div>
 <div class="tg-trophy">${item(id)}</div>
 <div class="tg-seal">${badge(n)}</div>
 </div><div class="tg-copy">
 <div class="tg-eyebrow">${fresh?'新印章':'已收藏'}　·　${title}　${stamps.size} / 5</div>
 <h2 id="tg-h">${catalog[id-1][0]}</h2><p>${why}</p>
 <div class="tg-buttons"><button class="primary tg-play">${play} ${arrow}</button><button class="soft tg-next">${full?'领取护照':'继续寻宝'}</button></div>
 <div class="tg-actions"><button class="tg-again">${n===2?'再去拍照':'再玩一次'}</button><button class="tg-again tg-bag">看本站文创</button></div></div>`)
 if(fresh)chord(full?[0,7,12,16,19,24]:[12,19])
 box.querySelector('.tg-play').onclick=()=>{
  popup.close()
  if(id===22)return window.openPuzzle()
  if(id===25)return window.openMagnets()
  cabinet.open(id,[id,...spots.filter((s,i)=>stamps.has(i)&&s[3]!==id&&[3,10,21].includes(s[3])).map(s=>s[3])],true)
 }
 box.querySelector('.tg-again').onclick=()=>task(n)
 box.querySelector('.tg-bag').onclick=()=>{popup.close();window.treasureBag(n)}
 box.querySelector('.tg-next').onclick=()=>{
  if(full)return passport()
  shut()
  const i=spots.findIndex((s,i)=>!stamps.has(i))
  const b=site.children[i].querySelector('.tr-plate')
  if(!calm)b.animate([{scale:1},{scale:1.22},{scale:1}],{duration:700,delay:320,iterations:2})
 }
}
function passport(){
 step=-1
 const full=stamps.size===5
 panel('passport',`<div class="tg-pass-sheet">
 <div class="tg-pass-top"><small>牙牙精灵　✦　森林谜影</small><h2 id="tg-h">森林探险护照</h2>
 <p>${full?'五枚印章集齐啦！保存你的专属纪念卡。':'点一枚印章去探险，点亮的宝贝可以再玩。'}</p></div>
 <div class="tg-stamps">${spots.map(([title,,,id],i)=>`<button class="${stamps.has(i)?'got':''}">${badge(i)}<b>${title}</b><small>${stamps.has(i)?['盲盒','漱口杯','拼图','保温杯','冰箱贴'][i]+'　✓':'去找宝贝'}</small></button>`).join('')}</div>
 <button class="primary" id="tg-resume">${full?'保存纪念卡':'继续寻宝　'+stamps.size+' / 5'} ${arrow}</button>
 <button class="tg-again" id="tg-all">打开宝藏背包</button>
 </div>`)
 box.querySelectorAll('.tg-stamps button').forEach((b,i)=>b.onclick=()=>jump(i))
 $('#tg-all').onclick=()=>{popup.close();window.treasureBag()}
 $('#tg-resume').onclick=async e=>{
  if(!full)return jump(spots.findIndex((s,i)=>!stamps.has(i)))
  const b=e.currentTarget;b.disabled=true
  try{await saveCard();b.textContent='再次保存纪念卡'}
  catch{b.textContent='未能保存，请重试'}
  finally{b.disabled=false}
 }
}
async function saveCard(){
 const images=await Promise.all(['dusk',...spots.map((s,i)=>'c'+i),...spots.map((s,i)=>'b'+i)].map(async k=>{const i=new Image();i.src=pic(k);await i.decode();return i}))
 await document.fonts.ready
 const c=document.createElement('canvas');c.width=1800;c.height=1200
 const p=c.getContext('2d')
 const rect=(x,y,w,h,r,fill)=>{p.fillStyle=fill;p.beginPath();p.roundRect(x,y,w,h,r);p.fill()}
 function img(i,x,y,w,h){
  const ratio=Math.min(w/i.naturalWidth,h/i.naturalHeight),ww=ratio*i.naturalWidth,hh=ratio*i.naturalHeight
  p.drawImage(i,x-ww*.5,y-hh,ww,hh)
 }
 function type(txt,x,y,size,color,face='Wonder'){
  p.fillStyle=color;p.font='bold '+size+'px '+face+', "PingFang SC", sans-serif';p.textAlign='center';p.fillText(txt,x,y)
 }
 rect(0,0,1800,1200,0,'#144b3e');rect(25,25,1750,1150,39,'#ffe1a1');rect(35,35,1730,1130,33,'#fff6d9')
 p.save();rect(60,60,1680,728,29,'#114a39');p.clip()
 p.drawImage(images[0],60,60,1680,944)
 let light=p.createLinearGradient(0,60,0,788);light.addColorStop(0,'#002d26d9');light.addColorStop(.47,'#002d2626');light.addColorStop(1,'#05281096')
 p.fillStyle=light;p.fillRect(60,60,1680,728);p.shadowColor='#002819b3';p.shadowBlur=12;p.shadowOffsetY=7
 type('牙牙精灵   ✦   森林谜影',900,154,42,'#ffde87')
 type('我的森林探险护照',900,268,96,'#fff8da')
 for(let i=0;i<5;i++)img(images[i+1],276+i*312,740+(i%2)*16,318,421-[5,18,80,0,14][i])
 p.restore()
 for(let i=0;i<5;i++){
  const x=276+i*312
  img(images[i+6],x,975,148,148)
  type(spots[i][0],x,1028,33,'#144b3e')
 }
 rect(176,1066,1448,2,1,'#ddb05a')
 type('五站集章完成   ·   我的探险搭档是'+name(role),900,1129,29,'#80562a','system-ui')
 const a=document.createElement('a');a.download='森林谜影·五站探险纪念卡.png';a.href=c.toDataURL();a.click()
}
})()
