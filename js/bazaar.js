(function(){
'use strict'
window.mountBazaar=function({pic,catalog,people,detail,burst,toast,chord,reduced}){
 const q=s=>document.querySelector(s),ALL=s=>[...document.querySelectorAll(s)],f=n=>String(n).padStart(2,'0')
 const shelves=[[6,1,2,3,5,4,7],[10,11,12,13,14,15,16],[19,20,21,22,23,24,25],[8,9,18,26,27,28,29]]
 const wares=q('#wares')
 const masks=window.yayaMask||{}
 shelves.forEach((row,j)=>{
  const aisle=document.createElement('div');aisle.className='mk-aisle'
  row.forEach((n,i)=>{
   const b=document.createElement('button'),art=document.createElement('div'),img=new Image(),label=document.createElement('span')
   b.className='mk-item';b.dataset.item=n;art.className='mk-shape';img.alt='';img.decoding='async';img.loading='lazy';img.dataset.itemPic='v'+f(n)
   label.textContent=catalog[n-1][0]
   if(masks[n]){img.style.clipPath=masks[n];art.classList.add('mk-cut')}else art.classList.add('mk-blend')
   b.style.setProperty('--sgn',i%2?'1':'-1');b.style.setProperty('--ground',[11,12,25,15,13,14].includes(n)?'15%':'6%')
   art.append(img);b.append(art,label)
   b.onclick=()=>{if(!bag?.classList.contains('tb-filtered')&&targets[found]===n){win(b);return}detail(n,[...wares.querySelectorAll('.mk-item:not([hidden])')].map(item=>+item.dataset.item))}
   aisle.append(b)
  })
  wares.append(aisle)
 })
 const clue=q('.mk-clue'),hint=clue.querySelector('button'),bag=wares.closest('#treasures')
 const fillBag=()=>{if(bag&&!bag.open)return;for(const image of wares.querySelectorAll('img[data-item-pic]:not([src])')){
   if(!image.closest('[hidden]'))image.src=window.picThumb?.(image.dataset.itemPic)||pic(image.dataset.itemPic)
 }}
 if(bag)new MutationObserver(fillBag).observe(bag,{attributes:true,subtree:true,attributeFilter:['open','hidden']})
 else fillBag()
 const targets=[5,20,25],riddles=['倒过来，就会下一场金色的沙雨。','雨天一撑开，五个伙伴围成一圈。','我有五个小伙伴，天天贴在冰箱上。','三件都找到了！你是森林寻宝队长。']
 let found=0,hintTimer=0
 function describe(){
  clue.querySelector('span').textContent=riddles[found]
  clue.querySelector('strong').setAttribute('aria-label','找到了'+found+'件，共三件')
  clue.querySelector('strong').innerHTML=[0,1,2].map(i=>'<i class="'+(i<found?'won':'')+'">★</i>').join('')
  hint.textContent=found===3?'再找一次':'给个提示'
 }
 function win(b){
  b.classList.remove('mk-here');b.classList.add('mk-found');found++;describe()
  const stars=clue.querySelector('strong')
  if(bag&&!reduced())stars.children[found-1].animate([{transform:'scale(.6)'},{transform:'translateY(-6px) scale(1.52) rotate(10deg)'},{transform:'none'}],480)
  chord(found===3?[7,11,14,19,23,26]:[12,16,19])
  if(!bag){const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.42,found===3?74:28)}
  if(!reduced())b.animate([{transform:'translateY(0)'},{transform:'translateY(-22px) rotate(-6deg)'},{transform:'translateY(0)'}],460)
  if(!bag)toast(found===3?'找齐啦！三颗星星送给你':'找到了！看看下一条线索吧')
 }
 hint.onclick=()=>{
  if(found===3){found=0;describe();ALL('.mk-found').forEach(b=>b.classList.remove('mk-found'));return}
  const b=q('.mk-item[data-item="'+targets[found]+'"]')
  if(bag)wares.dispatchEvent(new CustomEvent('baghint',{detail:b}))
  else b.scrollIntoView({block:'center',behavior:reduced()?'instant':'smooth'})
  clearTimeout(hintTimer);b.classList.add('mk-here');hintTimer=setTimeout(()=>b.classList.remove('mk-here'),3500)
 }
 describe()
 const screen=q('#postcard'),can=q('.pc-print canvas'),c=can.getContext('2d'),tray=q('.pc-tray'),tabs=q('.pc-tabs'),author=q('#pc-name')
 const stamps=['江城春日','武汉漫游','林间来信'],images=new Map()
 let bg=0,party=2,ready=false,drag=null,history=[],demoStart=null
 let layers=[{k:'s2_7',x:360,y:791,s:376,a:-.11},{k:'s0_0',x:704,y:857,s:314,a:.10}]
 
 const acts=[['开心观察','害羞脸红','按时刷牙','发现蛀牙菌','任务完成','加油','获得星星勋章','比心点赞'],['集合','干得好','出发吧','想一想','早晚刷牙','定期检查','任务进行中','牙齿守护成功'],['开心微笑','撒娇卖萌','示范刷牙','记录健康笑容','任务完成','认真检查','获得奖励','得意比心'],['开心大笑','多运动牙齿壮','好好吃饭','任务完成','交给我','获得奖章','棒极骄傲','加油'],['认真记笔记','推眼镜思考','讲解护牙知识','提醒刷牙','对勾批改作业','摇头说不对','获得星星贴纸','竖大拇指夸奖']]
 function load(k){
  if(!images.has(k)){
   const img=new Image();images.set(k,img);img.onload=()=>{if(ready&&!drag)paint()};img.src=pic(k)
  }
  return images.get(k)
 }
 function rounded(x,y,w,h,r,fill){
  c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}
 }
 function letters(txt,x,y,font,color,align='left'){
  c.font=font;c.fillStyle=color;c.textAlign=align;c.fillText(txt,x,y)
 }
 function circle(x,y,r,ink){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill()}
 const fonts='"PingFang SC","Microsoft YaHei",sans-serif'
 const colors=['#154e69','#174b73','#18553e']
 const compact=matchMedia('(pointer:coarse)').matches
 if(compact){can.width=1008;can.height=672}
 function paint(){
  if(!ready)return
  const scale=can.width/1680
  c.setTransform(scale,0,0,scale,0,0)
  can.parentElement.classList.toggle('has-stickers',layers.length>0)
  const ink=colors[bg],img=load(['art19','art18','art1'][bg])
  c.clearRect(0,0,1680,1120);c.fillStyle='#fff9e9';c.fillRect(0,0,1680,1120)
  c.save()
  rounded(23,23,1634,1074,20);c.clip()
  const gr=c.createLinearGradient(0,0,0,850)
  gr.addColorStop(0,bg===1?'#7db6ea':'#caebff');gr.addColorStop(.5,'#7ab9e8');gr.addColorStop(1,'#ffcb75')
  c.fillStyle=gr;c.fillRect(23,23,1634,790)
  if(img.naturalWidth){
   if(bg===0){
    c.drawImage(img,23,298,1634,503)
    const sky=c.createLinearGradient(0,287,0,355);sky.addColorStop(0,'#86c1ed');sky.addColorStop(1,'#86c1ed00');c.fillStyle=sky;c.fillRect(23,285,1634,74)
    for(let [x,y,r] of [[360,180,10],[796,96,15],[906,204,11],[1212,173,8],[1010,88,5],[87,296,7]]){
     c.save();c.translate(x,y);c.rotate(.3);rounded(-r,-r,r*2,r*2,4,'#fff5cb');c.restore()
    }
   }else if(bg===1)c.drawImage(img,23,14,1634,863)
   else c.drawImage(img,23,23,1634,873)
  }
  const floor=bg===0?798:873;c.fillStyle='#fffaee';c.fillRect(23,floor,1634,1120-floor)
  if(bg!==1){
   letters(bg===0?'你好，武汉！':'森林来信',76,211,'900 135px '+fonts,'#fff9de')
   letters(bg===0?'你好，武汉！':'森林来信',70,201,'900 135px '+fonts,ink)
   letters('Y A Y A    ·    '+(bg===0?'W U H A N':'F O R E S T')+'    /    0'+(bg+1),82,267,'bold 34px Georgia',ink)
  }
  c.save();c.translate(1460,164);c.rotate(.15)
  for(let i=-112;i<=112;i+=20)for(let j of [-1,1]){circle(i,j*108,10,'#fff9ec');circle(j*108,i,10,'#fff9ec')}
  c.fillStyle='#fff9ec';c.fillRect(-110,-110,220,220)
  rounded(-96,-96,192,192,7,'#fcac8d')
  const stamp=load('c4')
  if(stamp.naturalWidth)c.drawImage(stamp,-68,-88,136,181)
  c.restore()
  c.save();c.translate(1333,216);c.rotate(-.22);c.strokeStyle=ink;c.globalAlpha=.82;c.lineWidth=5
  for(const r of [87,74]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
  letters('WH',0,4,'bold 61px Georgia',ink,'center');letters('微笑邮局',0,40,'bold 22px '+fonts,ink,'center')
  for(let n=0;n<3;n++){const y=4+n*19;c.beginPath();c.moveTo(79,y);c.bezierCurveTo(136,y-32,160,y+19,264,y);c.stroke()}c.restore()
  letters('寄给今天笑得最甜的你',1579,956,'bold 46px '+fonts,ink,'right')
  letters('来自  '+(author.value.trim()||'小小探险家'),1579,1038,'600 38px '+fonts,'#a3573f','right')
  for(let i=0;i<70;i++){c.fillStyle=i%2?'#4489a8':'#e67558';c.beginPath();const x=18+i*47;c.moveTo(x,1097);c.lineTo(x+28,1097);c.lineTo(x+41,1079);c.lineTo(x+13,1079);c.fill()}
  for(const l of layers){
   const im=load(l.k);if(!im.naturalWidth)continue
   c.save();c.translate(l.x,l.y);c.rotate(l.a)
   const a=l.s/2,b=a*.91
   if(!drag){c.shadowColor='#29293346';c.shadowBlur=15;c.shadowOffsetY=12}
   rounded(-a,-b,a*2,b*2,a*.6,'#fff');c.shadowColor='transparent'
   rounded(-a+12,-b+12,a*2-24,b*2-24,a*.56);c.clip();c.drawImage(im,-a+12,-b+12,a*2-24,b*2-24);c.restore()
  }
  c.restore()
  q('.pc-undo').disabled=history.length===0;q('.pc-clear').disabled=!layers.length
 }
 function wake(){if(ready)return;ready=true;selectStickers(party);paint()}
 new IntersectionObserver((entries,observer)=>{if(entries[0].isIntersecting){wake();observer.disconnect()}},{rootMargin:'500px'}).observe(screen)
 function remember(){history.push(layers.map(l=>({...l})));if(history.length>50)history.shift()}
 function add(k){
  if(layers.length>=12){toast('已经贴满啦，撤销一枚再试试');return}
  wake();remember()
  const slots=[[290,820],[605,823],[960,674],[1176,404],[791,340],[341,422],[1306,724],[546,590],[888,862],[1411,550],[203,575],[617,356]]
  const j=layers.length,[x,y]=slots[j]
  layers.push({k,x,y,s:325-j*4,a:j%2?.117:-.11});paint();chord([12+j%5,19])
  if(!reduced())q('.pc-print').animate([{scale:1},{scale:.987},{scale:1}],260)
 }
 function selectStickers(n){
  party=n;if(!ready)return;[...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
  tray.replaceChildren()
  for(let i=0;i<8;i++){
   const b=document.createElement('button'),key='s'+party+'_'+i,im=new Image()
   b.title=people[party][0]+' · '+acts[party][i];im.alt=b.title;im.decoding='async';im.loading='lazy';im.src=pic(key);b.append(im)
   b.onclick=()=>add(key);tray.append(b)
  }
  if(ready&&!reduced())tray.animate([{opacity:.32,translate:'10px 0'},{opacity:1,translate:'0 0'}],230)
 }
 people.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>selectStickers(i);tabs.append(b)})
 selectStickers(party)
 ALL('.pc-paper button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===bg);b.onclick=()=>{
   bg=i;ALL('.pc-paper button').forEach((z,j)=>z.setAttribute('aria-pressed',j===i));wake();paint()
  }})
 author.oninput=paint
 q('.pc-undo').onclick=()=>{if(history.length){layers=history.pop();paint()}}
 q('.pc-clear').onclick=()=>{remember();layers=[];paint()}
 function point(e){const r=can.getBoundingClientRect();return [(e.clientX-r.left)*1680/r.width,(e.clientY-r.top)*1120/r.height]}
 can.onpointerdown=e=>{
  if(drag||e.button!==0)return
  const [x,y]=point(e),l=layers.slice().reverse().find(k=>Math.abs(k.x-x)<k.s*.51&&Math.abs(k.y-y)<k.s*.47)
  if(!l)return
  remember();drag={l,x:x-l.x,y:y-l.y,id:e.pointerId};can.setPointerCapture(e.pointerId);layers.splice(layers.indexOf(l),1);layers.push(l);paint()
 }
 let frame=0
 can.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const [x,y]=point(e),l=drag.l,p=l.s*.56+22;l.x=Math.min(1680-p,Math.max(p,x-drag.x));l.y=Math.min(1120-p,Math.max(p,y-drag.y))
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})
 }
 can.onlostpointercapture=can.onpointerup=can.onpointercancel=e=>{if(drag&&drag.id===e.pointerId){drag=null;paint()}}
 q('.pc-save').onclick=async()=>{
  wake();paint()
  try{
   await Promise.all([load('c4'),load(['art19','art18','art1'][bg]),...layers.map(l=>load(l.k))].map(im=>im.decode()))
   if(compact){can.width=1680;can.height=1120}
   paint()
   const data=await new Promise(res=>can.toBlob(res,'image/png'))
   if(compact){can.width=1008;can.height=672;paint()}
   if(!data)throw Error()
   const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download='牙牙精灵·'+stamps[bg]+'明信片.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),45000)
   if(screen.classList.contains('active'))toast('你的武汉明信片已生成');chord([7,12,16,19])
  }catch{toast('图片准备中，请稍后重试')}
 }
 function demo(){
  wake();demoStart={layers,history};layers=layers.slice(0,2);history=[];add('s1_2');paint()
 }
 function stopDemo(){if(demoStart){layers=demoStart.layers;history=demoStart.history;demoStart=null;paint()}}
 return {wake,selectStickers,demo,stopDemo}
}
})()
