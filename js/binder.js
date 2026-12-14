/* openBookShelf(0) 打开首册，openBookShelf('cards') 打开图卡。
   firstPair 为首个左页的页码（从 1 起算）。此前每页单独展示。 */
(()=>{
'use strict';
window.yayaBooks ??= [];
const catalog=()=>Array.isArray(window.yayaBooks)?window.yayaBooks.filter(b=>
  typeof b?.title==='string' && b.title.trim() && Array.isArray(b.pages) && b.pages.length &&
  b.pages.every(k=>typeof k==='string' && k.trim())):[];
const clamp=x=>Math.max(0,Math.min(1,x));
const pad=n=>String(n).padStart(2,'0');
function box(g,x,y,w,h,r,fill){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
}
function shade(g,x,y,xx,yy,colors){
  const grad=g.createLinearGradient(x,y,xx,yy);
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad;
}
function fitImage(g,im,x,y,w,h,cover=false,anchor=.5){
  if(!im?.naturalWidth)return;
  const q=(cover?Math.max:Math.min)(w/im.naturalWidth,h/im.naturalHeight);
  const a=im.naturalWidth*q,b=im.naturalHeight*q;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(im,x+(w-a)*anchor,y+(h-b)*.5,a,b);g.restore();
}
function daisy(g,x,y,r){
  g.save();g.translate(x,y);
  for(let i=0;i<10;i++){
    g.rotate(Math.PI/5);g.beginPath();g.ellipse(0,-r*.55,r*.205,r*.49,0,0,Math.PI*2);
    g.fillStyle='#fffef0';g.fill();g.lineWidth=1.8;g.strokeStyle='#eac276';g.stroke();
  }
  g.beginPath();g.arc(0,0,r*.34,0,Math.PI*2);g.fillStyle='#ffb928';g.fill();g.restore();
}
function drawCard(g,card,side,load){
  const compact=side==='one';
  // 每页绘制在 1000 × 1000 的坐标系中，窄屏上下排图文。
  if(side!=='left')fitImage(g,load('paper'),0,0,1000,1000,true);
  if(side!=='right'){
    const h=compact?434:1000;
    g.save();g.fillStyle='#267554';g.fillRect(0,0,1000,h);
    fitImage(g,load('forest'),0,0,1000,h,true,[.64,.46,.35,.56,.72,.48][card.index%6]);
    g.fillStyle=shade(g,0,h*.64,0,h,['#0c281300','#0c311a82']);g.fillRect(0,0,1000,h);
    g.shadowColor='#14241284';g.shadowBlur=22;g.shadowOffsetY=14;
    fitImage(g,load(card.key),44,h*.073,912,h*.866);g.restore();
    if(!compact){
      g.strokeStyle='#fff9b58c';g.lineWidth=2.5;g.beginPath();g.roundRect(27,27,946,946,25);g.stroke();
      daisy(g,63,937,27);daisy(g,112,951,15);
    }
  }
  if(side==='left')return;
  const ribbon=['#218361','#cb7243','#c45b72','#ab6936','#517958','#348080'][card.index%6];
  const y=compact?434:0;
  g.save();g.translate(790,y);g.fillStyle=ribbon;
  g.beginPath();g.moveTo(0,0);g.lineTo(0,157);g.lineTo(58,123);g.lineTo(116,157);g.lineTo(116,0);g.fill();
  g.setLineDash([8,6]);g.strokeStyle='#fff5c57d';g.lineWidth=2;g.beginPath();g.moveTo(10,0);g.lineTo(10,134);g.moveTo(106,0);g.lineTo(106,134);g.stroke();
  daisy(g,58,58,34);g.restore();
  const font='"PingFang SC","Microsoft YaHei",sans-serif';
  const x=compact?66:105;
  g.font='700 '+(compact?36:35)+'px '+font;g.fillStyle='#955529';
  g.fillText(pad(card.index+1)+'   /   '+pad(card.total)+'    ·    '+card.name,x,compact?509:234);
  g.font='800 '+(compact?65:86)+'px '+font;g.fillStyle='#124d3c';
  g.fillText(card.title,x,compact?602:367,compact?720:820);
  if(!compact){
    box(g,x,423,94,9,4,ribbon);
    for(let k=0;k<3;k++)box(g,x+112+k*22,423,10,9,4,'#deb15c');
    g.save();g.translate(0,835);
    g.fillStyle='#afc37752';g.beginPath();g.moveTo(0,125);g.quadraticCurveTo(168,-25,621,78);g.quadraticCurveTo(815,128,1000,-40);g.lineTo(1000,165);g.lineTo(0,165);g.fill();
    g.fillStyle='#6c9a625c';g.beginPath();g.moveTo(0,89);g.quadraticCurveTo(450,225,1000,29);g.lineTo(1000,165);g.lineTo(0,165);g.fill();
    daisy(g,820,71,49);daisy(g,908,38,32);daisy(g,751,115,23);g.restore();
  }
  const size=compact?47:46, width=1000-x*2;
  g.font='500 '+size+'px '+font;g.fillStyle='#29493c';
  let line='',baseline=compact?689:534;
  for(const char of card.text){
    if(g.measureText(line+char).width>width && !/[，。·？！、”]/.test(char)){
      g.fillText(line,x,baseline,width);line='';baseline+=compact?68:74;
    }
    line+=char;
  }
  g.fillText(line,x,baseline,width);
}
function openBookShelf(index=0){
  if(document.getElementById('yy-binder')?.open)return;
  const shelf=catalog();
  const cards=reads.map(([id,title,text],index)=>({index,title,text,key:'c'+id,name:people[id][0],total:reads.length}));
  shelf.push({title:'亲子科普图卡',cards});
  const dlg=document.createElement('dialog');
  dlg.id='yy-binder';dlg.setAttribute('aria-label','亲子共读');
  dlg.innerHTML=`
    <div class="bn-top">
      <div class="bn-zoom">
        <button type="button" aria-label="缩小" title="缩小 (−)">−</button>
        <button type="button" aria-label="恢复原始大小" title="恢复原始大小 (0)">100%</button>
        <button type="button" aria-label="放大" title="放大 (+)">+</button>
      </div>
      <label class="bn-title">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zm10 1v15"/></svg>
        <select aria-label="选择绘本或图卡"></select>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>
      </label>
      <button type="button" class="bn-toc" aria-expanded="false" aria-controls="bn-index"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>选页</button>
      <div id="bn-index" aria-label="绘本选页" role="group" hidden></div>
      <button type="button" class="bn-round bn-close" aria-label="关闭阅读器" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round"/></svg></button>
    </div>
    <div class="bn-stage"><canvas role="img" aria-describedby="bn-page"></canvas></div>
    <div class="bn-foot">
      <div class="bn-controls">
        <button type="button" class="bn-round bn-prev" aria-label="上一页"><svg aria-hidden="true"><use href="#arr"/></svg></button>
        <div class="bn-progress"></div>
        <button type="button" class="bn-round bn-next" aria-label="下一页"><svg aria-hidden="true"><use href="#arr"/></svg></button>
      </div>
      <div class="bn-help">拖动书页或轻点左右两侧翻页</div>
    </div>
    <div class="bn-live" id="bn-page" role="status" aria-live="polite"></div>`;
  const el=s=>dlg.querySelector(s),canvas=el('canvas'),stage=el('.bn-stage'),g=canvas.getContext('2d');
  const prev=el('.bn-prev'),next=el('.bn-next'),progress=el('.bn-progress');
  const select=el('select'),help=el('.bn-help');
  const [minus,actual,plus]=dlg.querySelectorAll('.bn-zoom button');
  shelf.forEach((book,i)=>select.add(new Option(book.title,i)));
  select.onchange=()=>{reset(+select.value);select.blur()};
  let book,spreads,at,one,size,height,ratio,gesture,turn,frame=0,paint=0,bookmark=0;
  let zoom=1,panX=0,panY=0,range,count;
  const images=new Map(),faces=new Map(),retries=new Map(),touches=new Map();
  let pinch=null;
  const touchScreen=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
  function freeFace(k){
    const src=faces.get(k);
    if(src)src.width=src.height=0;
    faces.delete(k);
  }
  function freePaper(){for(const k of faces.keys())freeFace(k)}
  function freePage(k){
    const im=images.get(k);
    if(im)im.onload=im.onerror=null;
    images.delete(k);
    clearTimeout(retries.get(k));retries.delete(k);
  }
  function freePages(){for(const k of images.keys())freePage(k)}
  const reduced=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion:reduce)').matches;
  function invalidate(){
    if(!paint)paint=requestAnimationFrame(()=>{paint=0;draw()});
  }
  function load(key,attempt=0){
    if(images.has(key))return images.get(key);
    const im=new Image();images.set(key,im);im.decoding='async';
    im.onload=im.onerror=e=>{
      if(!dlg.open || images.get(key)!==im)return;
      if(e.type==='error'&&attempt<2){
        retries.set(key,setTimeout(()=>{
          if(!dlg.open||images.get(key)!==im)return;
          freePage(key);load(key,attempt+1);
        },650*(attempt+1)));
      }
      if(book.cards||key==='paper')freePaper();
      else{
        const idx=book.pages.indexOf(key);
        for(const side of ['one','left','right'])freeFace(idx+side);
        if(!turn&&spreads[at].l!==idx&&spreads[at].r!==idx)return;
      }
      invalidate();
    };
    const url=window.pic(key);
    im.src=attempt&&/^https?:/.test(url)?url+(url.includes('?')?'&':'?')+'retry='+attempt:url;return im;
  }
  function face(id,side){
    // 直接使用扫描图，避免为每个页面分配同等大小的位图副本。
    const im=id!==null&&!book.cards?load(book.pages[id]):null;
    if(im?.naturalWidth)return im;
    const key=id+side;
    if(faces.has(key))return faces.get(key);
    const c=document.createElement('canvas');
    c.width=c.height=book.cards?Math.min(1800,Math.max(1000,size)):520;
    const p=c.getContext('2d');p.scale(c.width/1000,c.height/1000);
    p.fillStyle='#fff5d6';p.fillRect(0,0,1000,1000);
    if(id===null)fitImage(p,load('paper'),0,0,1000,1000,true);
    else if(book.cards)drawCard(p,book.cards[id],side,load);
    else{
      p.font='600 42px sans-serif';p.textAlign='center';p.fillStyle='#496653';
      p.fillText(im.complete?'此页图像未能加载':'正在翻开第 '+(id+1)+' 页',500,505);
    }
    if(faces.size>=6)freeFace(faces.keys().next().value);
    faces.set(key,c);return c;
  }
  const toc=el('.bn-toc'),panel=el('#bn-index');
  const hideIndex=()=>{panel.hidden=true;toc.setAttribute('aria-expanded','false')};
  toc.onclick=()=>{
    if(!panel.hidden){hideIndex();return}
    const sections=[[1,'封面'],[3,'亲子游戏'],[5,'认识角色'],[7,'故事开场']];
    panel.replaceChildren();
    for(const [page,section] of sections){
      const key=book.pages[page-1];
      if(!key)continue;
      const b=document.createElement('button'),im=new Image(),t=document.createElement('span');
      im.src=window.pic(key);im.alt='';t.textContent=section;b.type='button';b.append(im,t);
      b.setAttribute('aria-label',section+'，第 '+page+' 页');
      b.onclick=()=>{
        hideIndex();toc.focus({preventScroll:true});
        stopTurn();setZoom(1);
        const dest=findSpread(page-1);
        if(dest===at)return;
        for(const id of [spreads[dest].l,spreads[dest].r])if(id!==null)load(book.pages[id]);
        flipTo(dest);
      };
      panel.append(b);
    }
    panel.hidden=false;toc.setAttribute('aria-expanded','true');
  };
  dlg.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!toc.contains(e.target))hideIndex()},true);
  dlg.addEventListener('cancel',e=>{if(!panel.hidden){e.preventDefault();hideIndex();toc.focus()}});
  function reset(n){
    book=shelf[n];select.value=n;freePages();bookmark=0;hideIndex();toc.hidden=!!book.cards;panel.replaceChildren();
    progress.replaceChildren();
    if(book.cards)book.cards.forEach((card,i)=>{
      const button=document.createElement('button'),im=new Image();
      button.type='button';button.title=card.title;
      button.setAttribute('aria-label','第'+(i+1)+'张，'+card.title);
      im.alt='';im.src=window.pic(card.key);
      button.append(im);button.onclick=()=>flipTo(i);progress.append(button);
    });
    else{
      const total=book.pages.length;
      try{
        const page=Number(localStorage.getItem('yaya:reader:'+book.pages[0]));
        if(Number.isInteger(page)&&page>0&&page<=total)bookmark=page-1;
      }catch{}
      progress.innerHTML='<input type="range" min="1" aria-label="跳至指定页"><span></span>';
      range=el('.bn-progress input');count=el('.bn-progress span');range.max=total;
      range.oninput=()=>display(+range.value-1);
      range.onpointercancel=()=>display(bookmark);
      range.onpointerup=()=>range.blur();
      range.onchange=()=>{
        const page=+range.value-1;
        stopTurn();at=findSpread(page);update(page);
      };
    }
    resize();
  }
  const findSpread=id=>spreads.findIndex(v=>v.l===id||v.r===id);
  function stopTurn(){
    cancelAnimationFrame(frame);turn=gesture=pinch=null;touches.clear();zoom=1;panX=panY=0;
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    stopTurn();freePaper();
    one=innerWidth<740 || innerWidth<innerHeight || (innerHeight<510 && touchScreen);
    const n=book.cards?cards.length:book.pages.length;
    const firstPair=book.firstPair===3?3:2;
    spreads=[];
    for(let i=0;i<n;){
      if(one)spreads.push({l:null,r:i++});
      else if(book.cards){spreads.push({l:i,r:i});i++}
      else if(i<firstPair-1)spreads.push({l:null,r:i++});
      else spreads.push({l:i++,r:i<n?i++:null});
    }
    at=findSpread(bookmark);
    const aspect=!book.cards&&Number(book.aspect)>0?Number(book.aspect):1;
    // 单页在高分屏上限制画布面积，避免每次拖页重绘上百万空白像素。
    ratio=Math.min(devicePixelRatio||1,one&&touchScreen?2:2.5,Math.sqrt((one&&touchScreen?1380000:5300000)/(w*h)));
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    size=Math.round(Math.min(canvas.width/(one?1.07:2.12),canvas.height*aspect/1.115));
    height=Math.round(size/aspect);
    update(bookmark);
  }
  function display(id){
    const {l,r}=spreads[findSpread(id)];
    const label=[l,r].filter(i=>i!==null).map(i=>i+1).join('–')+' / '+book.pages.length;
    count.textContent=label;range.value=id+1;range.setAttribute('aria-valuetext',label);
    return label;
  }
  function update(page=spreads[at].l??spreads[at].r){
    bookmark=page;
    prev.disabled=at===0;next.disabled=at===spreads.length-1;
    let title=book.title;
    if(book.cards){
      const card=cards[at];
      title+='，第'+(at+1)+'张，'+card.name+'，'+card.title+'。'+card.text;
      [...progress.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===at)));
    }else{
      title+='，'+display(page);
      try{localStorage.setItem('yaya:reader:'+book.pages[0],String(page+1))}catch{}
      const keep=new Set(['paper']);
      for(const s of spreads.slice(Math.max(0,at-1),at+2)){
        for(const id of [s.l,s.r])if(id!==null)keep.add(book.pages[id]);
      }
      for(const key of images.keys())if(!keep.has(key))freePage(key);
    }
    el('.bn-live').textContent=title;canvas.setAttribute('aria-label',title);
    setZoom(1);
    if(!book.cards)for(const s of spreads.slice(Math.max(0,at-1),at+2)){
      for(const id of [s.l,s.r])if(id!==null)load(book.pages[id]);
    }
  }
  function pan(x,y){
    const {l,r}=spreads[at];
    const limit=(n,w,max)=>{
      const edge=Math.max(0,(w-max)/2);
      return Math.max(-edge,Math.min(n,edge));
    };
    panX=limit(x,size*zoom*(l!==null&&r!==null?2:1),canvas.width);
    panY=limit(y,height*zoom,canvas.height);
  }
  function setZoom(value){
    if(turn||gesture)return;
    const old=zoom;zoom=Math.min(3,Math.max(1,value));
    pan(panX*zoom/old,panY*zoom/old);
    zoomControls();draw();
  }
  function zoomControls(){
    minus.disabled=actual.disabled=zoom===1;plus.disabled=zoom===3;
    actual.textContent=Math.round(zoom*100)+'%';
    help.textContent=zoom===1?(touchScreen?'左右滑动翻页  ·  双指张开放大':'轻点两侧或左右拖动翻页  ·  按 ＋ 放大阅读'):'拖动画面查看细节  ·  点百分比恢复整页';
  }
  minus.onclick=()=>setZoom(zoom-.5);plus.onclick=()=>setZoom(zoom+.5);actual.onclick=()=>setZoom(1);
  function flat(id,left){
    if(id===null)return;
    const x=left?-1:0,c=face(id,one?'one':left?'left':'right');
    g.save();
    if(!book.cards&&c.naturalWidth){
      g.fillStyle='#fff8ec';g.fillRect(x,0,1,1);
      // 成对的页面向书脊对齐。扫描图纵横比有少量差异时，留白只出现在外侧。
      const q=(c.naturalWidth/c.naturalHeight)/(size/height);
      const w=Math.min(1,q),h=Math.min(1,1/q);
      const pair=!one&&(turn||spreads[at].l!==null&&spreads[at].r!==null);
      g.drawImage(c,pair?(left?-w:0):x+(1-w)/2,(1-h)/2,w,h);
    }else{
      g.beginPath();g.roundRect(x,0,1,1,left?[.025,0,0,.025]:[0,.025,.025,0]);g.clip();
      g.drawImage(c,x,0,1,1);
    }
    if(!one&&(turn||spreads[at].l!==null&&spreads[at].r!==null)){
      g.fillStyle=shade(g,0,0,left?-.095:.095,0,['#32180e38','#42291415','#ffe9ae05','#ffffff00']);
      g.fillRect(x,0,1,1);
    }
    g.restore();
  }
  function binding(left,right){
    const x=-left-.018,w=left+right+.036;
    g.save();
    if(!(one&&(turn||pinch||zoom>1))){g.shadowOffsetY=.034*size;g.shadowBlur=.062*size;g.shadowColor='#051c17a8'}
    box(g,x,-.017,w,1.076,.042,'#092f29');
    g.shadowColor='transparent';
    box(g,x,-.021,w,1.067,.04,shade(g,0,-.02,0,1.046,['#4a9970','#23684e','#154c3c']));
    g.strokeStyle='#d7b969';g.lineWidth=.0025;g.stroke();
    for(let k=6;k>=0;k--){
      box(g,-left-.0007*k,k*.0052,left+right+.0014*k,1,.025,k%2?'#ad865b':'#ffeab8');
    }
    g.restore();
  }
  // 以书脊为旋转轴，沿纸页宽度积分切线角得到三维曲线。
  // 每道纸带按相机投影的横向走向选择正反面，从装订侧向外绘制。
  function curve(front,back,t,grip){
    const bend=Math.sin(Math.PI*t),steps=one&&touchScreen?40:one?64:96;
    const f=face(front,one?'one':'right'),b=face(back,one?'one':'left');
    const parts=[];
    let x=0,z=0,edge=0,low=0,high=0;
    for(let k=0;k<steps;k++){
      const u=(k+.5)/steps;
      const angle=t*Math.PI+1.14*bend*(1-2*u);
      x+=Math.cos(angle)/steps;z+=Math.sin(angle)/steps;
      const scale=1/(1-.098*z);
      const x1=Math.round(size*x*scale),dx=x1-edge;
      if(dx){
        const a=Math.min(edge,x1)/size,w=Math.abs(dx)/size;
        low=Math.min(low,a);high=Math.max(high,a+w);
        parts.push({k,front:dx>0,a,w,scale,y:(1-scale)*grip-.034*z,light:Math.sin(angle+.27)});
      }
      edge=x1;
    }
    g.save();
    const reach=.27*bend;
    g.fillStyle=shade(g,low-reach,0,high+reach,0,['#24120000','#2a1e15a0','#20150fde','#2a1e1585','#24120000']);
    g.globalAlpha=.82*bend;g.fillRect(low-reach,.005,high-low+2*reach,1.013);
    g.globalAlpha=1;
    for(const p of parts){
      const c=p.front?f:b,u=p.front?p.k:steps-p.k-1;
      g.drawImage(c,c.width*u/steps,0,c.width/steps,c.height,p.a,p.y,p.w,p.scale);
      g.fillStyle='rgba(55,31,11,'+(Math.max(0,p.light)*.27*bend)+')';
      g.fillRect(p.a,p.y,p.w,p.scale);
      if(!p.front){
        g.fillStyle='rgba(255,255,237,'+(.16*bend*(1-p.light))+')';
        g.fillRect(p.a,p.y,p.w,p.scale);
      }
    }
    g.restore();
  }
  function draw(){
    if(!spreads || !dlg.open)return;
    const a=spreads[turn?turn.from:at],b=spreads[turn?turn.to:at],p=turn?turn.p:0;
    const forward=!turn||turn.to>turn.from;
    const l=forward?a:b,r=forward?b:a,t=forward?p:1-p;
    const offset=v=>v.l===null?-.5:v.r===null?.5:0;
    const shift=offset(a)*(1-p)+offset(b)*p;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
    const start=Math.round(canvas.width/2+size*zoom*shift+panX),top=Math.round(canvas.height/2-height*zoom*(zoom>1?.5:.52)+panY);
    g.setTransform(size*zoom,0,0,height*zoom,start,top);
    g.imageSmoothingQuality=turn||pinch||gesture?'low':'high';
    const single=one||(l.l===null&&r.l===null);
    const left=single?0:l.l!==null?1:clamp((t-.31)*1.65);
    const right=r.r!==null?1:clamp((.69-t)*1.65);
    binding(left,right);
    if(!turn || p===0 || p===1){
      const page=p===1?b:a;
      flat(page.l,true);flat(page.r,false);return;
    }
    flat(l.l,true);flat(r.r,false);
    if(single){
      g.save();g.beginPath();g.rect(-.012,-.2,1.2,1.4);g.clip();
    }
    curve(l.r,r.l,t,turn.grip);
    if(single)g.restore();
  }
  function animate(complete){
    cancelAnimationFrame(frame);
    const start=performance.now(),from=turn.p,end=complete?1:0;
    const ms=reduced()?0:Math.max(150,565*Math.abs(end-from));
    const tick=now=>{
      const u=ms?clamp((now-start)/ms):1;
      const ease=from?1-Math.pow(1-u,2.25):u*u*(3-2*u);
      turn.p=from+(end-from)*ease;
      if(u>=1){
        if(complete)at=turn.to;
        turn=null;update();
      }else{
        draw();frame=requestAnimationFrame(tick);
      }
    };
    tick(start);
  }
  function flipTo(to){
    if(turn||gesture||to<0||to>=spreads.length||to===at)return;
    if(zoom>1)setZoom(1);
    turn={from:at,to,p:0,grip:.54};animate(true);
  }
  prev.onclick=()=>flipTo(at-1);next.onclick=()=>flipTo(at+1);
  function keydown(e){
    if(!dlg.open||e.defaultPrevented||(!dlg.contains(e.target)&&e.target!==document.body))return;
    if(e.target.matches('select,input')||e.ctrlKey||e.metaKey||e.altKey||!panel.hidden)return;
    if(zoom>1&&e.key.startsWith('Arrow')){
      const [x,y]={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
      e.preventDefault();pan(panX+x*size*.25,panY+y*height*.25);invalidate();return;
    }
    const to={ArrowLeft:at-1,ArrowRight:at+1,PageUp:at-1,PageDown:at+1,Home:0,End:spreads.length-1}[e.key];
    if(to!==undefined){e.preventDefault();e.stopPropagation();flipTo(to)}
    if(['+','=','-','0'].includes(e.key)){
      e.preventDefault();setZoom(e.key==='0'?1:zoom+(e.key==='-'?-.5:.5));
    }
  }
  document.addEventListener('keydown',keydown);
  function pinchState(){
    const [a,b]=[...touches.values()],r=canvas.getBoundingClientRect();
    return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:((a.x+b.x)/2-r.left-r.width/2)*ratio,y:((a.y+b.y)/2-r.top-r.height/2)*ratio};
  }
  canvas.onpointerdown=e=>{
    if(e.pointerType==='touch'){
      if(turn&&!gesture||touches.size>=2)return;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
      canvas.setPointerCapture(e.pointerId);
      if(touches.size===2){
        cancelAnimationFrame(frame);turn=gesture=null;
        pinch={...pinchState(),zoom,px:panX,py:panY};invalidate();return;
      }
    }
    if(turn||gesture||!e.isPrimary||e.button!==0)return;
    const rect=canvas.getBoundingClientRect();
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,w:size/ratio*(one?1:2),px:panX,py:panY,
      grip:clamp((e.clientY-rect.top)/rect.height),dir:e.clientX-rect.left<rect.width/2?-1:1};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(touches.has(e.pointerId))touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch&&touches.size===2){
      const q=pinchState();
      zoom=Math.max(1,Math.min(3,pinch.zoom*q.dist/pinch.dist));
      const f=zoom/pinch.zoom;
      pan(q.x+(pinch.px-pinch.x)*f,q.y+(pinch.py-pinch.y)*f);
      invalidate();return;
    }
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=gesture.x-e.clientX;
    if(zoom>1){
      pan(gesture.px-dx*ratio,gesture.py+(e.clientY-gesture.y)*ratio);
      invalidate();return;
    }
    if(!turn&&Math.abs(dx)<6)return;
    const dir=Math.sign(dx),to=at+dir;
    if(to<0||to>=spreads.length||!dir){turn=null;draw();return}
    const p=clamp(Math.abs(dx)/(gesture.w*(one?.79:.74)));
    turn={from:at,to,p,grip:gesture.grip};
    if(!reduced()){
      cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);
    }
  };
  function release(e){
    touches.delete(e.pointerId);
    if(pinch&&touches.size<2){
      pinch=null;
      if(zoom<1.035)setZoom(1);
      else{zoomControls();invalidate()}
      return;
    }
    if(!gesture||gesture.id!==e.pointerId)return;
    const {x,y,t,dir}=gesture;gesture=null;
    if(zoom>1){invalidate();return}
    if(e.type==='pointerup'){
      if(turn)animate(turn.p>.26 || (Math.abs(e.clientX-x)>28 && e.timeStamp-t<320));
      else if(Math.hypot(e.clientX-x,e.clientY-y)<8)flipTo(at+dir);
    }else if(turn)animate(false);
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
  el('.bn-close').onclick=()=>dlg.close();
  const ro=new ResizeObserver(()=>{
    if(!dlg.open||!book)return;
    if(Math.abs(canvas.width-stage.clientWidth*ratio)<1&&Math.abs(canvas.height-stage.clientHeight*ratio)<1)return;
    resize();
  });
  dlg.onclose=()=>{
    document.removeEventListener('keydown',keydown);
    cancelAnimationFrame(frame);cancelAnimationFrame(paint);ro.disconnect();freePages();freePaper();canvas.width=canvas.height=0;dlg.remove();
  };
  document.body.append(dlg);dlg.showModal();
  reset(index==='cards'?shelf.length-1:Number.isInteger(index)&&shelf[index]?index:0);
  ro.observe(stage);
}
window.openBookShelf=openBookShelf;
})();
