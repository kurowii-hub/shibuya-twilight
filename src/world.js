import {T,pi,cos,sin,rand,pick,group,Batch,city,lit,glow,canvas,shader,textured,clamp} from './engine.js'
import {sunset,shopAtlas} from './art.js'
export const finishZ=-84
const dark='201933',steel='473d67',aqua='5cfff9',red='ff2762',yellow='ffce59',white='fff3cf',rose='ff59a7'
function wetGround(scene,reflection){
 const noise=canvas(512,512,(c,w,h)=>{
  const im=c.createImageData(w,h)
  for(let j=0;j<w*h;j++){
    im.data[j*4]=rand()*255;im.data[j*4+1]=rand()*255;im.data[j*4+3]=255
  }
  c.putImageData(im,0,0)
 })
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 const mat=shader(`
 varying vec4 clip;varying vec2 P;
 void main(){P=(modelMatrix*vec4(position,1.)).xz;clip=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=clip;}
 `,`uniform sampler2D reflected,noise; varying vec4 clip;varying vec2 P;
 void main(){
   vec2 uv=clip.xy/clip.w*.5+.5;uv.y=1.-uv.y;
   vec2 n=texture2D(noise,P*vec2(.011,.12)).rg-.5;
   vec2 m=texture2D(noise,P*vec2(.001,.003)).rg-.5;
   float puddle=smoothstep(-.12,.19,m.r+.26*n.r);
   float grain=texture2D(noise,P*.18).r;
   vec2 ripple=(n*.05+m*.024)*(1.25-.81*puddle);
   vec3 light=texture2D(reflected,uv+ripple).rgb;
   vec3 col=mix(vec3(.143,.127,.294),light,.23+.24*puddle+.09*grain);
   col+=vec3(.06,.015,.07)*grain+vec3(.1,.036,.07)*smoothstep(.28,.46,n.y);
   float stripe=abs(P.x);
   if(abs(stripe-4.19)<.065|| (abs(stripe-3.91)<.044&&fract(P.y*.32)<.46))col+=vec3(.45,.385,.29);
   if((abs(P.y+12.)<1.12||abs(P.y+45.)<1.12||abs(P.y+79.)<1.12)&&stripe<4.1&&fract((P.x+.3)*1.4)<.57)col+=vec3(.4,.36,.39);
   gl_FragColor=vec4(mix(col,vec3(.91,.49,.57),smoothstep(12.,90.,clip.w)),1.);
 }`,{reflected:reflection,noise})
 const mesh=new T.Mesh(new T.PlaneGeometry(42,160),mat);mesh.position.set(0,0,-46);mesh.rotation.x=-pi/2;scene.add(mesh)
}
function tree(b,x,z,scale=1){
 const s=x>0?1:-1
 b.rod([x,0,z],[x-s*.18,3.55,z],.232,'452240',.128)
 for(let j=0;j<8;j++){
  const a=j*2.4,dx=cos(a)*(1.46+rand()*.94)*scale,dz=sin(a)*2.34
  const end=[x+dx,5.34+rand()*1.24,z+dz]
  b.rod([x-s*.13,2.76+rand()*.63,z],end,.107,'522040',.031,5)
  for(let k=0;k<10;k++){
    const t=rand(),h=.68+rand()*.92
    b.rock(end[0]+rand()*1.94-.97,end[1]+t*1.35,end[2]+rand()*1.8-.9,h*scale,h*.62,h,t<.24?'b84b85':t<.68?'fd76aa':'ffb2bc',[rand(),rand(),0])
  }
  for(let k=0;k<22;k++){
    const y=rand()*1.9
    b.petal(end[0]+rand()*3.4-1.7,end[1]+y-.83,end[2]+rand()*3.2-1.6,.146,.221,pick(['ff8db6','e65b9d','ffb4ce','ffcae0']))
  }
 }
}
function power(b,l,x,z,next){
 const s=Math.sign(x)
 b.rod([x,0,z],[x,9.5,z],.103,dark,.078)
 for(let h of [6.94,8.73,9.17]){
    b.box(x,h,z,2.48,.074,.076,dark)
    for(let a of [-1,-.27,.55,1.05]){
      b.box(x+a*s,h+.105,z,.084,.174,.093,steel)
      if(next&&h!==8.73)b.path([[x+a*s,h+.17,z],[x+a*s,h-.88,z-7.5],[x+a*s,h+.17,z-15]],.017,dark,9,3)
    }
 }
 if(s<0&&next){
   for(let j=0;j<3;j++)b.path([[x,7+j*.18,z],[-.2,5.66+j*.29,z-2],[-x,7.59+j*.31,z-4]],.015,dark,11,3)
 }
 b.rod([x,3.55,z],[x-s*.94,4.29,z],.056,dark)
 b.box(x-s*1.2,4.3,z,.87,.148,.33,dark)
 l.box(x-s*1.21,4.215,z,.74,.058,.249,white)
}
function store(b,l,m,g,s,z,j,uv){
 const h=pick([5.1,6.3,8.8,10.5,12.2,7.9]),w=7.38,x=6.51*s
 const rot=[0,-s*pi/2,0],pan=pick(['534476','3b345e','342c54','775578','554172'])
 b.box(x+s*2.6,h/2,z,5.2,h,w,pan)
 b.box(x+s*2.5,h,z,5.62,.17,w+.09,steel)
 if(j%3!==0){
   b.box(x+s*2,h+.43,z,.9,.85,1.46,steel)
   b.rod([x+s*2,h,z],[x+s*2,h+2.39,z],.024,dark)
 }
 b.box(x-s*.17,1.37,z,.32,2.7,w,dark)
 m.plane(x-s*.345,1.29,z,6.88,2.37,['f0fcff','9877dc','ffc585','d888a3'][j%4],rot,uv['interior'+(j%2)])
 if(j%4===1){
   for(let dz of [-2.78,-1.68,1.68,2.78]){
     b.box(x-s*.39,1.42,z+dz,.14,1.58,1.07,dark)
     m.plane(x-s*.467,1.42,z+dz,.931,1.394,dz<0?'ffffff':'9dffff',rot,uv.poster)
   }
 }else if(j%4===2){
   b.box(x-s*.41,.399,z,.18,.768,6.96,'53213d')
   for(let k=-11;k<=11;k++)b.box(x-s*.419,1.319,z+k*.302,.15,2.452,.067,'542345')
   for(let k=-3;k<=3;k++){
     b.box(x-s*.564,2.077,z+k,.091,.682,.951,'7d2146')
     l.box(x-s*.615,1.819,z+k,.012,.029,.932,'ffab67')
   }
 }
 for(let d of [-3.53,0,3.53])b.box(x-s*.391,1.263,z+d,.24,2.53,.15,steel)
 b.box(x-s*.24,2.99,z,.78,1.01,w,steel)
 m.plane(x-s*.645,3,z,7.32,.937,'ffffff',rot,uv['store'+j%4])
 l.box(x-s*.67,2.476,z,.14,.068,w,j%2?rose:aqua)
 if(h>5.7){
   const levels=Math.floor((h-3.7)/1.57)
   let part=uv.windows.slice()
   part[3]*=levels/5;part[2]*=.59
   m.plane(x-s*.008,3.63+levels*.785,z,6.67,levels*1.57,'fffaff',rot,part)
   for(let d of [-2,2])m.plane(x+s*2.53,3.63+levels*.785,z+Math.sign(d)*3.71,4.46,levels*1.57,'ffb9c9',[0,d>0?0:pi,0],part)
 }
 b.box(x-s*.21,2.08,z-3.51,.17,4.16,.15,dark)
 if(j%3===1){
   b.box(x-s*.81,2.4,z,1.32,.11,6.93,red,[0,0,s*.23])
   for(let k=-3;k<=3;k++){
     l.oval(x-s*1.19,2.05,z+k,.171,.245,.171,k%2?red:yellow)
     b.box(x-s*1.19,1.8,z+k,.183,.093,.183,ink)
   }
 }
 const sign=[(j*3+(s>0?1:0))%10,(j*5+4)%10]
 for(let k=0;k<(h>8?2:1);k++){
  const y=4.54+k*2.14,sz=z+(k?2.78:-2.96),xx=x-s*(.77+k*.1),a=sign[k]
  b.box(xx,y,sz,1.024,3.13,.26,dark)
  for(let dir of [1,-1])m.plane(xx,y,sz+dir*.134,.97,3.01,'ffffff',[0,dir===1?0:pi,0],uv['sign'+a])
  l.box(xx-s*.506,y,sz,.039,3.07,.172,a%2?rose:aqua)
  g.plane(xx,y,sz+.24,3.84,6.63,a%2?'8c135a':'225396')
 }
}
const ink='1e1737'
function machine(b,l,m,g,x,z,uv){
 b.box(x,1.174,z,1.58,2.32,.82,'cc244e')
 m.plane(x,1.18,z+.42,1.56,2.24,'ffffff',null,uv.vendo)
 l.box(x,2.32,z+.27,1.55,.068,.38,white)
 g.plane(x,1.63,z+.49,3.88,3.75,'ffb8ab')
 g.plane(x,.04,z+1.12,4.5,5.46,'ff447e',[-pi/2,0,0])
}
function musician(b,l,g,x,z){
 for(let s of [-1,1]){
   b.rod([x+s*.18,.07,z],[x+s*.1,.84,z],.088,ink,.117)
   b.oval(x+s*.18,.071,z+.05,.108,.073,.191,'f9edca')
 }
 b.rod([x,.751,z],[x,1.352,z],.237,'309499',.217)
 b.oval(x,1.543,z,.225,.25,.236,'f7bb88')
 b.oval(x,1.672,z-.038,.251,.225,.24,ink)
 b.oval(x,1.763,z,.266,.16,.26,'ef5356')
 b.box(x,1.718,z+.184,.463,.045,.29,red)
 for(let s of [-1,1]){
   b.box(x+s*.087,1.547,z+.228,.055,.05,.016,ink)
   b.rod([x+s*.207,1.314,z],[x+s*.34,.988,z+.228],.08,'309499')
   b.rod([x+s*.34,.988,z+.228],[x+s*.225,1.092+s*.128,z+.41],.067,'f9ba8f')
 }
 b.oval(x-.12,.965,z+.312,.245,.252,.075,'de6e29')
 b.rod([x-.14,.955,z+.34],[x+.709,1.49,z+.34],.05,'623343')
 b.oval(x-.12,.967,z+.39,.087,.087,.02,ink)
 b.box(x+.766,.337,z,.615,.67,.455,ink)
 for(let h of [.182,.478])l.rod([x+.766,h,z+.243],[x+.766,h,z+.274],.125,aqua,.126,12)
 g.plane(x,1.12,z+.58,4,4,'82499c')
}
function crossing(parent,uv,mat){
 const base=group(parent,0,0,finishZ-2),b=new Batch(),l=new Batch(),m=new Batch(),arms=[],lamps=[]
 b.box(0,.024,-3,50,.041,6,'684667')
 for(let j=-16;j<=16;j++)b.box(j,.068,-3,.31,.067,5.23,dark)
 for(let z of [-1.4,-3.66])b.box(0,.108,z,52,.126,.132,'d9a8c7')
 for(let s of [-1,1]){
   const x=s*4.34
   for(let k=0;k<16;k++)b.box(x,.142+k*.29,0,.206,.293,.228,k%2?ink:yellow)
   for(let a of [-1,1]){
    b.box(x,4.686,0,2.062,.204,.177,yellow,[0,0,a*.72])
    b.box(x,4.688,.093,1.503,.198,.019,ink,[0,0,a*.72])
    const xx=x+a*.376
    b.rod([xx,3.607,-.12],[xx,3.607,.21],.32,dark,.32,16)
    let lamp=group(base,xx,3.607,.231)
    new Batch().rod([0,0,0],[0,0,.05],.222,'ff1637',.222,16).draw(lamp,lit)
    new Batch().plane(0,0,.058,1.79,1.79,'ff151c').draw(lamp,glow);lamps.push(lamp)
   }
   const arm=group(base,x,.98,.5),strip=new Batch()
   for(let j=0;j<14;j++)strip.box(-s*(.158+j*.315),0,0,.319,.156,.151,j%2?ink:yellow)
   strip.draw(arm,city);arms.push(arm)
   b.box(s*7.4,1.12,-.04,5.9,.2,.23,yellow)
   for(let k=0;k<7;k++)b.box(s*(5.1+k*.86),.62,-.04,.092,1.236,.136,dark)
 }
 b.box(0,5.943,-.214,10,.099,.172,dark)
 b.box(0,5.6,0,4.84,1.16,.32,ink)
 m.plane(0,5.6,.172,4.74,1.08,'ffffff',null,uv.rail)
 b.draw(base,city);l.draw(base,lit);m.draw(base,mat)
 const train=group(base,0,0,-2.6),car=new Batch(),windows=new Batch()
 for(let j=0;j<6;j++){
  let x=j*10
  car.box(x,2,0,9.92,3.54,2.42,'adacdc');car.box(x,3.85,0,9.44,.249,2.152,steel)
  windows.box(x,1.19,1.22,9.92,.35,.03,'ef3675')
  for(let i=-3;i<=3;i++){
   const door=Math.abs(i)===2
   car.box(x+i*1.362,door?1.866:2.386,1.223,1.203,door?2.912:1.354,.046,dark)
   windows.box(x+i*1.362,2.386,1.254,1.126,1.239,.041,i%2?white:'ffbf91')
   car.box(x+i*1.362,2.37,1.283,.059,1.28,.018,steel)
  }
 }
 car.draw(train,city);windows.draw(train,lit)
 return (t,left)=>{
   const f=clamp(left/5,0,1)
   arms.forEach((a,j)=>a.rotation.z=(j?1:-1)*f*1.382)
   lamps.forEach((a,j)=>a.visible=(j+Math.floor(t*(left<9?3:1.6)))%2===0)
   train.position.x=left<=0?11-((t*11)%88):16-((t*11)%192)
   train.visible=left<=0||left>12
 }
}
function falling(scene){
 const g=new T.BufferGeometry(),verts=[],angles=[]
 for(let j=0;j<470;j++){
   verts.push(rand()*24-12,rand()*10,rand()*45-34);angles.push(rand()*6.28)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('a',new T.Float32BufferAttribute(angles,1))
 const mat=shader(`
 attribute float a;uniform float t,px;varying float A;
 void main(){
  vec3 p=position; p.z=mod(p.z-cameraPosition.z+35.+t*.56,45.)-35.+cameraPosition.z;
  p.x+=sin(a+t*1.4)*.6+sin(t*.59)*1.6;
  p.y=mod(p.y-t*(.33+.033*a),10.);
  A=a+t*2.5;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp(.091*px/gl_Position.w,1.2,px*.047);
 }`,`varying float A;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  vec2 f=mat2(cos(A),sin(A),-sin(A),cos(A))*p;
  f.x*=1.4+abs(sin(A*.7));
  if(dot(f,f)>.91)discard;
  gl_FragColor=vec4(1.,.59+.25*abs(sin(A)),.79+.18*abs(sin(A)),1.);
 }`,{t:0,px:720})
 let points=new T.Points(g,mat);points.frustumCulled=false;scene.add(points)
 return t=>{mat.uniforms.t.value=t;mat.uniforms.px.value=document.querySelector('canvas').height}
}
export const stops=[{x:-3.57,z:-15,name:'Soda pop',machine:true},{x:3.38,z:-37,name:'Street session'},{x:-3.54,z:-62,name:'Last refrain',machine:true}]
export function world(display){
 const {scene}=display;sunset(scene);wetGround(scene,display.reflection)
 const {uv,texture}=shopAtlas(),mat=textured(texture),block=group(scene),chunks=[]
 for(let j=0;j<7;j++){
  const b=new Batch(),l=new Batch(),m=new Batch(),g=new Batch(),c=group(block),far=new Batch()
  for(let s of [-1,1]){
   const z=7-j*15
   b.box(s*5.78,.028,z-4.33,2.64,.056,15,'5d4b73')
   b.box(s*4.51,.071,z-4.33,.152,.142,15,'a989ac')
   for(let i=0;i<2;i++){
    let idx=2*j+i
    if(idx===12)continue
    store(b,l,m,g,s,z-7.5*i,idx+(s>0?3:0),uv)
    far.box(s*8.92,4,z-7.5*i,5.4,8,7.6,'544071')
   }
   power(b,l,s*5.08,z+(s>0?-4:0),j<6)
   if(j<6){
    if(!j||(j+(s>0?0:1))%3!==1)tree(b,s*5.24,z-(s>0?12:8.55),j===0?1.12:.79)
    for(let i=0;i<3;i++){
     b.box(s*4.584,.46,z-1.4-i*1.42,.076,.91,.068,dark)
     b.box(s*4.584,.794,z-1.4-i*1.42,.083,.082,.076,yellow)
    }
    b.box(s*4.584,.851,z-2.82,.074,.061,2.91,steel)
   }
   for(let i=0;i<125;i++)b.petal(s*(2.86+rand()*1.58),.016,z-12+rand()*15,.047,.052,pick(['ef75ae','feacbe','c0579a']),true)
  }
  b.draw(c,city);l.draw(c,lit);m.draw(c,mat)
  chunks.push({c,far:far.draw(block,city),neon:g.draw(scene,glow),z:3-15*j})
 }
 const b=new Batch(),l=new Batch(),m=new Batch(),g=new Batch()
 for(let stop of stops){
   if(stop.machine)machine(b,l,m,g,-5.07,stop.z-.75,uv)
   else musician(b,l,g,4.71,stop.z-.48)
 }
 machine(b,l,m,g,5.18,-2.48,uv)
 for(let z of [-101,21]){
   for(let i=-3;i<=3;i++){
    const h=rand()*6+4.2
    b.box(i*6,h*.5,z,5.94,h,5,steel)
    m.plane(i*6,h*.5,z-Math.sign(z)*2.54,5.69,h-.4,'ffffff',[0,z<0?0:pi,0],uv.windows)
   }
 }
 b.draw(block,city);l.draw(block,lit);m.draw(block,mat);g.draw(scene,glow)
 const tracks=group(block),gates=crossing(tracks,uv,mat),petals=falling(scene)
 block.traverse(o=>{if(o.isMesh)o.layers.enable(2)})
 return (t,left)=>{
   for(const a of chunks){
     const distance=Math.abs(display.camera.position.z-a.z)
     a.c.visible=distance<(display.compact?32:51);a.far.visible=!a.c.visible
     a.neon.visible=distance<24
   }
   tracks.visible=display.camera.position.z>finishZ-1.35&&display.camera.position.z<finishZ+53
   gates(t,left);petals(t)
 }
}
function icon(charm){
 const b=new Batch(),c=charm?rose:yellow
 if(charm){
   for(let j=0;j<5;j++){
    const a=j*pi*.4
    b.oval(.155*sin(a),.155*cos(a),0,.103,.152,.068,'ff68ad',[0,0,-a])
   }
   b.oval(0,0,.045,.089,.088,.066,white)
 }else{
   b.oval(-.12,-.175,0,.148,.113,.077,c,[0,0,.3])
   b.rod([0,-.16,0],[0,.296,0],.038,c)
   b.rod([0,.262,0],[.198,.202,0],.063,c,.04)
   b.rod([.198,.202,0],[.233,.063,0],.041,c,.009)
 }
 return b.geometry()
}
export function collectibles(scene){
 const prototypes=[icon(false),icon(true)],items=[]
 const glowGeo=new T.PlaneGeometry(1.49,1.49)
 const ringGeo=new T.TorusGeometry(.412,.012,4,34)
 for(let geometry of [glowGeo,ringGeo])geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*3).fill(1),3))
 const halos=['ff932a','ff208a','39fff6'].map(hex=>{
   const col=new T.Color('#'+hex),g=glowGeo.clone()
   for(let k=0;k<g.attributes.color.count;k++)g.attributes.color.setXYZ(k,col.r,col.g,col.b)
   return g
 })
 function spawn(x,z,charm,y){
   const root=group(scene,x,y,z),model=new T.Mesh(prototypes[+charm],lit)
   model.add(new T.Mesh(halos[+charm],glow));root.add(model)
   const marker=new T.Mesh(halos[+charm],glow)
   marker.rotation.x=-pi/2;marker.position.y=.035-y
   root.add(marker)
   items.push({root,model,x,z,y,charm})
 }
 for(let i=0;i<24;i++){
   const z=-3.4-i*3.31
   spawn(i<3?0:2.52*sin((i-2)*.61),z,false,[6,13,19].includes(i)?2.14:.91)
 }
 for(let [x,z,y] of [[-3.51,-10,1],[2.84,-24,2.42],[3.27,-39.6,1],[-3.52,-52,1],[-3.3,-64,2.4],[2.17,-76,1]])spawn(x,z,true,y)
 for(let p of stops){
   const g=group(scene,p.x,.042,p.z)
   for(let i=0;i<2;i++){
    const mesh=new T.Mesh(ringGeo,lit);mesh.scale.setScalar(i?2.22:2.48);mesh.rotation.x=pi/2;g.add(mesh)
   }
   const spot=new T.Mesh(halos[2],glow);spot.rotation.x=-pi/2;spot.scale.setScalar(2.6);g.add(spot)
   const tag=new Batch();tag.box(0,1.79,0,.119,.43,.119,aqua);tag.oval(0,1.442,0,.081,.08,.081,white);tag.draw(g,lit)
   p.root=g
 }
 return items
}
