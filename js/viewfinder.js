/* 微笑魔法相机。画面、关键点、轨迹只在当前镜头内存中存在。 */
;(()=>{
 'use strict'
 const root=document.querySelector('#studio'), q=s=>root.querySelector(s)
 const video=q('#vf-feed'),fx=q('#vf-fx'),c=fx.getContext('2d'),proof=q('.vf-proof')
 // 只缩小移动端实时特效层，取景视频和导出照片仍用原始画质。
 const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
 if(mobile)fx.width=fx.height=Math.min(840,Math.max(576,Math.round(Math.min(innerWidth,innerHeight)*1.85)))
 const scale=fx.width/1000
 const hint=q('.vf-hint'),status=q('.vf-status'),timer=q('.vf-timer'),gauge=q('.vf-energy i'),noteLine=q('.vf-note')
 const looks=[...root.querySelectorAll('.vf-looks button')],gestures=[...root.querySelectorAll('[data-move]')]
 const themes=['星光','花园','极光'],light=['#ffdc6e','#ffaec7','#65ecff']
 const pre=k=>{const img=new Image();img.src=window.pic(k);return img}
 const cast=[0,1,2,3,4].map(i=>pre('c'+i)),backdrop=pre('dream'),glade=pre('forest')
 const privacy='只在本机处理，不录音。比 V 后倒数 3 秒拍照。'
 const prompt='在画面里划一划，画出一颗流星'
 let active=false,mode='idle',theme=0,session=0,stream=null,raf=0,until=0,timeout=0,freeze=null,card=null
 let lightTime=0,charge=0,earnedHere=false,started=0,lastFace=0,face=null,target=null,score=0,smile=0,previous=0
 let gesture='none',since=0,hits=0,locked='',unlock=0,cooldown=0,tip=null,modeSince=0
 let pens=[],rays=[],pointer=null,models=[],latest=0,themeChange=0,hot=false
 const unit=v=>Math.min(1,Math.max(0,v))
 const now=()=>performance.now()
 const message=(text)=>{if(hint.textContent!==text)hint.textContent=text}
 const flag=text=>{if(status.textContent!==text)status.textContent=text}
 // 用美牙牙原图上的眼角、脸颊和微笑轮廓演示相同的特效。
 const mei=(()=>{
  const p=Array.from({length:68},()=>({x:0,y:0}))
  const add=(i,x,y)=>p[i]={x:500+(x-300)*1160/600,y:20+y*1160/600}
  for(let i=0;i<=16;i++){const a=i*Math.PI/16;add(i,263+166*Math.cos(a)+26*Math.sin(a),224-46*Math.cos(a)+131*Math.sin(a))}
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3
   add(i+36,324+42*Math.cos(a),223-14*Math.sin(a)-9*Math.cos(a))
   add(i+42,177+39*Math.cos(a),264-30*Math.sin(a)-7*Math.cos(a))
  }
  for(let i=0;i<5;i++){add(17+i,343-16*i,165+i*3);add(22+i,211-16*i,197+i*4)}
  // 大眼睛占用的高度高于人脸模型，预览时把颊饰定位到腮红。
  add(45,143,322);add(42,211,206);add(36,366,270);add(39,282,176)
  add(27,246,223);add(48,283,283);add(54,236,301);add(57,270,329)
  ;[[283,283],[273,292],[261,298],[248,301],[236,301],[252,311],[266,311],[280,303]].forEach(([x,y],i)=>add(60+i,x,y))
  return p
 })()
 function setMode(m){
  mode=root.dataset.mode=m;modeSince=now()
  const visible={open:m==='idle',hold:m==='idle',off:m==='live'||m==='request',shot:m==='live'&&!until,cancel:m==='request'||m==='demo'||!!until,save:m==='proof',puzzle:m==='proof',back:m==='proof'}
  for(const [key,on] of Object.entries(visible))q('.vf-'+key).hidden=!on
  video.hidden=m!=='live';proof.hidden=m!=='proof';timer.hidden=!until
  q('.vf-demo').hidden=m==='live'
  for(const button of looks)button.disabled=m==='proof'
  q('.vf-album').hidden=m!=='proof'
  q('.vf-info h2').textContent=m==='proof'?'微笑明信片':'微笑魔法相机'
  q('.vf-lead').textContent=m==='proof'?'选一位精灵，站到你的照片里。':'露齿笑一笑，让星光从牙尖跳到脸颊。'
  if(m==='proof')setHighlight()
  noteLine.textContent=m==='proof'?'照片只在本页暂存，离开前记得保存。':m==='request'?'等待相机授权，随时可以取消。':m==='demo'?'美牙牙来当模特，做一张森林明信片。':privacy
  if(m==='idle'){flag('特效预览');message(prompt)}
  if(m==='request'){flag('准备中');message('请在浏览器里允许使用相机')}
  if(m==='live'){flag('镜头已开启');message('看向镜头，露齿笑一笑')}
  if(m==='demo'){flag('免相机体验');message('看，魔法从美牙牙的笑容里跑出来了')}
  if(m==='proof')message(earnedHere?'已收集微笑印章':'咔嚓，笑容收藏好啦')
 }
 function setHighlight(code){
  for(const el of gestures)el.classList.toggle('active',el.dataset.move===code)
 }
 function stop(){
  session++;clearTimeout(timeout);until=0
  models.forEach(sensor=>sensor.dispose());models.length=0
  stream?.getTracks().forEach(track=>track.stop());stream=null
  video.pause();video.srcObject=null
  cancelAnimationFrame(raf);raf=0
  lightTime=charge=smile=score=started=lastFace=previous=latest=hits=cooldown=unlock=0
  gesture='none';locked='';hot=false;tip=face=target=null
  pens=[];rays=[];pointer=null;setHighlight()
  timer.hidden=true;gauge.style.transform='scaleX(0)'
  c.clearRect(0,0,1000,1000)
 }
 function clearProof(){
  if(freeze)freeze.width=freeze.height=0
  if(card)card.width=card.height=0
  proof.replaceChildren();card=freeze=null
 }
 function reset(text){
  stop();clearProof();setMode('idle');earnedHere=false
  if(text)message(text)
  if(active&&!document.hidden)wake()
 }
 window.stopMirror=()=>{if(active&&mode!=='idle')reset()}
 window.mirrorScene=on=>{
  if(active===on)return
  active=on
  if(on){wake();return}
  reset()
 }
 window.previewLook=n=>{if(active&&mode==='idle')changeTheme(n)}
 function changeTheme(n){
  if(mode==='proof')return
  theme=n;root.dataset.look=String(n)
  looks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===theme)))
  themeChange=now()
  const p=mode==='live'?(face?.[62]||tip||{x:500,y:540}):mei[62]
  fan(p.x,p.y,32)
  chord([[7,12,19],[9,14,21],[4,11,16]][n])
  wake()
 }
 looks.forEach((b,i)=>b.onclick=()=>changeTheme(i))
 function fan(x,y,count){
  if(calm)return
  const t=now()
  for(let i=0;i<count;i++){
   const a=2*Math.PI*(i+.5)/count+Math.random()*.08,r=126+Math.random()*340
   rays.push({x,y,t: t+Math.random()*110,dx:Math.sin(a)*r,dy:Math.cos(a)*r-110,r:4+Math.random()*15})
  }
  rays=rays.slice(-84)
 }
 function stroke(x,y,t,fresh){
  const prev=pens.at(-1)
  const start=fresh||!prev||t-prev.t>230||Math.hypot(prev.x-x,prev.y-y)>300
  if(!start&&Math.hypot(prev.x-x,prev.y-y)<4)return
  pens.push({x,y,t,start});if(pens.length>120)pens.shift()
 }
 function twinkle(x,y,size,rot,alpha){
  if(size<.3||alpha<=0)return
  c.save();c.translate(x,y);c.rotate(rot);c.scale(size,size)
  c.globalAlpha=alpha;c.fillStyle=light[theme];c.beginPath();c.moveTo(0,-1.25)
  for(let i=0;i<4;i++){c.quadraticCurveTo(.17,-.13,1.25,0);c.rotate(Math.PI/2)}
  c.fill();c.scale(.55,.55);c.fillStyle='#fff';c.beginPath();c.arc(0,0,.7,0,7);c.fill();c.restore()
 }
 function sky(t){
  const color=light[theme]
  if(!calm&&mode!=='live')for(let i=0;i<20;i++){
    const x=500+(i%2?1:-1)*(310+Math.sin(i*71+Math.sin(t/2000)) *149)
    twinkle(x,(1200+i*123-t*.035%1100)%1100-50,4+Math.sin(i)*3,t/1000+i,.6+.34*Math.cos(t*.002+i))
  }
  rays=rays.filter(r=>t-r.t<1150)
  for(const r of rays){
   const u=unit((t-r.t)/1150),k=1-(1-u)**3
   twinkle(r.x+k*r.dx,r.y+k*r.dy+u*u*168,r.r*Math.sin(Math.pow(u,.5)*Math.PI),u*2,1-u)
  }
  pens=pens.filter(p=>t-p.t<1120)
  if(pens.length){
   c.save();c.lineCap='round'
   for(let m=0;m<3;m++){
    c.strokeStyle=m===2?'#fff9d4':color
    for(let i=1;i<pens.length;i++){
     const p=pens[i],l=pens[i-1],k=unit(1-(t-p.t)/1120)
     if(p.start||k<=0)continue
     c.lineWidth=[34,13,4][m]*k;c.globalAlpha=k*[.22,.61,.95][m]
     c.beginPath();c.moveTo(l.x,l.y);c.lineTo(p.x,p.y);c.stroke()
    }
   }
   c.restore()
   for(const p of pens){
    const k=unit((t-p.t)/1120)
    twinkle(p.x+Math.sin(p.t)*k*63,p.y-k*77,7*(1-k),k*3,1-k)
   }
   const head=pens.at(-1);twinkle(head.x,head.y,23+6*Math.sin(t/120),t/630,unit(1-(t-head.t)/450))
  }
  if(tip&&t-tip.t<246)twinkle(tip.x,tip.y,26,t/880,unit(1-(t-tip.t)/246))
 }
 fx.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return
  pointer=e.pointerId;fx.setPointerCapture(pointer);drawAt(e,true)
 })
 fx.addEventListener('pointermove',e=>{if(pointer===e.pointerId||e.pointerType==='mouse')drawAt(e,false)})
 fx.addEventListener('lostpointercapture',()=>pointer=null)
 function drawAt(e,start){
  const b=fx.getBoundingClientRect(),x=(e.clientX-b.left)*1000/b.width,y=(e.clientY-b.top)*1000/b.height
  stroke(x,y,now(),start);if(start)fan(x,y,14)
  wake()
 }
 function lightUp(){
  chord([7,12,16,19,24])
  const p=face?.[62]||mei[62];fan(p.x,p.y,48)
  if(!earnedHere){earnedHere=true;window.smileStamp?.()}
  hot=true
 }
 function render(t){
  raf=0
  if(!active||document.hidden||mode==='proof')return
  // 空闲预览和高刷屏限制无效重绘，手指绘制与实时追踪优先。
  if(mobile&&!calm&&previous&&t-previous<(mode==='idle'&&!pointer&&!pens.length&&!rays.length?31:15)){wake();return}
  const dt=Math.max(0,Math.min(t-previous,65));previous=t
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,1000,1000)
  if(mode==='live'){
   const recent=t-lastFace<280&&target
   if(recent){
    if(!face)face=target.map(p=>({...p}))
    const offset=Math.hypot(face[27].x-target[27].x,face[27].y-target[27].y)
    const k=1-Math.exp(-dt/(offset>25?18:48))
    for(let i=0;i<68;i++){face[i].x+=(target[i].x-face[i].x)*k;face[i].y+=(target[i].y-face[i].y)*k}
   }
   smile+=((recent?score:0)-smile)*(1-Math.exp(-dt/85))
   // 以确认过的镜头采样间隔计算蓄光，绘制降帧不会拖慢盖章。
   if(t-lastFace>400)charge=unit(charge-dt/560)
   if(charge>=1&&!hot)lightUp()
   if(charge<.12)hot=false
   if(face&&t-lastFace<480){
    c.globalAlpha=unit((480-t+lastFace)/200)
    window.drawFaceMagic(c,{points:face,smile,energy:charge,time:calm?2:t/1000,theme,seed:51})
    c.globalAlpha=1
   }else if(!recent)face=target=null
   gauge.style.transform='scaleX('+charge+')'
   if(!until){
    if(earnedHere)message(models.handError?'微笑印章到手，可以拍照啦':'已收集微笑印章，试试比 V 拍照')
    else if(!recent&&t-lastFace>1100&&t-started>1200)message(models.faceError?'可以手动拍照，或用食指画星河':'把脸移到镜头中央，露齿笑一笑')
    else if(recent&&t-started>480)message('保持微笑，点亮下面的星光')
   }
   if(until){
    const n=Math.ceil((until-t)/1000)
    if(n>0&&timer.textContent!==String(n)){timer.textContent=String(n);chord([12])}
   }
  }else{
   const demo=mode==='demo',time=calm?1.2:t/1000
   const energy=demo?unit((t-modeSince)/770):.46+.22*Math.sin(time*1.7)
   window.drawFaceMagic(c,{points:mei,smile:demo ? .99 : .76+.14*Math.sin(time*2.4),energy,time,theme,seed:12})
   if(demo&&!hot&&energy>=1)lightUp()
  }
  sky(t)
  if((mode==='live'&&until&&t>=until)||(mode==='demo'&&hot&&t-modeSince>1650)){
   snap();return
  }
  if(!calm||mode==='live'||mode==='demo'||pens.length||rays.length||t-themeChange<300)wake()
 }
 function wake(){if(!raf&&active&&!document.hidden&&mode!=='proof')raf=requestAnimationFrame(render)}

 // 两个模型分开取样，上一帧未处理完不排队。失去追踪时先淡出，再清空坐标。
 function seeFace(s,t){
  if(!s.face||s.points?.length!==68){if(t-lastFace>135){score=0;lightTime=0};return}
  lastFace=t;target=s.points;score=s.score
  const gap=t-lightTime
  if(!lightTime||gap>650)charge=0
  else charge=unit(charge+Math.min(310,gap)/(score>.52?790:score>.35?-3100:-620))
  lightTime=t
 }
 function seeHand(s,t){
  const code=s.gesture||'none'
  if(code!==gesture||t-latest>360){gesture=code;since=t;hits=0}
  latest=t;hits++
  if(locked&&locked!==code){if(!unlock)unlock=t;if(t-unlock>385)locked=''}
  else unlock=0
  if(hits<3)return
  setHighlight(code)
  const point=s.points?.[8]
  if(point&&code==='point'){
   const x=1000*(1-point.x),y=1000*point.y,fresh=!tip||t-tip.t>265
   tip={x:fresh?x:tip.x+(x-tip.x)*.79,y:fresh?y:tip.y+(y-tip.y)*.79,t}
   stroke(tip.x,tip.y,t,fresh)
  }
  if(until||code==='none'||code==='point'||locked===code||t<cooldown)return
  if(t-since<(code==='open'?370:650))return
  locked=code;cooldown=t+1850
  if(code==='open')changeTheme((theme+1)%3)
  if(code==='peace'){
   until=t+3000;timer.textContent='3';setMode('live');message('看镜头，准备拍照');chord([12,16])
  }
 }
 async function sense(id,kind,init,read,period){
  let sensor
  const here=()=>id===session&&mode==='live'
  try{
   if(window.loadCameraModel){
    await window.loadCameraModel(kind)
    if(!here())return
   }
   sensor=await init()
   if(!here()){sensor.dispose();return}
   models.push(sensor)
   if(models.length===2)noteLine.textContent=privacy
   else if(!models.faceError&&!models.handError)noteLine.textContent=kind==='face'?'微笑特效已就绪，正在准备手势…':'手势已就绪，正在准备微笑特效…'
   let lastFrame=-1
   while(here()){
    // 不重复推理同一个视频帧。移动端处理较慢时给界面线程留出时间。
    if(video.readyState<2||(video.currentTime>0&&lastFrame===video.currentTime)){
     await new Promise(r=>setTimeout(r,40));continue
    }
    lastFrame=video.currentTime
    const at=now()
    const data=await sensor.sample(video)
    if(!here())break
    read(data,now())
    const elapsed=now()-at
    await new Promise(r=>setTimeout(r,Math.max(mobile?Math.min(44,14+elapsed*.19):8,period-elapsed)))
   }
  }catch{
   sensor?.dispose()
   if(!here())return
   models[kind+'Error']=true
   if(kind==='face'){face=target=null;score=0}
   else setHighlight()
   noteLine.textContent=models.faceError&&models.handError?'跟踪暂不可用，可以手动拍照或用手指绘画。':models.handError?'手势暂不可用，可以点击换特效和拍照。':'面部特效暂不可用，可以用手势或按钮拍照。'
  }
 }
 async function open(){
  if(mode!=='idle'||!active||document.hidden)return
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
   message('请用系统浏览器直接打开安全网址')
   noteLine.textContent='请复制网址到 Chrome、Edge 或 Safari，也可以选择免相机体验。'
   return
  }
  stop();models=[];setMode('request')
  const id=session;wake()
  timeout=setTimeout(()=>reset('等待授权超时，可重新打开相机'),20000)
  try{
   let trackStream
   try{
    trackStream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:960},height:{ideal:720}}})
   }catch(err){
    if(session!==id||document.hidden||!active||!['OverconstrainedError','ConstraintNotSatisfiedError','TypeError'].includes(err.name))throw err
    trackStream=await navigator.mediaDevices.getUserMedia({audio:false,video:true})
   }
   if(session!==id||document.hidden||!active){trackStream.getTracks().forEach(track=>track.stop());return}
   stream=trackStream
   clearTimeout(timeout)
   timeout=setTimeout(()=>reset('未收到相机画面，请关闭占用相机的应用后重试'),13000)
   video.hidden=false;video.muted=true;video.playsInline=true
   video.setAttribute('webkit-playsinline','')
   message('已获授权，正在接入镜头…')
   noteLine.textContent='相机只在本机取景，不录音。'
   video.srcObject=stream
   for(const track of stream.getVideoTracks())track.onended=()=>{if(session===id&&stream===trackStream)reset('镜头已关闭，可重新打开')}
   await video.play()
   // iOS 切换到相机时，play() 完成和首帧可拍摄并不总在同一时刻。
   while(session===id&&(video.readyState<2||!video.videoWidth||!video.videoHeight)){
    await new Promise(r=>setTimeout(r,45))
   }
   if(session!==id)return
   clearTimeout(timeout)
   timeout=setTimeout(()=>reset('相机已休息，点一下可以重新打开'),90000)
   started=now();setMode('live');wake()
   if(window.loadCameraModel)noteLine.textContent='微笑和手势特效准备中，现在就能拍照。'
   sense(id,'face',window.createSmileSensor,seeFace,mobile?83:66)
   sense(id,'hand',window.createHandSensor,seeHand,mobile?100:83)
  }catch(e){
   if(session!==id)return
   const deny=['NotAllowedError','SecurityError','PermissionDeniedError'].includes(e.name)
   const missing=['NotFoundError','DevicesNotFoundError'].includes(e.name)
   const busy=['NotReadableError','TrackStartError','AbortError'].includes(e.name)
   reset(deny?'请允许相机访问后重试':missing?'没有找到可用的相机':busy?'相机暂时无法启动':'可重试或点免相机体验')
   if(deny)noteLine.textContent='请在地址栏的网站设置里允许相机，并检查系统隐私设置是否允许浏览器使用相机。'
   if(missing)noteLine.textContent='接好摄像头再试，或选择免相机体验。'
   if(busy)noteLine.textContent='请关闭占用相机的应用，检查摄像头遮挡开关，再试一次。'
  }
 }
 function cancel(){
  if(until){until=0;setMode('live');message('已取消拍照');return}
  reset()
 }
 function demo(){
  if(mode!=='idle'||!active)return
  setMode('demo');hot=false;wake()
 }
 function film(){
  const el=document.createElement('canvas');el.width=el.height=960
  const g=el.getContext('2d',{alpha:false})
  if(mode==='live'){
   const w=video.videoWidth,h=video.videoHeight,side=Math.min(w,h)
   if(!side||video.readyState<2)throw Error('empty frame')
   g.save();g.translate(960,0);g.scale(-1,1)
   g.drawImage(video,(w-side)/2,(h-side)/2,side,side,0,0,960,960)
   g.restore()
  }else{
   const w=glade.naturalWidth,h=glade.naturalHeight
   g.drawImage(glade,(w-h)*.62,0,h,h,0,0,960,960)
   const bh=960*1.16,bw=bh*cast[2].naturalWidth/cast[2].naturalHeight
   g.drawImage(cast[2],(960-bw)/2,19.2,bw,bh)
  }
  g.drawImage(fx,0,0,960,960)
  return el
 }
 // 选搭档仅重绘明信片。保留按下快门的同一帧，不再访问镜头。
 const friends=q('.vf-friends')
 let personal=false
 const badges=people.map(([name],i)=>{
  const b=document.createElement('button'),im=pre('c'+i)
  b.type='button';b.setAttribute('aria-label','和'+name+'合影');b.title=name;im.alt=''
  b.append(im);b.onclick=()=>pick(i,false);friends.append(b)
  return b
 })
 function pick(i,first){
  if(!freeze)return
  const before=card
  if(before&&!first&&badges[i].getAttribute('aria-pressed')==='true')return
  card=postcard(freeze,i,before)
  const name=people[i][0]
  q('.vf-album b').textContent=name
  card.setAttribute('aria-label',(personal?'你':'美牙牙')+'和'+name+'的森林合影')
  if(!before)proof.replaceChildren(card)
  badges.forEach((b,j)=>{b.hidden=!personal&&j===2;b.setAttribute('aria-pressed',String(i===j))})
  if(!first){
   card.style.animation='none'
   if(!calm)card.animate([{transform:'rotate(-5deg) scale(.95)'},{transform:'rotate(-1deg) scale(1.015)'},{transform:'rotate(-3deg)'}],{duration:420,easing:'ease-out'})
   chord([7+i,14+i])
  }
 }

 function snap(){
  if(mode!=='live'&&mode!=='demo')return
  try{
   const real=mode==='live'
   freeze=film()
   stop()
   personal=real
   pick(real?2:0,true)
   setMode('proof')
   chord([12,16,19])
   if(!calm)proof.animate([{opacity:.2},{opacity:1}],{duration:310,easing:'ease-out'})
  }catch{reset('没有拍到，再试一次吧')}
 }
 q('.vf-save').onclick=()=>{
  if(!card)return
  try{
   const a=document.createElement('a')
   a.download='森林谜影·'+themes[theme]+'微笑明信片.png'
   const source=card
   source.toBlob(blob=>{
    if(source!==card)return
    if(!blob){message('保存失败，请重试');return}
    const url=URL.createObjectURL(blob)
    a.href=url;document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),18000)
   },'image/png')
  }catch{message('保存失败，请重试')}
 }
 q('.vf-puzzle').onclick=async e=>{
  const btn=e.currentTarget,source=card
  if(!source||btn.disabled)return
  btn.disabled=true
  try{
   const image=document.createElement('canvas')
   image.width=1360;image.height=765
   image.getContext('2d').drawImage(source,70,77,1360,765,0,0,1360,765)
   const blob=await new Promise(resolve=>image.toBlob(resolve,'image/jpeg',.94))
   image.width=image.height=0
   if(!blob)throw Error('no image')
   if(card===source&&active)window.openSnapshotPuzzle(blob)
  }catch{message('暂时无法拼图，可先保存明信片')}
  finally{btn.disabled=false}
 }
 q('.vf-off').onclick=()=>reset('相机已关闭')
 q('.vf-open').onclick=open
 q('.vf-hold').onclick=demo
 q('.vf-cancel').onclick=cancel
 q('.vf-shot').onclick=snap
 q('.vf-return').onclick=()=>window.backToTrail()
 q('.vf-back').onclick=()=>reset()
 document.addEventListener('keydown',e=>{
  if(active&&e.key==='Escape'&&!document.querySelector('dialog[open]'))cancel()
 })
 document.querySelector('#contents').addEventListener('beforetoggle',e=>{
   if(e.newState==='open'&&active&&mode!=='idle'&&mode!=='proof')reset()
 })
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(mode!=='proof')reset()}
   else if(active)wake()
 })
 addEventListener('pagehide',()=>reset())
 window.mirrorScene(current===7)

  function postcard(portrait,partner,cached){
    // 换搭档时复用导出画布，避免 iOS 短时间不断申请 6.7 MB 像素缓存。
    const canvas=cached||document.createElement('canvas');
    if(!cached){canvas.width=1500;canvas.height=1120}
    const c=canvas.getContext('2d');
    c.textAlign='start'
    const rect=(x,y,w,h,r,color,l=0)=>{
      c.beginPath()
      if(c.roundRect)c.roundRect(x,y,w,h,r)
      else{
       c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r)
       c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()
      }
      if(l){c.strokeStyle=color;c.lineWidth=l;c.stroke()}
      else{c.fillStyle=color;c.fill()}
    };
    function flower(x,y,r,angle){
      c.save();c.translate(x,y);c.rotate(angle);
      c.fillStyle='#fffbe7';c.shadowColor='#84501d4f';c.shadowBlur=9;c.shadowOffsetY=4;
      for(let i=0;i<9;i++){
        c.rotate(2*Math.PI/9);c.beginPath();
        c.ellipse(0,-r*.52,r*.225,r*.48,0,0,2*Math.PI);c.fill();
      }
      const center=c.createRadialGradient(-r*.1,-r*.14,0,0,0,r*.34);center.addColorStop(0,'#ffea81');center.addColorStop(.64,'#ffc439');center.addColorStop(1,'#e8911b');c.fillStyle=center;c.beginPath();c.arc(0,0,r*.33,0,2*Math.PI);c.fill();c.restore();
    }
    const gold='#ba7732',green='#153e33',cream='#ffefbf';
    c.fillStyle='#fff6dc';c.fillRect(0,0,1500,1120);
    rect(22,22,1456,1076,39,gold,4);rect(32,32,1436,1056,31,gold,1);
    c.save();
    rect(55,55,1390,808,22,green);c.clip();
    c.drawImage(backdrop,32,55,1436,808);
    function drawPersona(n,x,y,h){
      const img=cast[n],w=h*img.naturalWidth/img.naturalHeight;
      c.save();
      c.shadowColor='#091e27a0';c.shadowBlur=20;c.shadowOffsetY=11;
      c.drawImage(img,x-w/2,y-h,w,h);
      c.restore();
    }
    {
      c.save();c.translate(562,457);
      for(const [r,fill] of [[361,gold],[354,cream],[341,green],[335,cream]]){
        c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fillStyle=fill;c.fill();
      }
      c.clip()
      c.drawImage(portrait,-335,-335,670,670)
      c.restore()
      const buddy=cast[partner]
      const height=Math.min(734,482*buddy.naturalHeight/buddy.naturalWidth)
      drawPersona(partner,1164,827,height)
    }
    [[86,797,111],[224,824,87],[315,850,57],[382,822,30],[1220,863,53],[1401,768,88],[1300,837,71],[1436,842,69],[85,640,44]]
      .forEach(([x,y,r],i)=>flower(x,y,r,i));
    c.restore();
    rect(55,55,1390,808,22,gold,4);
    c.fillStyle=green;c.font='bold 69px Wonder, "PingFang SC", sans-serif';
    c.fillText('微笑魔法相机',90,966);
    c.fillStyle=gold;c.font='bold 32px "PingFang SC",sans-serif';
    c.fillText('森林谜影   ✦   和'+people[partner][0]+'的合影',92,1039);
    c.textAlign='right';
    c.fillStyle=green;c.font='bold 42px "PingFang SC",sans-serif';
    c.fillText(['笑一笑，星星亮了。','笑一笑，花儿开了。','笑一笑，极光来了。'][theme],1213,967);
    c.fillStyle=gold;c.font='bold 31px Georgia,serif';
    const date=new Date();
    c.fillText([date.getFullYear(),date.getMonth()+1,date.getDate()].map(x=>String(x).padStart(2,'0')).join('  .  '),1198,1031);
    rect(1257,887,164,164,82,green);rect(1264,894,150,150,75,cream,3);
    flower(1339,969,62,.5);
    return canvas;
  }
})();
