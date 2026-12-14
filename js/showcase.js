(function(){
'use strict'
const TAU=Math.PI*2, sin=Math.sin,cos=Math.cos, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), ease=x=>(x=clamp(x),x*x*(3-2*x))
const labels={3:'精灵漱口杯，轻点旋转一周',5:'刷牙计时沙漏，轻点翻转',10:'森林探险盲盒，轻点抽取精灵',21:'便携保温杯，轻点开合杯盖'}
window.makeDisplay=function(el,{pic=window.pic,chord=()=>{}}={}){
 const T=window.THREE,reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let renderer,scene,cam,rig,plinth,contact,canvas,failed=false,now=0,raf=0,active=null,gesture=null,angle=0,tilt=0,speed=0,previous=0,elapsed=0,hold=0,observer
 const characters=[],prints=[],items=new Map()
 const V=(...v)=>new T.Vector3(...v)
 function group(parent,x=0,y=0,z=0){let m=new T.Group();parent.add(m);m.position.set(x,y,z);return m}
 function mat(color,roughness=.36,metalness=.02,extra={}){
  return new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.47,...extra})
 }
 function mesh(parent,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o
 }
 function texture(w,h,draw,dynamic=false){
  const c=document.createElement('canvas');const density=w>1999?.6875:1;c.width=w*density;c.height=h*density
  const g=c.getContext('2d'), t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  const paint=()=>{g.save();g.scale(density,density);draw(g,w,h);g.restore();t.needsUpdate=true}
  paint();if(dynamic)prints.push(paint);return t
 }
 // Cylindrical projection with its seam at the back. The vertical coordinate
 // follows actual height so a rounded shoulder does not stretch the print.
 function turn(parent,profile,m,y=0,range=null,segments=96){
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments,-Math.PI)
  const a=g.attributes.position,uv=g.attributes.uv,tint=[]
  for(let i=0;i<a.count;i++){
   if(range)uv.setY(i,i%profile.length>range[2]?1:clamp((a.getY(i)-range[0])/(range[1]-range[0])))
   const k=profile[i%profile.length][2]??1;tint.push(k,k,k)
  }
  if(m.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  return mesh(parent,g,m,0,y)
 }
 function ring(parent,r,t,y,m){
  let o=mesh(parent,new T.TorusGeometry(r,t,12,88),m,0,y);o.rotation.x=-Math.PI/2;return o
 }
 function disc(p,r,h,y,m){return mesh(p,new T.CylinderGeometry(r,r,h,80),m,0,y)}
 function orb(p,x,y,z,a,b,c,m){
  const o=mesh(p,new T.SphereGeometry(1,40,24),m,x,y,z);o.scale.set(a,b,c);return o
 }
 function pipe(parent,points,r,m,closed=false){
  return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a)),closed),64,r,20,closed),m)
 }
 function rect(parent,w,h,d,r,m,x=0,y=0,z=0,b=.012){
  const a=w/2-b,l=h/2-b,s=new T.Shape();r=Math.min(r,a,l)
  s.moveTo(-a+r,-l);s.lineTo(a-r,-l);s.quadraticCurveTo(a,-l,a,-l+r);s.lineTo(a,l-r)
  s.quadraticCurveTo(a,l,a-r,l);s.lineTo(-a+r,l);s.quadraticCurveTo(-a,l,-a,l-r)
  s.lineTo(-a,-l+r);s.quadraticCurveTo(-a,-l,-a+r,-l)
  const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:7})
  g.translate(0,0,-d/2+b)
  const uv=g.attributes.uv,p=g.attributes.position
  for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5)
  return mesh(parent,g,m,x,y,z)
 }
 const ink='#23526a',mint='#6fc7b7',gold='#eaae3b',paper='#fff9eb'
 function type(g,s,x,y,size,color=ink){
  g.save();g.fillStyle=color;g.font='900 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle'
  g.strokeStyle=color;g.lineJoin='round';g.lineWidth=size*.031;g.strokeText(s,x,y);g.fillText(s,x,y);g.restore()
 }
 function star(g,x,y,r,c=gold){
  g.beginPath();for(let i=0;i<8;i++){let k=i%2?.3:1;g.lineTo(x+sin(i*TAU/8)*r*k,y+cos(i*TAU/8)*r*k)}
  g.closePath();g.fillStyle=c;g.fill()
 }
 function hero(g,n,x,y,h,scale=1){
  const im=characters[n];if(!im?.naturalWidth)return
  let w=h*im.naturalWidth/im.naturalHeight*scale
  g.save();g.shadowColor='#17364f51';g.shadowOffsetY=h*.022;g.shadowBlur=h*.019
  g.drawImage(im,x-w/2,y-h/2,w,h);g.restore()
 }
 function team(g,x,y,w,h,wide=false){
  const seq=[[0,-.376,.03,.84],[1,-.195,-.06,.84],[4,.38,.034,.84],[3,.19,-.088,.91],[2,0,.177,.728]]
  for(let [n,u,v,s] of seq)hero(g,n,x+u*w,y+v*h,h*s,(wide&&Math.abs(u)>.35?1.47:1.08)*w/h*.522)
 }
 function tooth(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s/100,s/100)
  g.strokeStyle=ink;g.lineWidth=3;g.fillStyle='#fffdf6';g.beginPath();g.moveTo(0,-29)
  g.bezierCurveTo(-38,-70,-67,9,-36,30);g.bezierCurveTo(-18,46,22,45,36,30);g.bezierCurveTo(67,9,38,-70,0,-29);g.closePath();g.fill();g.stroke()
  for(let i of [-1,1]){
   g.fillStyle=ink;g.beginPath();g.ellipse(i*18,5,7,9,0,0,TAU);g.fill()
   g.fillStyle='#fff';g.beginPath();g.arc(i*18-2,2,3,0,TAU);g.fill()
   g.fillStyle='#ffa879';g.beginPath();g.ellipse(i*29,17,6,3,0,0,TAU);g.fill()
  }
  g.beginPath();g.arc(0,11,6,.27,2.86);g.stroke();g.restore()
 }
 function cupArt(bottle){
  return texture(3072,1024,(g,w,h)=>{
   g.fillStyle=paper;g.fillRect(0,0,w,h)
   const a=bottle?1040:958
   team(g,w/2,bottle?585:557,a,bottle?420:476,true)
   type(g,'牙牙精灵',w/2,bottle?261:202,bottle?97:83,bottle?'#0c8594':ink)
   if(bottle)for(let sign of [-1,1])for(let i of [0,1]){
    g.save();g.translate(w/2+sign*(229+20*i),266+i*27);g.rotate(sign*(.47+i*.57))
    g.fillStyle=gold;g.beginPath();g.roundRect(-6,-19,12,37,6);g.fill();g.restore()
   }
   for(let x of [0,w]){
    tooth(g,x,464,244);type(g,'YAYA   ·   FOREST',x,640,42,'#407d7c')
    for(let s of [-1,1]){star(g,x+184*s,400,26);star(g,x+225*s,465,14,mint)}
   }
   for(let i of [1,3]){star(g,w*i/4,472,25,mint);star(g,w*i/4+51,432,15)}
  },true)
 }
 function mug(root){
  const base=mat('#80d6c9',.28),handle=mat('#83caf2',.24)
  turn(root,[[0,.025],[.67,.025],[.73,.03],[.8,.05],[.858,.09],[.905,.15],[.943,.24],[.95,.283],[.938,.293],[0,.293]],base)
  ring(root,.935,.009,.298,mat('#609688'))
  turn(root,[[0,.3],[.926,.3],[.95,.307],[.962,.333],[.982,.47],[1,.72],[.998,1.09],[.981,1.48],[.944,1.9],[.894,2.159],[.885,2.186],[.87,2.196],[.834,2.2],[.814,2.19],[.805,2.165],[.805,2.12,.9],[.836,1.89,.7],[.875,1.43,.56],[.894,.76,.39],[.875,.55,.34],[.84,.46,.32],[.78,.414,.32],[.7,.402,.37],[0,.4,.45]],mat('white',.27,.01,{map:cupArt(false),vertexColors:true}),0,[.3,2.2,12],144)
  pipe(root,[[.88,1.89,0],[1.10,1.918,0],[1.31,1.884,0],[1.473,1.75,0],[1.55,1.538,0],[1.55,1.242,0],[1.47,1.014,0],[1.31,.849,0],[1.135,.791,0],[.947,.779,0]],.103,handle)
  let spin=-2
  return {height:2.2,r:1.67,foot:1.09,yaw:-.042,act(){spin=now},draw(){let t=clamp((now-spin)/1.48);root.rotation.y=TAU*ease(t);root.position.y=.092*sin(t*Math.PI);root.rotation.z=.077*sin(t*TAU)}}
 }
 function flask(root){
  const body=mat(paper,.39),lid=mat('#6dcab0',.31),trim=mat('#8addc1',.28),rubber=mat('#389c87'),dark=mat('#235c56'),blue=mat('#6cbce9',.45)
  turn(root,[[0,0],[.67,0],[.754,.016],[.819,.046],[.87,.094],[.9,.156],[.914,.224],[.914,.253],[.901,.26],[0,.26]],body)
  ring(root,.904,.009,.26,mat('#dbd4bf'))
  turn(root,[[0,.262],[.905,.262],[.917,.272],[.938,.451],[.944,.78],[.928,1.35],[.899,1.92],[.851,2.19],[.787,2.384],[.762,2.397],[0,2.398]],mat('white',.36,.01,{map:cupArt(true)}),0,[.26,2.4],144)
  disc(root,.755,.035,2.404,dark)
  turn(root,[[0,2.42],[.786,2.42],[.797,2.432],[.797,2.53],[.782,2.687],[.749,2.828],[.724,2.86],[.641,2.87],[.618,2.929],[.561,2.973],[.49,2.994],[0,2.994]],lid)
  disc(root,.47,.014,2.998,rubber);disc(root,.435,.016,3.005,trim)
  rect(root,.45,.491,.145,.21,rubber,0,2.79,.769,.036)
  rect(root,.42,.464,.14,.19,trim,0,2.804,.79,.026)
  rect(root,.362,.392,.127,.167,dark,0,2.808,.835,.022)
  rect(root,.34,.372,.126,.156,mat('#cdf3c7',.26),0,2.821,.867,.037)
  const hinge=disc(root,.079,.55,3.01,lid);hinge.rotation.z=Math.PI/2;hinge.position.z=-.494
  const pivot=group(root,0,3.012,-.494),cover=group(pivot,0,0,.494)
  turn(cover,[[0,.362,.56],[.19,.36,.59],[.307,.334,.73],[.39,.304,.86],[.445,.254],[.481,.191],[.498,.016],[.51,0],[.54,.002],[.558,.018],[.56,.109],[.54,.225],[.491,.291],[.42,.36],[.309,.398],[.186,.415],[0,.421]],mat('#6dcab0',.31,.01,{vertexColors:true}))
  rect(cover,.238,.084,.129,.036,lid,0,.037,.56)
  const straw=group(root,0,3,.14),frost=mat('#d4f9fb',.24,.01,{transparent:true,opacity:.78,side:T.DoubleSide})
  turn(straw,[[.105,0],[.104,.409],[.102,.425],[.09,.431],[.084,.412],[.084,.04]],frost)
  ring(straw,.095,.009,.42,mat('#e8fcff'));disc(straw,.082,.366,.187,mat('#79c0bd',.42))
  const loop=group(root,.801,2.611,0)
  loop.rotation.y=-.375
  const band=pipe(loop,[[0,0,0],[.17,-.38,0],[.255,-.955,0],[.342,-1.225,0],[.514,-1.284,0],[.643,-1.176,0],[.606,-.954,0],[.24,-.328,0]],.056,blue,true)
  band.scale.set(.91,1,1.78)
  for(let [x,r,m] of [[0,.154,blue],[.049,.127,mat('#4f92bd')],[.075,.109,body]])orb(loop,x+.024,0,.045,.056,r,r,m)
  let openness=1,target=1
  return {height:4.13,r:1.69,foot:1.1,yaw:-.149,act(){target=1-target},draw(dt){
   openness+=clamp(target-openness,-dt*1.58,dt*1.58)
   pivot.rotation.x=-2.25*ease(openness)
   straw.scale.y=.535+.465*ease(openness);straw.rotation.z=.218*ease(openness)
   loop.rotation.z=.024*sin(now*2.6)+.073*sin(openness*TAU)
  }}
 }
 function hourglass(root){
  const shell=group(root,0,2),base=mat('#7bd1c0'),rim=mat('#adcfc0')
  const decal=texture(2048,320,(g,w,h)=>{
   g.fillStyle=paper;g.fillRect(0,0,w,h);type(g,'2 MIN',w/2-63,160,72,'#a3875b');tooth(g,w/2+126,151,133)
  })
  for(const i of [1,-1]){
   const end=group(shell,0,-2*i)
   if(i<0)end.rotation.x=Math.PI
   turn(end,[[0,0],[.481,0],[.541,.012],[.591,.04],[.613,.071],[.604,.085],[0,.085]],base)
   turn(end,[[0,.083],[.593,.083],[.62,.093],[.644,.144],[.666,.25],[.669,.371],[.652,.516],[.619,.617],[.602,.642],[.571,.649],[.543,.642],[.535,.581],[0,.581]],i===1?mat('white',.42,.014,{map:decal}):mat(paper,.4),0,[.084,.648])
   disc(end,.532,.018,.64,rim);ring(end,.548,.009,.639,mat('#73968b'))
  }
  // Glass edge tint and two studio strip lights. No framebuffer copy is
  // needed, so transparent compositing also works on mobile Safari.
  function glass(strength){
   return new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{power:{value:strength}},
    vertexShader:'varying vec3 N; varying vec3 V; void main(){vec4 p=modelViewMatrix*vec4(position,1.0);N=normalMatrix*normal;V=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader:`varying vec3 N; varying vec3 V; uniform float power;
    void main(){
      vec3 n=normalize(N),v=normalize(V); float f=pow(1.-max(dot(n,v),0.),2.);
      vec3 r=reflect(-v,n);
      float left=1.-smoothstep(.075,.18,abs(r.x+.76));
      float right=1.-smoothstep(.018,.06,abs(r.x-.56));
      float bands=(left*.7+right*.52)*smoothstep(-.75,.25,r.y)*(1.-smoothstep(.68,.94,r.y));
      float edge=smoothstep(.11,.6,f);float light=pow(max(0.,dot(r,normalize(vec3(-.8,.5,.65)))),28.);
      vec3 c=mix(vec3(.65,.91,.94),vec3(.12,.35,.36),edge);
      gl_FragColor=vec4(mix(c,vec3(1.),clamp(bands*2.+light,0.,1.)),clamp((.054+f*.76+bands+light*.77)*power,0.,.95));
      #include <colorspace_fragment>
    }`})
  }
  const cylinder=turn(shell,[[.555,-1.39],[.555,1.39]],glass(.57));cylinder.renderOrder=3
  const chamber=[[.048,0],[.056,.087],[.089,.156],[.198,.266],[.314,.413],[.398,.574],[.428,.688],[.438,.828],[.438,1.1],[.426,1.226],[.391,1.305],[.331,1.376],[0,1.398]]
  const inner=turn(shell,[...chamber.slice(1).reverse().map(([r,y])=>[r,-y]),...chamber],glass(.94));inner.renderOrder=2
  const dust=texture(192,192,(g,w,h)=>{
   g.fillStyle='#fbd06b';g.fillRect(0,0,w,h)
   for(let i=0;i<17500;i++){g.fillStyle=i%3?'#fff4a562':'#aa6e1c4f';g.fillRect(Math.random()*w,Math.random()*h,1,1)}
  })
  const sand=mat('#fff5d3',.94,0,{map:dust,side:T.DoubleSide})
  const grains=group(root,0,2), upper=group(grains), lower=group(grains)
  let top,bottom,tick=-1,ratio=.61,flip=-2,roll=0,last=0
  const line=disc(grains,.011,1,0,sand),flurry=new Float32Array(48*3),geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(flurry,3))
  const dots=new T.Points(geo,new T.PointsMaterial({color:'#e9ac33',size:.016}));dots.frustumCulled=false;grains.add(dots)
  function drawVolumes(q){
   if(top){upper.remove(top);lower.remove(bottom);top.geometry.dispose();bottom.geometry.dispose()}
   const fill=.072+.92*(.48*q+.52*Math.pow(q,.32))
   const contour=chamber.filter(v=>v[1]<fill).map(([r,h])=>[r-.014,h])
   let k=contour.length, [a,b]=chamber[k-1],[c,d]=chamber[k],radius=a+(c-a)*(fill-b)/(d-b)-.015
   top=turn(upper,[[0,0],...contour,[radius,fill],[radius*.67,fill+.012],[radius*.32,fill-.011],[0,fill-.053]],sand,0,null,48)
   top.visible=q>.001
   const h=-1.276+.527*(1-q),peak=Math.min(.21,.99*(1-q))
   bottom=turn(lower,[[0,-1.377],[.289,-1.373],[.365,-1.301],[.398,Math.min(-1.23,h-.005)],[.418,h],[.225,h+.43*peak],[.035,h+.976*peak],[0,h+peak]],sand,0,null,48)
   bottom.visible=q<.994
   line.scale.y=-(h+peak);line.position.y=(h+peak)/2;line.visible=dots.visible=q>.001
  }
  return {height:4,r:1.42,foot:.865,yaw:-.076,act(){if(now-flip>.92){flip=now;last=roll}},draw(dt){
   let t=clamp((now-flip)/.91)
   if(t<1){roll=last+Math.PI*ease(t);shell.rotation.z=roll;grains.rotation.z=roll-last;root.position.y=.142*sin(t*Math.PI)}
   else {
    if(flip>-1){roll=last+Math.PI;shell.rotation.z=roll;grains.rotation.z=0;ratio=1-ratio;flip=-2;root.position.y=0;tick=-1}
    ratio=clamp(ratio-dt/120)
   }
   const step=Math.round(ratio*960)
   if(step!==tick){drawVolumes(ratio);tick=step}
   for(let i=0;i<48;i++){const p=(i/48+now*2.34)%1;flurry[i*3]=.022*p*sin(9*i+p);flurry[i*3+1]=-line.scale.y*p*p;flurry[i*3+2]=.02*p*cos(32*i)}
   geo.attributes.position.needsUpdate=true
  }}
 }
 function printPanel(side){
  return texture(640,896,(g,w,h)=>{
   g.fillStyle=paper;g.fillRect(0,0,w,h)
   for(let i of [0,1]){
    g.save();if(i){g.translate(w,h);g.rotate(Math.PI)}
    g.fillStyle=mint;g.fillRect(0,0,w,38)
    g.fillStyle='#6badd6';g.beginPath();g.moveTo(0,38);g.lineTo(173,38);g.lineTo(142,63);g.lineTo(0,63);g.fill()
    g.beginPath();g.moveTo(0,79);g.lineTo(150,79);g.lineTo(177,57);g.lineTo(w,57);g.lineWidth=6;g.strokeStyle=mint;g.stroke();g.restore()
   }
   if(side===0){
    type(g,'牙牙精灵',320,217,111);type(g,'森林探险系列盲盒',320,315,43)
    g.strokeStyle=ink;g.lineWidth=3;g.beginPath();g.roundRect(550,85,61,55,10);g.stroke()
    type(g,'BLIND',581,101,15);type(g,'BOX',581,124,15)
    team(g,320,570,596,329)
   }else if(side===1){
    type(g,'FOREST  ·  05',320,162,44);hero(g,3,320,476,486)
    for(let i of [-1,1]){star(g,320+202*i,398,27);star(g,320+173*i,574,16,mint)}
    type(g,'壮牙牙',320,782,32)
   }else{
    type(g,side===2?'牙牙精灵':'探险小分队',320,158,52)
    for(let i=0;i<6;i++){
     const x=172+i%2*294,y=308+193*Math.floor(i/2)
     if(i===5)tooth(g,x,y,124);else hero(g,i,x,y,154)
    }
    type(g,'Y A Y A    ·    F O R E S T',320,802,22)
   }
  },true)
 }
 function box(root){
  const core=mat('#dbc79c'),ivory=mat(paper,.65),dark=mat('#b6a07e')
  for(let i=0;i<4;i++){
   const f=group(root);f.rotation.y=i*Math.PI/2
   rect(f,1.88,2.627,.044,.016,[mat('white',.57,0,{map:printPanel(i)}),ivory],0,1.317,.918,.006)
   rect(f,1.805,2.6,.012,.01,core,0,1.308,.893,.003)
  }
  const hinge=group(root,0,2.625,-.909)
  const top=texture(512,512,(g,w,h)=>{
   g.fillStyle=paper;g.fillRect(0,0,w,h);g.strokeStyle='#b3ddce';g.lineWidth=10;g.strokeRect(29,29,454,454);tooth(g,256,215,189);type(g,'牙牙精灵',256,364,44)
  })
  const cap=rect(hinge,1.874,1.845,.041,.039,[mat('white',.55,0,{map:top}),ivory],0,.021,.92,.008);cap.rotation.x=-Math.PI/2
  const innerArt=texture(512,512,(g,w,h)=>{
   g.fillStyle='#7acbbb';g.fillRect(0,0,w,h)
   for(let i=0;i<32;i++){
    const x=43+106*(i%5), y=23+91*Math.floor(i/5)
    star(g,x+(i%2)*18,y,[10,18,14][i%3],i%4?'#b4e3d4':'#ffe5a7')
   }
  })
  rect(hinge,1.856,1.833,.01,.026,mat('white',.6,0,{map:innerArt}),0,-.003,.92,.004).rotation.x=Math.PI/2
  const floor=rect(root,1.82,1.82,.04,.02,dark,0,.024);floor.rotation.x=Math.PI/2
  const gift=group(root,0,1.55),card=group(gift)
  const art=[]
  for(let n=0;n<5;n++){
   const t=texture(480,640,g=>{
    g.clearRect(0,0,480,640);hero(g,n,240,320,621)
   },true)
   const sticker=mesh(card,new T.PlaneGeometry(1.327,1.77),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.28,side:T.DoubleSide}))
   sticker.visible=false;art.push(sticker)
  }
  const stars=[]
  for(let i=0;i<9;i++){
   let m=mesh(gift,new T.OctahedronGeometry(.061),mat([gold,mint,'#ffb295'][i%3],.28,.2))
   m.scale.y=1.62;stars.push(m)
  }
  let start=-12,pick=Math.floor(Math.random()*5)
  return {height:2.666,r:1.738,foot:1.46,yaw:.365,act(){
   if(now-start<.83)return
   start=now;pick=(pick+1+Math.floor(Math.random()*4))%5
   art.forEach((m,i)=>m.visible=i===pick)
  },draw(dt,yaw){
   const t=now-start,open=ease(t/.58)-ease((t-3.61)/.52),rise=ease((t-.26)/.612)-ease((t-3.08)/.652)
   hinge.rotation.x=-1.941*open
   gift.visible=rise>0;gift.position.y=1.53+2.065*rise+.055*sin(t*5);gift.scale.setScalar(.72+rise*.28)
   card.rotation.y=-yaw;card.rotation.z=.054*sin(t*4)
   for(let i=0;i<stars.length;i++){
    let a=i*2.4+t*.56
    stars[i].position.set(cos(a)*1.03,.941*sin(a),.083*cos(i*6));stars[i].rotation.y=t*3
   }
   return 1.952*(ease(t/.74)-ease((t-3.24)/.86))
  }}
 }
 function softShadow(p,w,stops,y){
  const map=texture(256,256,g=>{
   const grad=g.createRadialGradient(128,128,0,128,128,127)
   for(let [x,a] of stops)grad.addColorStop(x,'rgba(60,42,18,'+a+')')
   g.fillStyle=grad;g.fillRect(0,0,256,256)
  })
  const m=mesh(p,new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),0,y)
  m.rotation.x=-Math.PI/2;return m
 }
 function buildStand(){
  plinth=group(scene)
  softShadow(plinth,2.92,[[0,.43],[.58,.34],[.76,.11],[1,0]],-.154)
  turn(plinth,[[0,-.15],[.913,-.15],[.953,-.141],[.981,-.122],[.995,-.094],[.995,-.053],[0,-.053]],mat('#5eb3a0',.36,.13))
  turn(plinth,[[0,-.069],[.99,-.069],[1,-.054],[1,-.03],[.98,-.008],[.953,0],[0,0]],mat('#fff0ca',.53))
  ring(plinth,.994,.009,-.068,mat('#eec05d',.26,.52));ring(plinth,.887,.005,.001,mat('#d5a44e',.39,.32))
  contact=softShadow(scene,2.6,[[0,.58],[.45,.46],[.62,.19],[.81,.06],[1,0]],.016)
 }
 function init(){
  if(renderer)return true
  if(!T||failed)return false
  try{
   canvas=document.createElement('canvas');canvas.className='showcase-canvas';canvas.tabIndex=0;canvas.setAttribute('role','button')
   const opts={alpha:true,antialias:true,powerPreference:'low-power'}
   const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts)
   if(!context)throw Error('WebGL unavailable')
   renderer=new T.WebGLRenderer({canvas,context,...opts})
   scene=new T.Scene();cam=new T.OrthographicCamera(-2,2,2,-2,.05,38)
   const studio=texture(384,192,(g,w,h)=>{
    const c=g.createLinearGradient(0,0,0,h)
    ;['#fffef9','#e8f2fb','#655f53','#eee1c0'].forEach((s,i)=>c.addColorStop([0,.42,.68,1][i],s))
    g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(38,0,68,127);g.fillRect(171,22,17,111);g.fillRect(311,10,25,119)
   })
   studio.mapping=T.EquirectangularReflectionMapping;scene.environment=studio
   scene.add(new T.HemisphereLight(0xfffbf1,0xe0c8a4,1.192))
   for(let [x,y,z,col,power] of [[-4,6,3.5,0xfff5e2,1.671],[3,4,-4,0xe2faff,1.677],[3,1,5,0xe9f7ff,.595]]){
    const l=new T.DirectionalLight(col,power);l.position.set(x,y,z);scene.add(l)
   }
   rig=group(scene);buildStand()
   const ready=[]
   for(let i=0;i<5;i++){
    const img=new Image();characters.push(img);img.src=pic('c'+i);ready.push(img.decode())
   }
   Promise.allSettled(ready).then(()=>prints.forEach(p=>p()))
   el.appendChild(canvas)
   observer=new ResizeObserver(resize);observer.observe(el)
   canvas.addEventListener('pointerdown',e=>{
    if(gesture||!active||e.button!==0)return
    gesture={x:e.clientX,y:e.clientY,start:e.clientX,tilt,id:e.pointerId,t:e.timeStamp,moved:false}
    speed=0;hold=now+2;canvas.setPointerCapture(e.pointerId)
   })
   canvas.addEventListener('pointermove',e=>{
    if(gesture?.id!==e.pointerId)return
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,delta=dx*5.45/canvas.clientWidth
    if(Math.abs(e.clientX-gesture.start)+Math.abs(dy)>5)gesture.moved=true
    angle+=delta;tilt=clamp(gesture.tilt+dy*.0039,-.14,.31)
    speed=clamp(delta*1000/Math.max(12,e.timeStamp-gesture.t),-7,7);gesture.x=e.clientX;gesture.t=e.timeStamp
   })
   function up(e){
    if(gesture?.id!==e.pointerId)return
    const tap=!gesture.moved&&e.type==='pointerup'
    if(e.timeStamp-gesture.t>92||tap)speed=0
    hold=now+2.3;gesture=null;if(tap)action()
   }
   for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,up)
   canvas.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();action()}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();angle+=e.key==='ArrowLeft'?-.28:.28;hold=now+3}
   })
   document.addEventListener('visibilitychange',()=>{if(active){cancelAnimationFrame(raf);previous=0;if(!document.hidden)raf=requestAnimationFrame(frame)}})
   return true
  }catch(e){failed=true;renderer?.dispose();renderer=null;return false}
 }
 function resize(){
  if(!active)return
  const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return
  renderer.setPixelRatio(Math.min(matchMedia('(pointer:coarse)').matches?1.45:2.25,window.devicePixelRatio||1));renderer.setSize(w,h,false)
 }
 function frame(stamp){
  if(!active)return
  const dt=previous?clamp((stamp-previous)/1000,0,.064):0
  now+=dt;previous=stamp;elapsed+=dt
  if(!gesture){
   angle+=speed*dt;speed*=Math.exp(-dt*5.2)
   if(now>hold){tilt*=Math.exp(-dt*2.3);if(!reduced.matches&&!document.body.classList.contains("calm"))angle+=dt*.113*cos(elapsed*.495)}
  }
  const a=active,bonus=a.draw(dt,angle)||0,high=a.height+bonus,hover=reduced.matches||document.body.classList.contains("calm")?0:.019*sin(now*2.2)
  rig.rotation.y=angle;rig.position.y=.064+hover
  contact.material.opacity=.95-hover*3-a.root.position.y*2
  const aspect=canvas.width/canvas.height||1,pitch=.165+tilt
  const margin=.22+a.r*sin(pitch),span=Math.max(high*cos(pitch)+margin+.31+a.r*.88*sin(pitch),a.r*2.16/aspect)
  const center=(high-.127)*.5+.052
  cam.left=-span*.5*aspect;cam.right=-cam.left;cam.top=span*.5;cam.bottom=-cam.top
  cam.position.set(0,center+10*sin(pitch),10*cos(pitch));cam.lookAt(0,center,0);cam.updateProjectionMatrix()
  renderer.render(scene,cam);raf=requestAnimationFrame(frame)
 }
 function supports(n){return !!T&&!failed&&Object.hasOwn(labels,n)}
 function hide(){
  cancelAnimationFrame(raf);gesture=null;active=null
  if(canvas)canvas.hidden=true
 }
 function show(n){
  n=+n;hide()
  if(!supports(n)||!init())return false
  try{
   if(!items.has(n)){
    const root=group(rig),make={3:mug,5:hourglass,10:box,21:flask}[n]
    items.set(n,{root,...make(root)})
   }
   active=items.get(n);items.forEach(o=>o.root.visible=o===active)
   plinth.scale.set(active.r,1,active.r);contact.scale.set(active.foot,active.foot,1)
   canvas.hidden=false;canvas.setAttribute('aria-label',labels[n]+'，拖动或按方向键转动')
   previous=elapsed=speed=tilt=0;angle=active.yaw;hold=now+.55
   resize();frame(performance.now());return true
  }catch(e){hide();failed=true;console.warn('商品预览无法加载',e);return false}
 }
 function action(){if(!active)return;active.act();hold=now+1.8;chord([7,12,16])}
 return {supports,show,hide,action}
}
})()

