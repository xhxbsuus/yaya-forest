/* 森林谜影 · 小牙。用连续等值面把牙冠、窝沟、分叉的牙根塑成一个整体。 */
(function () {
'use strict';
const PI=Math.PI, sin=Math.sin,cos=Math.cos,exp=Math.exp,abs=Math.abs,sqrt=Math.sqrt;
const clip=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
const mix=(a,b,t)=>a+(b-a)*t, smooth=t=>clip(t)**2*(3-2*clip(t));
const minSoft=(a,b,w)=>Math.min(a,b)-Math.max(0,w-abs(a-b))**2/(4*w);
const handheld=matchMedia('(pointer:coarse), (hover:none) and (max-width:980px)').matches;
function field(x,y,z){
  const X=abs(x);
  // Four soft cusps, a shorter transverse groove and a soft valley at the crown.
  const cap=smooth((y-.33)/.52);
  const groove=cap*(.271*exp(-x*x*13)+.173*exp(-z*z*18)+.039*exp(-46*(x*x+z*z)));
  const a=x/1.092,b=(y-.27+groove)/.884,c=z/.862;
  const crown=.466*(a*a*(.75+.25*a*a)+b*b*(.72+.28*b*b)+c*c*(.78+.22*c*c)-1);
  if(y>.24)return crown;
  const u=clip(-y/.97),r=.493-.153*smooth(u);
  const dx=X-(.56+.017*u);
  const root=.5*r*(dx*dx/(r*r)+(y+.448)**2/.434+z*z/(.689-.21*u)**2-1);
  return minSoft(crown,root,.30);
}
// Cell vertices approximate the zero crossing. Refine against the original field so
// the vertex normals remain smooth at the tip, the seam and the inside of each root.
function model(T,detail){
  const W=detail?(handheld?50:60):(handheld?34:39),D=detail?(handheld?38:46):(handheld?26:31),S=W*W,h=2.54/(W-1);
  const grid=new Float32Array(S*D),ids=new Uint32Array(S*D);
  const pos=[],normals=[],data=[],index=[],rgb=[];
  for(let k=0,p=0;k<D;k++)for(let j=0;j<W;j++)for(let i=0;i<W;i++)
    grid[p++]=field(i*h-1.27,j*h-1.27,(k-(D-1)/2)*h);
  const corners=[0,1,W,W+1,S,S+1,S+W,S+W+1],stride=[1,W,S];
  const g=.002;
  for(let k=0;k<D-1;k++)for(let j=0;j<W-1;j++)for(let i=0;i<W-1;i++){
    const p=i+j*W+k*S,base=grid[p]<0;
    let map=0;
    for(let a=1;a<8;a++)if((grid[p+corners[a]]<0)!==base)map|=1<<a;
    if(!map)continue;
    let x=0,y=0,z=0,count=0;
    for(let a=0;a<8;a++)for(let d=0;d<3;d++){
      if(a&(1<<d))continue;
      const v=grid[p+corners[a]],u=grid[p+corners[a]+stride[d]];
      if((u<0)===(v<0))continue;
      const f=v/(v-u);count++;
      x+=d===0?f:a&1;y+=d===1?f:(a>>1)&1;z+=d===2?f:a>>2;
    }
    x=(i+x/count)*h-1.27;y=(j+y/count)*h-1.27;z=(k+z/count-(D-1)/2)*h;
    let nx=field(x+g,y,z)-field(x-g,y,z),ny=field(x,y+g,z)-field(x,y-g,z),nz=field(x,y,z+g)-field(x,y,z-g);
    const len=sqrt(nx*nx+ny*ny+nz*nz)||1,t=field(x,y,z)*2*g/len;
    nx/=len;ny/=len;nz/=len;
    x-=nx*t;y-=ny*t;z-=nz*t;
    const id=ids[p]=pos.length/3;
    pos.push(x,y,z);normals.push(nx,ny,nz);
    const top=smooth((y-.62)/.21),front=smooth((z-.24)/.3),ax=abs(x);
    const groove=top*(.52*exp(-14*x*x)+.44*exp(-20*z*z));
    const root=smooth((-y-.27)/.4)*exp(-10*x*x);
    const blush=front*exp(-((ax-.683)**2/.030+(y+.019)**2/.009));
    const eyeShade=front*exp(-(((ax-.425)**2/.050+(y-.176)**2/.069)**2)*.54);
    const pinShade=front*exp(-((x-.697)**2/.035+(y-.729)**2/.04));
    const ao=.18*groove+.26*root+.147*eyeShade+.33*pinShade;
    rgb.push(1.-ao*.77,.972-.367*blush-ao,.925-.298*blush-ao*.95);
    data.push(top,groove,front);
    for(let d=0;d<3;d++){
      if(!(map&(1<<(1<<d))))continue;
      const m=stride[(d+1)%3],n=stride[(d+2)%3];
      const l=ids[p-m],r=ids[p-n],b=ids[p-m-n];
      if(base)index.push(id,l,b,id,b,r);else index.push(id,r,b,id,b,l);
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,array] of Object.entries({position:pos,normal:normals,area:data,paint:rgb}))
    geo.setAttribute(key,new T.Float32BufferAttribute(array,3));
  geo.setIndex(index);return geo;
}
function frontZ(x,y){
  let lo=0,hi=.90;
  for(let i=0;i<14;i++){const z=(lo+hi)/2;if(field(x,y,z)<0)lo=z;else hi=z}
  return (lo+hi)/2;
}
const vert=`
attribute vec3 area;
attribute vec3 paint;
varying vec3 vn,p,a,base;
void main(){
  vn=normalMatrix*normal;p=position;a=area;base=paint;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const frag=`
varying vec3 vn,p,a,base;
uniform vec3 tint,pigment;
uniform float sparkle,kind,side;
uniform vec2 gaze;
float sq(float x){return x*x;}
float spot(vec2 p,vec2 center,vec2 scale){return dot((p-center)/scale,(p-center)/scale);}
void main(){
  vec3 n=normalize(vn);
  float nd=clamp(n.z,0.,1.);
  float rim=sq(1.-nd);
  float key=dot(n,vec3(-.528,.697,.485));
  float light=smoothstep(-1.,.73,key);
  float sun=smoothstep(.16,.84,dot(n,vec3(-.737,.56,-.38)));
  float sky=smoothstep(.35,.98,dot(n,vec3(.94,.23,-.28)));
  vec3 spec=vec3(1.,.962,.89)*(.23*exp(-spot(n.xy,vec2(-.48,.57),vec2(.23,.123)))+
     .38*exp(-spot(n.xy,vec2(-.614,.49),vec2(.117,.072)))+
     .15*exp(-spot(n.xy,vec2(-.77,.12),vec2(.047,.27))));
  spec+=vec3(.7,.9,1.)*.24*exp(-spot(n.xy,vec2(.88,.18),vec2(.079,.45)));
  vec3 color;
  if(kind<.5){
    // Warm glaze, reflected stage floor, golden backlight and aqua fill.
    color=base*mix(vec3(.64,.615,.704),vec3(.997,.986,.976),light);
    color+=vec3(.104,.056,.032)*smoothstep(.32,.97,-n.y);
    color+=vec3(.015,.018,.026)*nd;
    float face=smoothstep(-.18,.18,p.z);
    float hit=dot(vec3((1.-a.x)*face,(1.-a.x)*(1.-face),a.x),tint);
    vec3 accent=mix(mix(vec3(.34,1.,.881),vec3(1.,.774,.332),tint.y),vec3(.791,.589,1.),tint.z);
    color*=mix(vec3(1.),accent,hit*(.39+.26*rim));
    color=mix(color,vec3(1.24,.866,.48),.68*sun);
    color=mix(color,vec3(.467,.87,1.),sky*.61);
    color=mix(color,mix(vec3(1.16,.974,.704),vec3(.86,1.,1.),smoothstep(-.3,.52,n.x)),rim*.9);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    color+=(grain-.5)*.019+spec+.28*exp(-30.*sq(p.x+p.y*.46-sparkle));
  }else if(kind<1.5){
    // Sculpted glass eyes. Pupil motion is independent from the reflected softboxes.
    vec2 uv=p.xy-gaze-vec2(-side*.046,.028);
    float r=length(uv);
    float lower=smoothstep(.12,.83,-uv.y);
    vec3 iris=mix(vec3(.142,.068,.065),vec3(.715,.376,.185),lower);
    iris+=vec3(.176,.151,.127)*lower*exp(-sq((r-.731)*10.));
    iris=mix(iris,vec3(.139,.069,.064),smoothstep(.77,.91,r));
    vec3 pupil=mix(vec3(.10,.054,.068),vec3(.194,.114,.108),smoothstep(.19,.63,-uv.y));
    color=mix(pupil,iris,smoothstep(.571,.626,r));
    color=mix(color,vec3(.168,.081,.064),smoothstep(.90,.971,length(p.xy)));
    color+=.21*vec3(.88,.782,.92)*smoothstep(.12,.87,n.y);
    color+=vec3(.17,.117,.093)*rim;
    color+=.119*exp(-spot(reflect(vec3(0.,0.,-1.),n).xy,vec2(-.32,.598),vec2(.56,.19)));
    color+=vec3(.21,.141,.082)*lower*smoothstep(.6,.64,r)*(1.-smoothstep(.72,.793,r))*(.5+.5*sin(31.*atan(uv.y,uv.x)));
    vec2 ref=mix(p.xy,n.xy,.32);
    float large=spot(ref,vec2(-.302,.421),vec2(.213,.186));
    float small=spot(ref,vec2(.218,.215),vec2(.094,.084));
    color+=.38*exp(-large*.61)+.17*exp(-small*.52);
    color=mix(color,vec3(1.,.994,.97),1.-smoothstep(.78,1.07,min(large,small)));
    color+=vec3(.53,.41,.28)*exp(-spot(ref,vec2(.205,-.59),vec2(.155,.054)));
    color+=vec3(.212,.301,.325)*exp(-spot(n.xy,vec2(.619,.12),vec2(.058,.269)));
  }else{
    color=pigment*mix(vec3(.523,.456,.557),vec3(1.105,1.028,.93),light);
    color+=sun*vec3(.16,.095,.03)+sky*vec3(.04,.084,.105)+rim*vec3(.124,.106,.081);
    color+=spec*(kind<2.5?.16:.81);
  }
  gl_FragColor=vec4(color,1.);
}`;
// Geometry for the face, daisy pin and three tiny plaque characters.
function sculpt(T,mesh,uniforms) {
  const mats=new Map(),geos=new Set(),eyes=[],brows=[],spots=[];
  const sphere=new T.SphereGeometry(1,handheld?22:28,handheld?15:20),bead=new T.SphereGeometry(1,handheld?10:14,handheld?8:10);
  function finish(kind,hex,side=0){
    const name=[kind,hex,side].join('.');
    if(!mats.has(name)){
      const m=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{
        ...uniforms,kind:{value:kind},side:{value:side},
        pigment:{value:new T.Vector3((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255)}}});
      m.defaultAttributeValues={area:[0,0,0],paint:[1,1,1]};mats.set(name,m);
    }
    return mats.get(name);
  }
  function group(parent,x,y,z){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
  function add(parent,geo,mat,x,y,z,w=1,h=1,d=1){
    const part=new T.Mesh(geo,mat);parent.add(part);part.position.set(x,y,z);part.scale.set(w,h,d);geos.add(geo);return part;
  }
  function dot(parent,x,y,z,w,h,d,hex,kind=3){
    return add(parent,w>.089?sphere:bead,finish(kind,hex),x,y,z,w,h,d);
  }
  function ribbon(parent,points,width,color){
    const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
    const tube=new T.TubeGeometry(path,16,width,9,false),mat=finish(2,color);
    for(const [x,y,z] of [points[0],points[points.length-1]])add(parent,bead,mat,x,y,z,width,width,width);
    return add(parent,tube,mat,0,0,0);
  }
  for(const sign of [-1,1]){
    const x=.424*sign,y=.179;
    const socket=group(mesh,x,y,frontZ(x,y)-.023);
    socket.rotation.y=sign*.235;
    socket.rotation.x=.067;
    add(socket,sphere,finish(1,0x331720,sign),0,0,0,.198,.224,.113);
    eyes.push(socket);
    const brow=group(mesh,sign*.401,.503,frontZ(.401,.503)+.01);
    brow.rotation.y=sign*.21;
    brow.rotation.x=-.205;
    const arch=dot(brow,0,0,0,.073,.026,.019,0x603629,2);
    arch.rotation.z=sign*.169;
    brows.push(brow);
    for(const [u,v,s] of [[.689,.014,.022],[.761,.021,.014],[.734,-.026,.012]]){
      const d=dot(mesh,u*sign,v,frontZ(u,v),s,s*.74,.011,0xfff0ce);
      d.rotation.y=sign*.59;
    }
  }
  const mouth=group(mesh,0,.03,frontZ(0,.03)+.003);
  mouth.rotation.x=.179;
  // A U-shaped, slightly hollowed mouth with a curved lower lip.
  const mouthGeo=new T.SphereGeometry(1,36,24),V=mouthGeo.attributes.position;
  for(let i=0;i<V.count;i++){
    const x=V.getX(i),y=V.getY(i),z=V.getZ(i);
    V.setXYZ(i,.141*x,.067*y-.109*(1-x*x),.036*z-.003*x*x);
  }
  mouthGeo.computeVertexNormals();
  add(mouth,mouthGeo,finish(2,0x54242b),0,0,0);
  ribbon(mouth,[[-.137,-.002,0],[-.071,-.03,.012],[0,-.036,.015],[.071,-.03,.012],[.137,-.002,0]],.014,0x492226);
  dot(mouth,0,-.127,.029,.074,.032,.017,0xff7779);
  const pin=group(mesh,.693,.747,frontZ(.693,.747)+.017);
  pin.rotation.set(-.44,.419,.22);
  for(const sign of [-1,1]){
    const leaf=dot(pin,.103*sign,.137,-.025,.085,.163,.05,sign===1?0x80ca43:0x45ba69);
    leaf.rotation.z=-sign*.638;
    const vein=dot(pin,.111*sign,.152,.021,.009,.089,.006,0xd2ec68);
    vein.rotation.z=-sign*.642;
  }
  for(let i=0;i<6;i++){
    const a=i*PI/3+.124;
    const petal=dot(pin,sin(a)*.105,cos(a)*.105,0,.061,.091,.052,0xfff3cb);
    petal.rotation.z=-a;
  }
  dot(pin,0,0,.048,.092,.092,.071,0xffad19);
  dot(pin,-.027,.034,.11,.018,.014,.009,0xffefb2);
  function germ(id,x,y,z,color){
    const g=group(mesh,x,y,z);
    g.userData.zone=id;
    if(id===1)g.rotation.y=PI;
    if(id===2)g.rotation.x=-PI/2;
    const critter=group(g,0,0,0);
    dot(critter,0,0,0,.104,.097,.079,color);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      dot(critter,.10*sin(a),.098*cos(a),0,.018,.036,.019,color).rotation.z=-a;
    }
    for(const s of [-1,1]){
      dot(critter,.033*s,.016,.067,.027,.032,.016,0xfffcdc);
      dot(critter,.027*s,.014,.081,.013,.018,.007,0x291336);
    }
    dot(critter,0,-.035,.075,.017,.013,.008,0x3d2747);
    spots.push({g,critter,id});
  }
  germ(0,-.842,-.254,frontZ(.842,-.254)+.039,0x9e66cf);
  germ(1,.06,.17,-frontZ(.06,.17)-.048,0xc669a6);
  germ(2,-.048,.803,-.094,0x8b67d6);
  function pose(blink,joy,eye,now,cleaned,selected,t,quiet,tilt){
    const k=1-blink*.927;
    for(let i=0;i<2;i++){
      eyes[i].scale.y=k;eyes[i].scale.z=.62+.38*k;
      brows[i].position.y=.503+joy*.046-blink*.017;
    }
    uniforms.gaze.value.set(eye[0]*.112,-eye[1]*.133);
    mouth.scale.y=1+joy*.117;
    for(const {g,id,critter} of spots){
      const amount=cleaned.has(id)?id===selected&&!quiet?1-smooth((t-.285)/.232):0:1;
      const fade=id===2?amount*smooth((tilt-.17)/.36):amount;
      g.visible=fade>.001;
      if(g.visible){
        g.scale.setScalar(fade*(.92+.28*sin(fade*PI)));
        critter.rotation.z=.23*(!quiet?sin(now*.003+id):.4);
      }
    }
  }
  function dispose(){for(const m of mats.values())m.dispose();for(const g of geos)g.dispose()}
  return {pose,dispose};
}
// Same mesh, articulation, depth test and pointer picking without WebGL.
// Use vertex shading and a bounded software framebuffer.
function fallback(canvas,mesh,T) {
  const ctx=canvas.getContext('2d',{alpha:true});
  const v=new T.Vector3(),normalMatrix=new T.Matrix3();
  let w,h,pixels,depth,screen=new Float32Array(0),colors=new Float32Array(0);
  function resize(W,H) {
    const ratio=Math.min(handheld?1.32:1.55,495/Math.max(1,Math.min(W,H)),810/Math.max(W,H));
    w=canvas.width=Math.max(1,Math.round(W*ratio));h=canvas.height=Math.max(1,Math.round(H*ratio));
    pixels=ctx.createImageData(w,h);depth=new Float32Array(w*h);
  }
  function draw(camera,uniforms) {
    const K=w/(camera.right-camera.left),tint=uniforms.tint.value,gaze=uniforms.gaze.value;
    const p=pixels.data;p.fill(0);depth.fill(-Infinity);
    mesh.traverseVisible(node=>{
      if(!node.isMesh)return;
      const geom=node.geometry,indices=geom.index.array;
      const pos=geom.attributes.position.array,n=geom.attributes.normal.array;
      const m=geom.attributes.area?.array,c=geom.attributes.paint?.array;
      const u=node.material.uniforms,kind=u.kind.value,hue=u.pigment.value;
      normalMatrix.getNormalMatrix(node.matrixWorld);
      if(pos.length>screen.length){screen=new Float32Array(pos.length);colors=new Float32Array(pos.length)}
      for(let a=0;a<pos.length;a+=3){
        v.fromArray(pos,a).applyMatrix4(node.matrixWorld);
        screen[a]=w/2+K*v.x;screen[a+1]=h/2-K*v.y;screen[a+2]=v.z;
        v.fromArray(n,a).applyNormalMatrix(normalMatrix);
        const x=pos[a],y=pos[a+1],z=pos[a+2];
        const light=smooth((1-.528*v.x+.697*v.y+.485*v.z)/1.73),rim=(1-clip(v.z))**2;
        const shine=.37*exp(-42*(v.x+.548)**2-72*(v.y-.51)**2)+.19*exp(-128*(v.x-.84)**2-4*(v.y-.21)**2);
        if(kind===0){
          const top=m[a],front=smooth((z+.18)/.36),hit=(1-top)*(front*tint.x+(1-front)*tint.y)+top*tint.z;
          const sun=smooth((-.737*v.x+.56*v.y-.38*v.z-.16)/.68),sky=smooth((.94*v.x+.23*v.y-.28*v.z-.35)/.63);
          const s=shine+.26*exp(-28*(x+y*.46-uniforms.sparkle.value)**2);
          const coat=(k,low,hi,accent,left,right)=>255*(mix(mix(mix(c[a+k]*mix(low,hi,light)*mix(1,accent,hit*(.39+.26*rim)),left,sun*.68),right,sky*.6),k===2?.91:1,rim*.86)+s);
          colors[a]=coat(0,.717,1.025,mix(mix(.34,1,tint.y),.79,tint.z),1.19,.48);
          colors[a+1]=coat(1,.664,1.016,mix(mix(1,.775,tint.y),.59,tint.z),.89,.87);
          colors[a+2]=coat(2,.736,1,mix(mix(.88,.33,tint.y),1,tint.z),.43,1);
        }else if(kind===1){
          const r=sqrt((x-gaze.x+u.side.value*.046)**2+(y-gaze.y-.028)**2);
          const rx=mix(x,v.x,.32),ry=mix(y,v.y,.32);
          const gold=smooth((r-.48)/.16)*(1-smooth((r-.73)/.22))*smooth((-y+.01)/.68);
          const shine=exp(-22*(rx+.30)**2-26*(ry-.42)**2)+exp(-80*(rx-.22)**2-91*(ry-.215)**2);
          const lit=255*clip(1.54*shine)+33*smooth((v.y-.02)/.89);
          colors[a]=41+gold*183+lit;colors[a+1]=20+gold*107+lit;colors[a+2]=20+gold*45+lit;
        }else{
          const a0=255*(.52+.53*light),s=255*(shine*(kind===2?.11:.8)+rim*.09);
          colors[a]=hue.x*a0+s;colors[a+1]=hue.y*a0+s;colors[a+2]=hue.z*a0+s;
        }
      }
      for(let t=0;t<indices.length;t+=3){
        const a=indices[t]*3,b=indices[t+1]*3,c=indices[t+2]*3;
        const x=screen[a],y=screen[a+1],bx=screen[b]-x,by=screen[b+1]-y,cx=screen[c]-x,cy=screen[c+1]-y;
        const det=bx*cy-by*cx;
        if(det>=-.0001)continue;
        const xmin=Math.max(0,Math.ceil(x+Math.min(0,bx,cx))),xmax=Math.min(w-1,Math.floor(x+Math.max(0,bx,cx)));
        const ymin=Math.max(0,Math.ceil(y+Math.min(0,by,cy))),ymax=Math.min(h-1,Math.floor(y+Math.max(0,by,cy)));
        for(let py=ymin;py<=ymax;py++)for(let px=xmin;px<=xmax;px++){
          const s=((px-x)*cy-(py-y)*cx)/det,u=((py-y)*bx-(px-x)*by)/det,r=1-s-u;
          if(s<-.00001||u<-.00001||r<-.00001)continue;
          const k=py*w+px,d=screen[a+2]*r+screen[b+2]*s+screen[c+2]*u;
          if(d<depth[k])continue;
          depth[k]=d;
          for(let i=0;i<3;i++)p[k*4+i]=r*colors[a+i]+s*colors[b+i]+u*colors[c+i];
          p[k*4+3]=255;
        }
      }
    });
    ctx.putImageData(pixels,0,0);
  }
  return {resize,draw};
}
// 手机在快滚到剧场时再创建几何体。直接打开任务窗或点击灯牌时也能立即唤起。
window.mountTooth=function mountTooth(container,onHit){
  if(!handheld||!window.IntersectionObserver)return createTooth(container,onHit);
  let game=null,disposed=false;
  function ensure(){
    if(disposed)return null;
    if(!game){nearby.disconnect();game=createTooth(container,onHit)}
    return game;
  }
  const nearby=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting))ensure();
  },{rootMargin:'100% 0px'});
  nearby.observe(container);
  return {focus:n=>ensure()?.focus(n),reset:()=>game?.reset(),
    celebrate:()=>ensure()?.celebrate(),destroy:()=>{disposed=true;nearby.disconnect();game?.destroy()}};
};
function createTooth(container,onHit){
  const T=window.THREE;
  const scene=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.1,40);
  cam.position.z=7;cam.updateMatrixWorld();
  let gaze=[.16,.04],eye=[0,0];
  const uniforms={gaze:{value:new T.Vector2()},kind:{value:0},side:{value:0},pigment:{value:new T.Vector3(1,1,1)},tint:{value:new T.Vector3()},sparkle:{value:-4}};
  const material=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
  const newCanvas=()=>{
    const c=document.createElement('canvas');
    c.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;background:transparent;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent;outline-offset:3px';
    c.tabIndex=0;c.setAttribute('aria-label','立体磨牙，可拖动旋转，按数字键 1、2、3 选择外侧、内侧、咬合面');
    return c;
  };
  if(getComputedStyle(container).position==='static')container.style.position='relative';
  let canvas=newCanvas(),renderer,cpu;
  try{
    const config={alpha:true,antialias:true,powerPreference:'low-power'};
    const gl=canvas.getContext('webgl2',config)||canvas.getContext('webgl',config);
    if(gl)renderer=new T.WebGLRenderer({canvas,context:gl,...config});
  }catch(_){canvas=newCanvas()}
  let geom=model(T,!!renderer);
  const mesh=new T.Mesh(geom,material);
  scene.add(mesh);container.appendChild(canvas);
  const detail=sculpt(T,mesh,uniforms);
  if(!renderer)cpu=fallback(canvas,mesh,T);
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const ray=new T.Raycaster();
  let yaw=-.077,tilt=.09,aimY=yaw,aimX=tilt,zoom=1,selected=-1;
  let anim=0,grab=null,last=0,burst=-1e4,stamp=-1e4,visible=!window.IntersectionObserver,dirty=true,dead=false,w=0,h=0;
  function resize(){
    w=container.clientWidth;h=container.clientHeight;
    if(!w||!h)return;
    const z=1.34/Math.min(w,h);
    cam.left=-w*z;cam.right=w*z;cam.bottom=-h*z;cam.top=h*z;
    cam.updateProjectionMatrix();
    if(renderer){renderer.setPixelRatio(Math.min(handheld?1.56:1.8,Math.max(devicePixelRatio||1,w<360?1.65:1.2),758/Math.max(w,h)));renderer.setSize(w,h,false)}
    else cpu.resize(w,h);
    wake();
  }
  function wake(){
    dirty=true;
    if(!anim&&visible&&!dead&&!document.hidden&&w&&h)anim=requestAnimationFrame(frame);
  }
  function frame(now) {
    anim=0;
    if(!visible||dead||document.hidden||!w||!h||stage?.classList.contains('victory'))return;
    const reduced=motion.matches||document.body.classList.contains('calm');
    const active=grab||pick||now-stamp<1150||now-burst<1480||abs(yaw-aimY)+abs(tilt-aimX)>.002;
    if(!dirty&&(reduced||handheld&&cpu)&&!active)return;
    const ms=now-last;
    if(!dirty&&ms<(cpu?(active?29:71):(active?14:39))){anim=requestAnimationFrame(frame);return}
    const delta=Math.min(55,Math.max(1,ms));last=now;dirty=false;
    const ease=(k)=>reduced?1:1-exp(-k*delta*.001);
    const s=ease(grab?38:9.5);
    yaw=mix(yaw,aimY,s);tilt=mix(tilt,aimX,s);
    const t=(now-stamp)*.001,a=(now-burst)*.001;
    const win=(!reduced&&!grab&&a>=0&&a<1.33)?sin(PI*a/1.33):0;
    const bop=(!reduced&&!grab&&t>=0&&t<1)?sin(t*10)*exp(-t*4.1):0;
    const idle=(!grab&&!reduced)?1:0;
    eye=eye.map((x,i)=>mix(x,gaze[i],ease(12)));
    const blink=reduced?0:Math.max(0,1-abs((now%4260)-127)/119,t>=0?1-abs(t-.313)/.121:0);
    const joy=(!reduced&&t>=0&&t<.92)?sin(PI*t/.92):0;
    detail.pose(smooth(blink),joy,eye,now,cleaned,selected,t,reduced,tilt);
    const twist=idle*.062*eye[0];
    mesh.rotation.set(tilt+.032*idle*sin(now*.0012),yaw+idle*.046*sin(now*.00091)+twist,.094*bop+.114*win+.033*idle*sin(now*.00165),'XYZ');
    if(overhead!==(tilt>.91)){overhead=tilt>.91;container.classList.toggle('mc-overhead',overhead)}
    zoom=1-.085*sin(2*tilt)**2;
    mesh.scale.setScalar(zoom+.048*bop-.068*win);
    mesh.position.y=.025+.037*idle*sin(now*.0022)+.045*bop+.093*win;
    const k=ease(10.4),u=uniforms.tint.value;
    u.x=mix(u.x,+(selected===0),k);u.y=mix(u.y,+(selected===1),k);u.z=mix(u.z,+(selected===2),k);
    uniforms.sparkle.value=reduced?-5:win?3.2*(a-.64):t<1.06?5.2*(t-.40):-5;
    mesh.updateMatrixWorld();
    if(renderer)renderer.render(scene,cam);else cpu.draw(cam,uniforms);
    if((!reduced||grab)&&!(handheld&&cpu&&!active)&&!anim)anim=requestAnimationFrame(frame);
  }
  function near(target){return yaw+Math.atan2(sin(target-yaw),cos(target-yaw))}
  const stage=container.closest('#challenge'),holder=container.parentNode;
  let brush=holder.querySelector('.mc-brush'),foam=holder.querySelector('.mc-orbits');
  const rays=stage?[...stage.querySelectorAll('.mc-lights span')]:[];
  let pick=null,cleaned=new Set(),spinTimer=0,popTimer=0,lastPop=0,scrub=null,overhead=false;
  const quiet=()=>motion.matches||document.body.classList.contains('calm');
  if(stage){
    for(const wire of stage.querySelectorAll('.mc-wire')){
      wire.replaceChildren();
      for(let i=0;i<=12;i++){
        const r=(i+1)*.194-1.32,bulb=document.createElement('i');
        bulb.style.cssText='left:'+(50+49.9*sin(r))+'%;top:'+(50+50*cos(r))+'%;animation-delay:'+(-i*.35)+'s';
        wire.appendChild(bulb);
      }
    }
    if(foam)for(const [x,y,size] of [[25,19,5.8],[20,15,2.4],[68,21,3.1],[32,67,3.6],[70,57,5.7],[75,50,2],[29,58,1.3]]){
      const b=document.createElement('i');
      b.style.cssText='width:'+size+'%;left:'+x+'%;top:'+y+'%;animation:mcBob '+(1+size*.38)+'s ease-in-out alternate infinite';
      foam.appendChild(b)
    }
  }
  function drift(e){
    if(!visible||!w||quiet()||e.pointerType==='touch')return;
    const r=container.getBoundingClientRect();
    gaze=[clip((e.clientX-r.left-r.width/2)/r.width,-1,1),clip((e.clientY-r.top-r.height/2)/r.height,-1,1)]
  }
  stage?.addEventListener('pointermove',drift,{passive:true});
  function bubbles(x,y,n,glint=false){
    if(!foam||!visible||quiet()||foam.childElementCount>(handheld?30:53))return;
    if(handheld)n=Math.min(9,n);
    const r=foam.getBoundingClientRect();
    for(let i=0;i<n;i++){
      const b=document.createElement('i'),scalar=Math.random(),dx=(Math.random()-.5)*w*.64;
      b.style.cssText='left:'+(x-r.left)+'px;top:'+(y-r.top)+'px;width:'+(.8+3.76*scalar)+'%';
      if(glint&&i%3===0)b.className='mc-glint';
      foam.appendChild(b);
      const a=b.animate([{transform:'scale(.2)'},{transform:'translate('+dx*.5+'px,'+(-h*.12)+'px) scale(1.07)',offset:.32,opacity:1},{transform:'translate('+dx+'px,'+(-h*(.22+scalar*.38))+'px) scale(.78)',opacity:0}],{duration:650+Math.random()*760,easing:'ease-out'});
      a.onfinish=()=>b.remove()
    }
  }
  function turn(i){
    aimY=near([-.012,PI+.14,-.12][i]);aimX=[.11,.32,1.55][i];
  }
  function next(){
    const facing=tilt>.86?2:cos(yaw)>0?0:1;
    return cleaned.has(facing)?[0,1,2].find(i=>!cleaned.has(i)):facing
  }
  function brushHit(){
    const index=next();if(index===undefined)return;
    focus(index);
    spinTimer=setTimeout(()=>{const n=next();if(n!==undefined&&!grab){turn(n);wake()}},1100);
  }
  if(brush){
    brush.onpointerdown=e=>{
      if(pick||grab||e.button!==0||cleaned.size===3)return;
      scrub?.cancel();
      brush.setPointerCapture(e.pointerId);
      pick={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,distance:0,next:0};
    };
    brush.onpointermove=e=>{
      if(!pick||e.pointerId!==pick.id)return;
      if(!pick.drag){
        if(Math.hypot(e.clientX-pick.x,e.clientY-pick.y)<5)return;
        pick.drag=true;brush.classList.add('mc-pick');
        const r=holder.getBoundingClientRect();
        // 把刷毛中心（SVG 坐标 45,64）准确对齐手指，横屏竖屏与弹窗都使用实际位置。
        const svg=brush.querySelector('svg'),matrix=svg?.getScreenCTM();
        const marker=matrix?{x:45*matrix.a+64*matrix.c+matrix.e,y:45*matrix.b+64*matrix.d+matrix.f}:
          {x:r.left+r.width*.83-h*.218,y:r.top+r.height*.59-h*.139};
        pick.head=marker;pick.bounds=container.getBoundingClientRect();
      }
      const p=pick.bounds;
      const x=e.clientX,y=e.clientY;
      brush.style.translate=(x-pick.head.x)+'px '+(y-pick.head.y)+'px';
      const now=performance.now(),inside=Math.hypot((x-p.left-p.width/2)/p.width,(y-p.top-p.height*.43)/p.height)<.39;
      if(inside&&now-lastPop>(handheld?76:48)){bubbles(x,y,2);lastPop=now}
      if(inside&&now>pick.next){
        pick.distance+=Math.hypot(x-(pick.px??x),y-(pick.py??y));
        if(pick.distance>w*.16){brushHit();pick.distance=0;pick.next=now+1410}
      }
      pick.inside=inside;pick.px=x;pick.py=y;
    };
    brush.onpointerup=brush.onpointercancel=brush.onlostpointercapture=e=>{
      if(!pick||e.pointerId!==pick.id)return;
      if(e.type==='pointerup'&&(!pick.drag||(pick.inside&&pick.next===0)))brushHit();
      brush.classList.remove('mc-pick');brush.style.translate='';pick=null
    };
    brush.onclick=e=>{if(e.detail===0)brushHit()};
  }
  function focus(index){
    if(![0,1,2].includes(index)||dead)return;
    clearTimeout(spinTimer);selected=index;turn(index);cleaned.add(index);rays[index]?.classList.add('lit');
    if(visible){
      const r=container.getBoundingClientRect();
      clearTimeout(popTimer);
      const left=index===0,tx=r.left+r.width*(left?.19:.49),ty=r.top+r.height*[.61,.53,.42][index];
      if(!quiet()){
        popTimer=setTimeout(()=>bubbles(tx,ty,15,true),294);
        if(brush&&!pick){
          scrub?.cancel();
          const stroke=(x,y,angle,offset)=>({
            translate:(left?-.41*r.width:0)+'px '+(left?.171*r.height:index===1?.054*r.height:-.076*r.height)+'px',
            transform:'translate('+x+'%,'+y+'%) rotate('+angle+'deg)',offset});
          const rest={translate:'0px 0px',transform:'translate(0,0)'};
          scrub=brush.animate([rest,stroke(-120,-38,-38,.39),stroke(-83,-31,-30,.56),stroke(-122,-39,-37,.72),rest],{duration:740,easing:'ease-in-out'});
        }
      }
    }
    stamp=performance.now();burst=-1e4;wake();
    if(typeof onHit==='function')onHit(index);
  }
  function reset(){
    clearTimeout(spinTimer);clearTimeout(popTimer);scrub?.cancel();cleaned.clear();rays.forEach(e=>e.classList.remove("lit"));
    selected=-1;aimY=near(-.077);aimX=.09;stamp=burst=-1e4;wake();
  }
  function celebrate(){burst=performance.now();clearTimeout(spinTimer);spinTimer=setTimeout(()=>{turn(0);selected=-1;wake()},480);wake()}
  function down(e){
    if(grab||pick||e.button!==0)return;
    clearTimeout(spinTimer);grab={id:e.pointerId,x:e.clientX,y:e.clientY,rx:yaw,tx:tilt,drag:false};
    aimY=yaw;aimX=tilt;
    canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
    burst=-1e4;
  }
  function move(e){
    if(!grab||e.pointerId!==grab.id)return;
    const x=e.clientX-grab.x,y=e.clientY-grab.y;
    if(!grab.drag&&x*x+y*y<16)return;
    grab.drag=true;
    const d=Math.min(w,h);aimY=grab.rx+x*6.2/d;aimX=clip(grab.tx+y*4.6/d,-.61,1.57);wake();
  }
  function up(e){
    if(!grab||e.pointerId!==grab.id)return;
    const pointX=grab.x,pointY=grab.y;
    const click=!grab.drag&&e.type==='pointerup';grab=null;canvas.style.cursor='grab';wake();
    if(!click||Math.hypot(e.clientX-pointX,e.clientY-pointY)>5)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-2*(e.clientY-rect.top)/rect.height),cam);
    const hits=ray.intersectObject(mesh,true);
    const hit=hits.find(v=>{
      for(let node=v.object;node;node=node.parent)if(!node.visible)return false;
      return true;
    });
    if(!hit)return;
    if(hit.object!==mesh){
      let node=hit.object;while(node&&node.userData.zone===undefined)node=node.parent;
      focus(node?node.userData.zone:0);return;
    }
    const p=mesh.worldToLocal(hit.point);
    if(p.y<-.47){focus(p.z>=0?0:1);return}
    const f=hit.face,b=T.Triangle.getBarycoord(p,...[f.a,f.b,f.c].map(i=>new T.Vector3().fromBufferAttribute(geom.attributes.position,i)),new T.Vector3());
    if(!b)return;
    const top=geom.attributes.area;
    const isTop=b.x*top.getX(f.a)+b.y*top.getX(f.b)+b.z*top.getX(f.c)>.5;
    focus(isTop?2:p.z>=0?0:1);
  }
  function bind(){
    canvas.addEventListener('pointerdown',down);
    canvas.addEventListener('pointermove',move);
    for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,up);
    canvas.addEventListener('keydown',e=>{
      if(/^[123]$/.test(e.key)){e.preventDefault();focus(+e.key-1)}
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();aimY+=(e.key==='ArrowLeft'?-1:1)*.43;wake()}
    });
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(dead||cpu)return;
      const replacement=newCanvas();canvas.replaceWith(replacement);canvas=replacement;
      renderer=null;grab=null;mesh.geometry=model(T,false);geom.dispose();geom=mesh.geometry;cpu=fallback(canvas,mesh,T);bind();resize()
    });
  }
  bind();
  const ro=window.ResizeObserver?new ResizeObserver(resize):null;
  const io=window.IntersectionObserver?new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible)wake();else{cancelAnimationFrame(anim);anim=0}
  }):null;
  if(ro)ro.observe(container);else window.addEventListener('resize',resize);
  if(io)io.observe(container);
  document.addEventListener('visibilitychange',wake);
  resize();
  // Let the GPU link the material before the audience reaches the stage.
  if(renderer&&!handheld){
    const preflight=()=>{if(!renderer||dead||visible||!w||!h)return;renderer.render(scene,cam)};
    if(window.requestIdleCallback)requestIdleCallback(preflight,{timeout:1100});else setTimeout(preflight,360)
  }
  function destroy(){clearTimeout(spinTimer);clearTimeout(popTimer);scrub?.cancel();stage?.removeEventListener("pointermove",drift);dead=true;cancelAnimationFrame(anim);ro?.disconnect();io?.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',wake);canvas.remove();geom.dispose();material.dispose();detail?.dispose();renderer?.dispose()}
  return {focus,reset,celebrate,destroy};
};
})();

