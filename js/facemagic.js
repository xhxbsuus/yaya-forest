/* 森林谜影 · 微笑魔法镜。只绘制当前帧，不保留关键点或相机画面。
 * 纹理在小画布上绘制一次。所有动态位置由局部坐标、秒数与笑容强度决定。 */
;(() => {
  'use strict'
  const {sin,cos,PI,min,max,hypot} = Math
  const TAU=2*PI, mix=(a,b,t)=>a+(b-a)*t
  function ease(x,a=0,b=1) {
    const f=min(1,max(0,(x-a)/(b-a)))
    return f*f*(3-2*f)
  }
  const skins=[
    {light:'#fff5b6', glow:'#ffb02c', edge:'#ee7c1a', spark:'#87edff', blush:'#ff8759', jewel:'star'},
    {light:'#fff8d5', glow:'#ff98ad', edge:'#d45371', spark:'#70f3cd', blush:'#ff516e', jewel:'rose'},
    {light:'#ddffff', glow:'#55edff', edge:'#6646db', spark:'#ff9cec', blush:'#c66aff', jewel:'gem'}
  ]
  function shade(g,...inks) {
    inks.forEach((v,i)=>g.addColorStop(i/(inks.length-1),v))
    return g
  }
  const tiles=new Map()
  function tile(key) {
    if (tiles.has(key)) return tiles.get(key)
    const img=document.createElement('canvas')
    const w=img.width=img.height=key.startsWith('#')?96:256
    const c=img.getContext('2d')
    c.translate(w/2,w/2)
    c.scale(w/224,w/224)
    c.lineCap=c.lineJoin='round'
    const path=(d,fill,line,weight=2)=>{
      const p=new Path2D(d)
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(line){c.lineWidth=weight;c.strokeStyle=line;c.stroke(p)}
    }
    const grad=(x,y,u,v,...inks)=>shade(c.createLinearGradient(x,y,u,v),...inks)
    const globe=(x,y,r,...inks)=>shade(c.createRadialGradient(x,y,0,x,y,r),...inks)
    const oval=(x,y,rx,ry,color,angle=0)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill()
    }
    if (key.startsWith('#')) {
      oval(0,0,111,111,globe(0,0,111,key,key+'ac',key+'41',key+'0e',key+'00'))
    } else if(key==='flash') {
      path('M0 -110 Q4 -12 12 -10 Q22 -5 84 0 Q22 5 12 10 Q4 12 0 110 Q-4 12 -12 10 Q-22 5 -84 0 Q-22 -5 -12 -10 Q-4 -12 0 -110Z','#ffffff')
      oval(0,0,34,34,globe(0,0,34,'#ffffff','#ffffffbd','#ffffff00'))
    } else if(key==='star') {
      const edge='M-12 -89 Q0 -108 12 -89 L35 -47 L82 -39 Q106 -35 90 -17 L57 17 L64 67 Q67 88 46 81 L0 59 L-46 81 Q-67 88 -64 67 L-57 17 L-90 -17 Q-106 -35 -82 -39 L-35 -47Z'
      c.save();c.translate(0,8);path(edge,'#bc5617','#fff1ae',5);c.restore()
      path(edge,grad(-30,-76,22,74,'#ffffdf','#ffdf5a','#ffb02c','#ed7012'),'#fff8be',5)
      path('M-82 -29 L-28 -40 L-3 -85 L-14 -26Z','#fffdf1')
      path('M-52 66 L-41 8 L0 44 L43 12 L56 69 L0 47Z','#fff5a577')
      path('M0 44 L0 -15 L79 -30 L47 10Z','#fffac039')
      oval(-24,-24,12,6,'white',-.4)
    } else if(key==='pearl') {
      oval(0,0,96,96,globe(-32,-48,153,'#ffffff','#fffdea','#ffe4ae','#c98258','#ffefd1'))
      oval(-27,-35,33,22,'#ffffff',-.55)
    } else if(key==='rose'||key==='daisy') {
      const pink=key==='rose'
      const n=pink?5:7
      const inks=pink?['#fff3ec','#ff9db3','#fa4677','#b80950']:['#ffffff','#fffbea','#ffde91','#f78332']
      for(let i=0;i<n;i++){
        c.save();c.rotate(i*TAU/n)
        c.scale(pink?1:.73,1)
        path('M0 6 C-34 -11 -72 -76 -29 -94 Q-11 -102 0 -89 Q16 -106 33 -91 C66 -62 35 -11 0 6Z',grad(0,-99,8,4,...inks),'#fff7e6',3)
        path('M-38 -71 Q-15 -93 0 -81 Q-27 -82 -36 -46Z','#ffffffe6')
        path('M-5 -21 Q-20 -47 -22 -61 Q-11 -41 0 -38 L7 -71 Q9 -39 19 -56 L7 -17Z','#ffeba67f')
        oval(22,-72,7,4,'#ffffff',-.5)
        oval(19,-62,2.5,2.5,'#ffffff')
        c.restore()
      }
      for(let i=0;i<10;i++){
        c.rotate(TAU/10)
        oval(0,-30,4,5,'#ffee88')
      }
      oval(0,0,26,26,'#fff4ae')
      oval(0,0,23,23,globe(-8,-9,35,'#fffed7','#ffda37','#fb8010','#ffcb48'))
      oval(-7,-9,8,5,'#fff',-.5)
    } else if(key==='leaf') {
      path('M-98 30 Q-13 -107 100 -35 Q51 70 -98 30Z',grad(0,-58,13,34,'#f2ffa3','#7ee696','#29b999','#147d70'),'#f1ffc5',4)
      path('M-95 29 Q-45 4 84 -31 Q-46 13 -95 29','#e7ffb8')
      path('M-5 -6 Q18 -38 36 -39 Q12 -25 2 -6 M17 -11 Q40 3 55 -1 Q44 9 8 -7','#c1ffc7')
      oval(-13,-35,24,5,'#ffffffaa',-.36)
    } else if(key==='gem') {
      path('M0 -104 L52 -36 L60 22 L0 105 L-60 22 L-52 -36Z',grad(0,-104,19,98,'#faffff','#4feadc','#387bf2','#be73ef','#fff5ff'),'#fff',5)
      path('M0 -99 L-48 -35 L-23 -18Z M0 -99 L25 -19 L48 -34Z M-22 11 L21 10 L0 97Z','#e8ffff')
      path('M-47 -32 L-55 19 L-21 10 L-20 -20Z M23 11 L55 19 L0 97Z','#8769f9')
      path('M-55 19 L-22 10 L0 96Z M22 -17 L47 -32 L57 16Z','#ffb9f0')
      path('M0 -67 L21 -17 L0 58 L-21 -17Z',grad(0,-67,0,58,'#ffffff','#73f7ff','#4587fb','#f5fbff'),'#fcffff',3)
      path('M-47 -34 L-22 -17 L21 -17 L47 -34 M-55 19 L-13 8 M55 19 L13 8',null,'#efffff9e',3)
    } else if(key==='wing') {
      path('M-89 4 C-67 55 39 106 57 55 Q75 16 -22 -13Z',grad(-49,-19,32,70,'#8336cf','#ed8ce6','#fff8b1'),'#fff9d9',4)
      path('M-94 15 C-72 -39 57 -113 91 -83 C116 -59 61 73 -94 15Z',grad(-67,-20,85,-70,'#6257e9','#4adafb','#aaffee','#fff6ae'),'#f8ffff',4)
      path('M-91 13 Q-54 9 72 -72 Q-23 2 -91 13 M-93 13 Q19 14 75 -32 Q50 9 -93 13 M-93 13 Q-28 15 44 44 Q-30 23 -93 13','#ffffffdb')
      oval(58,-59,17,8,'#ffffff',-.45);oval(73,-35,6,6,'#fff')
      oval(35,48,10,9,'#fff5dd')
      oval(16,-3,5,5,'#fff')
    } else if(key==='tooth') {
      // 与夜灯页的小牙星座呼应。
      const outline='M0 -59 C-39 -98 -95 -68 -77 -14 C-69 10 -67 86 -41 88 C-20 91 -24 30 0 30 C24 30 20 91 41 88 C67 86 69 10 77 -14 C95 -68 39 -98 0 -59Z'
      path(outline,globe(-18,-40,125,'#ffffff','#fffdeb','#ffeb98','#ffa635'),'#fffbea',6)
      path('M-5 -62 Q-34 -60 -39 -99 Q-2 -97 -5 -62 M1 -61 Q5 -96 41 -102 Q38 -70 1 -61',grad(0,-100,5,-57,'#f0ffb7','#83db7c','#279c78'),'#ffffd3',3)
      path('M-48 -11 Q-38 -30 -25 -11 M25 -11 Q38 -30 48 -11 M-11 -6 Q0 10 11 -6',null,'#925326',6)
      oval(-44,3,11,6,'#ffa780');oval(44,3,11,6,'#ffa780')
      oval(-40,-54,16,6,'#fff',-.3)
    }
    tiles.set(key,img)
    return img
  }

  window.drawFaceMagic=function drawFaceMagic(c,{points,smile=0,energy=0,time=0,theme=0,seed=1}) {
    if (!points || points.length<68) return
    // 镜像后 42..47 在屏幕左边。所有长度按瞳距归一化，眼睛连线定旋转。
    function eye(i) {
      let x=0,y=0
      for(let k=i;k<i+6;k++){x+=points[k].x;y+=points[k].y}
      return [x/6,y/6]
    }
    const a=eye(42), b=eye(36)
    let dx=b[0]-a[0],dy=b[1]-a[1]
    const d=hypot(dx,dy)
    if (!(d>5 && d<1100)) return
    if(dx<0){dx=-dx;dy=-dy}
    const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2
    const ux=dx/d,uy=dy/d,scale=d/200
    const p=points.map(v=>({
      x:((v.x-cx)*ux+(v.y-cy)*uy)/scale,
      y:((v.y-cy)*ux-(v.x-cx)*uy)/scale
    }))
    const t=time, live=ease(smile,0,.94), won=ease(energy)
    const lift=live+(1-live)*.69*won
    const bloom=ease(lift,.05,.95), shimmer=.5+.5*sin(1.9*t)
    const ink=skins[theme]||skins[0]
    const phase=(seed%127)*.764
    const frontX=mix(p[27].x,(p[21].x+p[22].x)/2,.35)
    const browY=min(p[19].y,p[24].y,p[21].y,p[22].y)
    const top=browY-66+3*sin(t*1.42)
    const faceWidth=max(161,min(274,Math.abs(p[0].x-p[16].x)*.5))
    const l=p[48].x>p[54].x?54:48, r=l===54?48:54
    const width=hypot(p[r].x-p[l].x,p[r].y-p[l].y)

    c.save()
    try {
      c.transform(dx/200,dy/200,-dy/200,dx/200,cx,cy)
      c.globalCompositeOperation='source-over'
      c.lineCap=c.lineJoin='round'
      const stamp=(name,x,y,radius,alpha=1,turn=0,ratio=1)=>{
        if(!(radius>.08 && alpha>.003)) return
        const fade=c.globalAlpha
        c.globalAlpha=fade*min(1,alpha)
        const img=tile(name), half=radius*ratio
        if(turn) {
          c.save(); c.translate(x,y); c.rotate(turn)
          c.drawImage(img,-radius,-half,2*radius,2*half)
          c.restore()
        } else c.drawImage(img,x-radius,y-half,2*radius,2*half)
        c.globalAlpha=fade
      }
      const mote=(x,y,r,col,alpha)=>{
        if(!(r>0 && alpha>.01)) return
        const fade=c.globalAlpha
        c.globalAlpha=fade*min(1,alpha)
        const dot=new Path2D()
        dot.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill(dot)
        c.globalAlpha=fade
      }
      const sparkle=(x,y,rad,fade,angle=.14,color=ink.glow)=>{
        stamp(color,x,y,rad*1.4,fade*.8)
        stamp('flash',x,y,rad,fade,angle)
      }
      const thread=(path,color,w,alpha)=>{
        if(!(w>0 && alpha>.005)) return
        const fade=c.globalAlpha
        c.globalAlpha=fade*min(1,alpha)
        c.lineWidth=w;c.strokeStyle=color;c.stroke(path)
        c.globalAlpha=fade
      }
      const neon=(path,tint,w,alpha)=>{
        thread(path,tint,w*6,.11*alpha)
        thread(path,tint,w*3.1,.32*alpha)
        thread(path,ink.light,w,alpha)
      }
      // 一段三次曲线同时用于丝线与沿线流动的微光，粒子没有跨帧状态。
      const strand=(q,color,width,alpha,travellers=0,offset=0)=>{
        const [x,y,u,v,m,n,X,Y]=q
        const path=new Path2D()
        path.moveTo(x,y);path.bezierCurveTo(u,v,m,n,X,Y)
        neon(path,color,width,alpha)
        for(let j=0;j<travellers;j++){
          const f=(t*.36+j/travellers+offset)%1, s=1-f
          const px=s*s*s*x+3*s*f*(s*u+f*m)+f*f*f*X
          const py=s*s*s*y+3*s*f*(s*v+f*n)+f*f*f*Y
          const power=sin(PI*f)*alpha
          stamp(color,px,py,15,power)
          mote(px,py,2.3,'#fff',power)
          if(!j)stamp('flash',px,py,11,power,.21)
        }
      }
      const butterfly=(x,y,r,turn,beat,fade)=>{
        if(fade<.01)return
        c.save();c.translate(x,y);c.rotate(turn)
        const flap=.72+.28*cos(beat)
        for(let i=0;i<2;i++){
          c.scale(-1,1)
          c.save()
          c.scale(flap,1)
          stamp('wing',r*.52,-r*.08,r*.63,fade)
          c.restore()
          const antenna=new Path2D()
          antenna.moveTo(0,-r*.15)
          antenna.quadraticCurveTo(r*.06,-r*.41,r*.23,-r*.48)
          thread(antenna,'#fffbe0',r*.038,fade)
          mote(r*.23,-r*.48,r*.04,'#fff',fade)
        }
        stamp('pearl',0,0,.085*r,fade,0,3.15)
        stamp('pearl',0,-.23*r,.095*r,fade)
        sparkle(0,-.25*r,r*.36,fade)
        c.restore()
      }
      // 额饰：星灯链、双生花环、流光晶冠。
      function crown(){
        const strength=.54+.46*bloom
        const extent=faceWidth*(.67+.27*bloom)
        c.save();c.translate(frontX,top)
        for(const side of [-1,1]){
          c.save();c.scale(side,1)
          const Y=18+3*side*cos(t*1.6), wave=sin(t*1.2+side)*3
          const strandFade=(theme===2?.91:.82)*bloom
          const arc=[0,7,42,-23,extent*.74,58+wave,extent,Y]
          strand(arc,theme===1?'#88ce89':ink.glow,1.9,strandFade,3,side*.12+1)
          if(theme===0){
            strand([4,6,47,22,extent*.68,-32+wave,extent,Y],ink.glow,1.1,.8*bloom,1,.43)
            strand([27,4,65,23,extent*.75,67,extent,Y],ink.glow,.74,.66*bloom)
            for (let j=0;j<3;j++){
              const x=extent*(.27+.28*j), y=j===0?4:j===1?20+wave*.42:32+wave*.4
              const length=[19,13,25][j]*bloom
              const tilt=sin(1.9*t+j+2*side)*.21
              c.save();c.translate(x,y);c.rotate(tilt)
              const drop=new Path2D();drop.moveTo(0,0);drop.lineTo(0,length)
              thread(drop,ink.light,1.15,.92*bloom)
              stamp('pearl',0,0,4.5,bloom)
              stamp('pearl',0,length*.5,2.3,bloom)
              stamp(ink.glow,0,length,25,bloom*.78)
              stamp(j===1?'pearl':'star',0,length,j===1?6:11,bloom,.12*side)
              c.restore()
            }
            stamp(ink.glow,extent,Y,38,bloom*.75)
            stamp('star',extent,Y,19*bloom,bloom,.23+wave*.085)
            sparkle(extent-8,Y-6,13,bloom)
            sparkle(extent*.7,-9+wave,14,bloom)
          } else if(theme===1) {
            for(let i=0;i<6;i++){
              const x=extent*(.19+.132*i)
              const y=5+23*sin(i*.345)+wave*.4
              const open=ease(lift,.07+i*.06,.74+i*.04)
              stamp('leaf',x,y-11,23*open,bloom,-.55+.16*sin(i+t*1.3))
              stamp('leaf',x+6,y+7,16*open,bloom,1.02)
            }
            for(let i=0;i<5;i++){
              const x=extent*(.195+.19*i)
              const y=[6,15,22,29,19][i]+wave
              const open=ease(lift,.08+i*.09,.71+i*.064)
              const rad=(i===2?23: i===4?18:11)*(1+.052*sin(2*t+i))
              stamp(ink.glow,x,y,rad*2.1,.6*bloom)
              stamp(i===2||i===4?'rose':'daisy',x,y,rad*open,bloom,side*.56+.08*wave-.83*(1-open))
              sparkle(x-rad*.52,y-rad*.6,9,bloom*(.6+.38*sin(3*t+i*1.7)))
            }
          } else {
            const color=['#f5b1f9','#8b8bff','#5be8ff','#b1ffd6']
            for(let j=0;j<4;j++){
              const y=-4-j*6*bloom
              const path=new Path2D()
              path.moveTo(0,-4)
              path.bezierCurveTo(46,y-69-4*j+wave,extent*.66,58+j*9-wave,extent+15,Y-8)
              thread(path,color[j],13,bloom*.22)
              thread(path,color[j],3,bloom*.93)
            }
            for (let i=0;i<4;i++) {
              const x=extent*(.21+.25*i)
              const y=[-15,-2,20,18][i]+wave
              stamp(ink.glow,x,y,27,.5*bloom)
              stamp(i%2?'gem':'pearl',x,y,i%2?15:6,bloom,side*.12)
              sparkle(x+4,y-9,11,.87*bloom)
            }
            stamp('leaf',24,-12,26*bloom,bloom,-.56)
          }
          c.restore()
        }
        const rad=(theme===0?34:theme===1?32:40)*(.54+.46*bloom)
        stamp(ink.glow,0,0,rad*2.4,strength*.95)
        if(theme===2){
          stamp('wing',rad*.82,-5,rad*.8,bloom,-.24)
          c.save(); c.scale(-1,1);stamp('wing',rad*.82,-5,rad*.8,bloom,-.24);c.restore()
        }
        stamp(theme===0?'tooth':ink.jewel,0,0,rad,strength,.09*sin(t*1.5))
        sparkle(-rad*.49,-rad*.51,18+4*shimmer,strength)
        sparkle(rad*.68,rad*.16,10,bloom)
        if(theme!==0) butterfly(128+27*cos(t*.97),-22+12*sin(1.94*t),28*bloom,.56+.26*sin(t),t*9,bloom)
        c.restore()
      }

      // 脸颊坐标跟随同侧外眼角、颌线和嘴角。左右独立，可保留歪头与单侧笑。
      function cheek(side) {
        const corner=p[side===-1?l:r]
        const jaw=p[side===-1?(l===54?14:2):(l===54?2:14)]
        const outer=p[side===-1?(l===54?45:36):(l===54?36:45)]
        const mx=side*corner.x, my=corner.y
        const x=max(mx+22,mix(side*jaw.x,side*outer.x,.63)-21)
        const y=mix(outer.y,my,.41)
        const start=mx+4, end=x+32, bot=my-3, crest=y+6
        const moving=sin(t*1.48+side)
        c.save();c.scale(side,1)
        stamp(ink.blush,x-11,y+6,100,.12+.45*lift,-.2,.61)
        const wave=[start,bot,mx+61,my-3,x-11,y-25,end,crest]
        const threadPower=.035+.78*bloom
        if(theme===2){
          const shades=['#ff9ce1','#af84ff','#81d4ff','#66fff2','#fff9af']
          for(let j=0;j<5;j++){
            const f=(j-2)*6
            const path=new Path2D()
            path.moveTo(start,bot)
            path.bezierCurveTo(mx+54,my+f,x-23,y-43+f*1.9+moving*6,end+24,crest-19+f*.54)
            thread(path,shades[j],9,bloom*.23)
            thread(path,shades[j],2.7,bloom*.94)
          }
        }
        strand(wave,theme===1?'#ffe094':ink.glow,1.7,threadPower,3,side*.28+1)
        strand([start,bot+5,mx+59,my+24,x+16,y-9,end+27,crest+22+6*moving],ink.glow,1,.64*bloom,2,.5)
        // 微笑时从嘴角向上展开，平静时保留几点星屑。
        if(theme===0){
          const sky=[[x-37,y-9],[x-12,y+13],[x+13,y-8],[x+47,y+5],[x+64,y-23]]
          const line=new Path2D()
          for (const [sx,sy] of sky) line.lineTo(sx,sy)
          neon(line,ink.glow,1.3,.89*bloom)
          sky.forEach(([sx,sy],i)=>{
            const starR=i===2?25:i===3?13:i===0?11:5
            const angle=sin(1.3*t+i+side)*.24
            stamp(ink.glow,sx,sy,starR*2.1,.24+.68*bloom)
            stamp(i%3===1?'pearl':'star',sx,sy,starR*(.43+.57*bloom),.56+.44*bloom,angle)
            if(i===2) sparkle(sx-8,sy-10,14+moving*5,bloom)
          })
          sparkle(x-30,y+16,13+moving*4,.65+.34*bloom,.03,ink.spark)
        } else if (theme===1) {
          const branch=[start,bot+1,start+31,my-14,x+23,y-60,x+57,y-13]
          strand(branch,'#aedf90',1.7,.9*bloom)
          for(let j=0;j<5;j++) {
            const u=.23+j*.133
            const rad=(11+j*2)*ease(lift,.1+.058*j,.78+.04*j)
            const vx=mix(start,x+24,u)
            const vy=mix(my,y-3,u)
            stamp('leaf',vx+12,vy-4,rad,bloom,.27)
            stamp('leaf',vx-3,vy-15,rad,bloom,-1.47+moving*.06)
          }
          stamp('leaf',x+28,y-17,29*bloom,bloom,-.75+moving*.12)
          stamp('leaf',x-12,y-8,22*bloom,bloom,-2.35)
          stamp('leaf',x+40,y+14,18*bloom,bloom,.31)
          const open=.37+.63*ease(lift,.18,.88)
          stamp('rose',x+7,y+1,30*open,.65+.35*bloom,-.62*(1-open)+moving*.19)
          stamp('daisy',x-17,y+15,17*bloom,bloom,moving*.14)
          stamp('daisy',x+39,y-2,13*bloom,bloom,moving*.21)
          stamp('rose',x+46,y-22,9*bloom,bloom,-moving*.2)
          sparkle(x-7,y-10,11,.55+.38*shimmer)
          sparkle(x+28,y+9,15,bloom)
        } else {
          stamp(ink.spark,x+17,y+1,51,.61*bloom)
          butterfly(x+16,y-1+moving*4,41*(.47+.53*bloom),.72+moving*.16,t*7+side,.61+.39*bloom)
          stamp('gem',x-18,y+32,14*bloom,bloom,.48)
          sparkle(x-23,y+27,13,bloom)
        }
        for(let j=0;j<14;j++) {
          const rand=sin(431*j+side*8+phase)
          const u=.5+.5*cos(j*228.25+side+phase)
          const dustX=x-2+rand*51
          const dustY=y-23+52*u+3*sin(1.57*t+j)
          const opacity=(.26+.74*lift)*(.67+.32*cos(3*t+j))
          if(j%5===1)sparkle(dustX,dustY,7+u*4,opacity,.21,ink.spark)
          else mote(dustX,dustY,.8+u*1.55,j%2?'#fff':ink.light,opacity)
        }
        // 颗粒沿颧骨上升。首尾完全淡出，取模时无闪跳。
        for(let j=0;j<13;j++) {
          const u=(.23*t+j*.617+side*.4+2)%1
          const drift=sin(343*j+side+phase)
          const x1=mix(mx+5,faceWidth+36,u)+u*(19*sin(7*u+j*42)+drift*31)
          const y1=my-6-u*(190+drift*55)-16*sin(PI*u)
          const fade=sin(u*PI)*bloom
          if(j%4===0){
            const name=theme===1?(j===4?'daisy':'rose'):ink.jewel
            stamp(ink.glow,x1,y1,19,.61*fade)
            stamp(name,x1,y1,6+5*u,fade,1.9*u+j)
          } else if(j%3===0) sparkle(x1,y1,9+drift*4,fade,.23)
          else {
            stamp(ink.glow,x1,y1,12,.61*fade)
            mote(x1,y1,1.9,ink.light,fade)
          }
        }
        c.restore()
      }

      // 仅内唇 60..67 围成的区域叠加扫光。闭嘴或张口过大时柔和地退场。
      function enamel(){
        if (!(width>35)) return
        const angle=Math.atan2(p[r].y-p[l].y,p[r].x-p[l].x)
        const x0=(p[l].x+p[r].x)*.5,y0=(p[l].y+p[r].y)*.5
        const x=i=>(p[i].x-x0)*cos(angle)+(p[i].y-y0)*sin(angle)
        const y=i=>(p[i].y-y0)*cos(angle)-(p[i].x-x0)*sin(angle)
        const gap=max(0,y(66)-y(62))
        const open=ease(gap/width,.012,.082)*(1-ease(gap/width,.25,.48))
        const gleam=open*(.07+.93*live)
        const ledge=y(62)+gap*.34
        const sweep=(t*.57+.1)%1
        const run=width*(1.6*sweep-.8)
        c.save();c.translate(x0,y0);c.rotate(angle)
        if(gleam>.01){
          c.save()
          const mask=new Path2D()
          mask.moveTo(x(60),y(60))
          for(const i of [61,62,63,64,65,66,67,60]){
            const next=i===67?60:i+1
            if(i===64 || i===60) mask.lineTo(x(i),y(i))
            else if(i===63 || i===67) mask.quadraticCurveTo(x(i),y(i),x(next),y(next))
            else mask.quadraticCurveTo(x(i),y(i),(x(i)+x(next))*.5,(y(i)+y(next))*.5)
          }
          mask.closePath();c.clip(mask)
          c.globalCompositeOperation='screen'
          const wall=shade(c.createLinearGradient(0,ledge-gap*.53,0,ledge+gap*.55),'#a1f4ff00','#eaffff57','#fffefb6c','#ffffff24','#ffffff00')
          c.globalAlpha*=gleam
          c.fillStyle=wall
          c.fillRect(-width*.5,ledge-gap,width,gap*1.8)
          const beam=shade(c.createLinearGradient(run-width*.23,ledge-gap*.22,run+width*.23,ledge+gap*.22),
            '#ecffff00','#b7fafa32','#e7ffff68','#fffffff4','#fffceb73','#fffffa24','#ffffff00')
          c.fillStyle=beam
          c.fillRect(-width*.5,ledge-gap,width,gap*1.65)
          stamp('#ffffff',run,ledge,width*.19,.93,0,.27)
          c.restore()

          // 星芒沿上齿弧线停留，少量尖端越过唇线，中心高光始终在嘴内。
          for(let j=0;j<3;j++) {
            const i=[61,62,63][j], k=128-i
            const sx=mix(x(i),x(k),.42)
            const sy=mix(y(i),y(k),.42)
            const hit=(.5+.5*cos(3.35*t+j*2.19))**3
            const blink=ease(y(k)-y(i),.5,7)*gleam*(.35+.65*hit)
            const rad=min(31,width*.17)*(.55+.62*hit)
            stamp('#71eaff',sx,sy,rad*1.17,.64*blink,0,.69)
            stamp('flash',sx,sy,rad*.64,.92*blink,.86)
            sparkle(sx,sy,rad,blink,.17*sin(t+j),'#ffffff')
          }
        }
        // 保留双侧月牙型光迹，闭口微笑时仍会点亮。
        const W=width*.5
        for(const side of [-1,1]) {
          c.save();c.scale(side,1)
          const cycle=(t*.64+side*.16+1)%1, jumped=sin(cycle*PI)
          const strength=.49+.51*lift
          const wink=sin(t*2.72+side)*.17
          const leaf=[W-3,0,W+18,-2,W+18,-9,W+24,-20]
          strand(leaf,ink.glow,1.7,.86*lift,1,.3)
          strand([W+1,5,W+12,8,W+20,4,W+28,-4],ink.spark,.98,.74*lift)
          stamp(ink.glow,W+3,-1,38,strength*.73)
          stamp('flash',W+3,-1,(14+lift*13)*(1+wink),strength,.24+wink)
          stamp('flash',W+3,-1,11*lift,bloom*.79,.95+wink)
          mote(W+3,-1,2.3,'#fff',strength)
          const flyX=W*.54+cycle*(W*.46+22), flyY=ledge*(1-cycle)-31*jumped-11*cycle
          stamp(ink.spark,flyX,flyY,17,jumped*live*.74)
          stamp('gem',flyX,flyY,16*jumped,jumped*live,cycle*1.2-.6)
          sparkle(flyX-3,flyY-5,11*jumped,jumped*live,.25)
          sparkle(W+18,11,8+2*wink,.15+.85*live,.5)
          c.restore()
        }
        const lip=y(57)
        const accent=new Path2D()
        accent.moveTo(x(57)-width*.138,lip-4)
        accent.quadraticCurveTo(x(57),lip+2,x(57)+width*.115,lip-4)
        thread(accent,'#fff6ec',1.46,.44*lift)
        sparkle(x(57)-width*.069,lip-2,6+3*shimmer,lift*.6,.24,'#fff6dc')
        c.restore()
      }

      crown()
      cheek(-1)
      cheek(1)
      enamel()
    } finally {
      c.restore()
    }
  }
})()
