import {T,group,vec,pi,cos,sin,clamp,Batch,toon,accent,cloth,rgb,canvas,shader} from './engine.js'
const navy='282145',ink='1c1638',hair='36265b',violet='644998',pink='ff4b8e',skin='ffdccb',gold='ffcb59',ice='54ffff'
export const styles=[['Sakura','ff387e','fff5ec'],['Lagoon','24ebde','59519a'],['Sunset','ffab42','45305d'],['Wisteria','d077ff','ffe9fd']]
export function selectStyle(i){
  const [,a,b]=styles[i];toon.uniforms.accent.value=rgb(a);toon.uniforms.cloth.value=rgb(b)
}
// A ring loft lets the fringe, flared cuffs and pleats taper to individual silhouettes.
function loft(batch,rows,color,n=16,folds=0,angle=0) {
  const p=[],idx=[],cv=[]
  for(let j=0;j<rows.length;j++){
    const [x,y,z,rx,rz,c=color]=rows[j]
    for(let i=0;i<n;i++){
      const a=2*pi*i/n,fl=folds&&j>0?(i%3===0?1.05:i%3===1?.93:1):1
      const dx=cos(a)*rx*fl,dz=sin(a)*rz*fl
      p.push(x+dx*cos(angle)+dz*sin(angle),y,z+dz*cos(angle)-dx*sin(angle))
      cv.push(...rgb(c).map(t=>folds&&i%3===1?t*.77:t))
      if(j){
        const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n
        idx.push(k,l,k+n,l,l+n,k+n)
      }
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(idx);g.computeVertexNormals()
  const start=batch.c.length;batch.geo(g,color);for(let i=0;i<cv.length;i++)batch.c[start+i]=cv[i]
}
function star(b,x,y,z,r,col){
  for(let j=0;j<5;j++){
    const a=j*pi*.4
    b.rod([x+sin(a)*r,y+cos(a)*r,z],[x,y,z],.0006,col,r*.43,5)
  }
}
function facePaint(closed){
 return canvas(768,768,(ctx,w)=>{
  ctx.scale(w/600,w/600)
  ctx.fillStyle='#ffdecd';ctx.fillRect(0,0,600,600);ctx.translate(0,22)
  function path(s,c,weight=0){
    const p=new Path2D(s)
    if(weight){ctx.lineCap='round';ctx.strokeStyle=c;ctx.lineWidth=weight;ctx.stroke(p)}
    else {ctx.fillStyle=c;ctx.fill(p)}
  }
  function ellipse(x,y,w,h,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,pi*2);ctx.fill()
  }
  for(let side of [1,-1]){
    ctx.save();ctx.translate(300,300);ctx.scale(side,1)
    const blush=ctx.createRadialGradient(168,79,0,168,79,69)
    blush.addColorStop(0,'#ff8297ba');blush.addColorStop(1,'#ff929000')
    ctx.fillStyle=blush;ctx.fillRect(80,5,191,141)
    for(let j=0;j<3;j++)path('M'+(137+j*15)+' 90 l6 -12','#f4848d',3)
    path('M64 -70 Q117 -110 174 -85 Q115 -96 65 -64','#502c59')
    if(closed){
      path('M48 46 Q105 -8 175 5 L201 -8 L182 12 L201 12 Q181 29 164 22 Q106 7 48 46','#311c42')
    }else{
      const eye='M48 28 Q51 -39 122 -37 Q169 -37 180 -8 Q177 65 116 65 Q70 64 48 28'
      path(eye,'#fffffd')
      ctx.save();ctx.clip(new Path2D(eye))
      path('M35 1 Q100 -38 186 1 L190 -57 L30 -57','#dacbea')
      const grad=ctx.createLinearGradient(0,-27,0,64)
      ;['#241848','#482883','#9843c7','#ff69a6','#ffd599'].forEach((c,i)=>grad.addColorStop(i/4,c))
      ellipse(108,9,49,61,'#261740');ellipse(108,9,44,56,grad)
      ellipse(108,1,22,36,'#281247');ellipse(108,16,15,25,'#55206e')
      path('M73 25 Q108 70 144 24 Q128 72 91 56 Q79 49 73 25','#ffb4ba')
      ellipse(91,38,6,9,'#ffefb2');ellipse(130,27,4,5,'#ffdbdc')
      ellipse(108-side*20,-11,15,16,'white');ellipse(108+side*27,14,8,7,'#fff')
      ellipse(108-side*27,9,4,4,'white')
      ctx.restore()
      path('M43 31 Q44 -43 118 -48 Q156 -51 180 -26 L207 -36 L187 -14 L210 -20 Q201 -1 178 3 Q161 -31 118 -29 Q60 -30 43 31','#28163f')
      path('M69 -36 Q122 -70 177 -43','#83435d',3)
      path('M148 59 Q168 53 174 38','#5a294c',4)
    }
    ctx.restore()
  }
  path('M296 382 l5 3','#e49a90',4)
  path('M269 423 Q300 441 334 421','#893556',5)
  ellipse(301,442,10,3,'#fff3e7')
 })
}
function makeFace(head){
 const open=facePaint(false),shut=facePaint(true)
 const g=new T.SphereGeometry(1,36,26),p=g.attributes.position
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   x*=1-.22*Math.pow(Math.max(0,-y),1.6)
   if(z>0)z=Math.pow(z,.77)*(1-.12*Math.max(0,-y))
   g.attributes.uv.setXY(i,.5+x*.5,.5+y*.5)
   p.setXYZ(i,x*.323,y*.343,z*.293)
 }
 g.computeVertexNormals()
 const mat=shader(`
 varying vec2 U;varying vec3 N;
 void main(){U=uv;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,`
 uniform sampler2D tex;varying vec2 U;varying vec3 N;
 void main(){
  vec3 c=texture2D(tex,U).rgb;
  vec3 n=normalize(N);float f=dot(n,vec3(-.32,.54,.77));
  c*=mix(vec3(.89,.72,.81),vec3(1.),step(-.01,f));
  gl_FragColor=vec4(c,1.);
 }`,{tex:open})
 head.add(new T.Mesh(g,mat))
 return shutEyes=>mat.uniforms.tex.value=shutEyes?shut:open
}
function hairdo(head){
 const b=new Batch()
 b.geo(new T.SphereGeometry(1,24,17),hair,0,.046,-.107,.366,.359,.305)
 // Cranial cap and swept, overlapping crescent bangs.
 b.geo(new T.SphereGeometry(1,24,14),hair,0,.207,-.013,.335,.216,.312)
 for(let i=-4;i<=4;i++){
   const s=Math.sign(i)||1, u=Math.abs(i)/4, x=i*.074
   const tip=[.044,.08,.097,-.033,-.33][Math.abs(i)]+(i>0?.013:0)
   const z=.348-.197*u*u
   const width=.083-.026*u
   const end=x+s*(i===0?-.045:.024)
   loft(b,[
    [x*.18,.41,.02,.047,.05],[x*.68,.35,z*.65,width,.071],
    [x*.85,.265,z*.86,width,.052],[x*.91,.236,z*.93,width,.046,violet],
    [x*.94,.213,z*.96,width,.044],[x,.164,z,width*.93,.031],
    [x+s*.018,(.16+tip)/2,z+.003,width*.68,.028],
    [end,tip,z-.002,.002,.003]
   ],i%2?'423064':hair,12,0,x*1.7)
 }
 for(let s of [-1,1]){
   loft(b,[[s*.27,.215,.089,.073,.075],[s*.32,.079,.117,.057,.079],[s*.314,-.136,.141,.047,.047],[s*.286,-.281,.142,.032,.031,violet],[s*.31,-.429,.135,.001,.002,pink]],hair)
   // Candy-striped studio headphones.
   const ax=(x1,x2,r,c)=>b.rod([s*x1,-.031,.003],[s*x2,-.031,.003],r,c,r,28)
   ax(.295,.39,.143,ink);ax(.368,.405,.131,accent);ax(.402,.419,.108,navy);ax(.418,.423,.083,ice);ax(.423,.426,.067,hair)
   for(let i=-1;i<=1;i++)b.box(.428*s,-.031,i*.026,.009,i===0?.078:.044,.013,'ffffff')
   b.box(.373*s,-.036,.131,.055,.048,.018,ice)
   b.oval(.273*s,.208,-.205,.116,.118,.113,accent)
   b.rod([.288*s,.211,-.192],[.425*s,.332,-.213],.042,accent,.057)
   b.rod([.322*s,.212,-.197],[.462*s,.19,-.202],.036,pink,.054)
 }
 b.path([[-.368,.015,0],[-.343,.239,0],[-.198,.397,0],[0,.443,0],[.198,.397,0],[.343,.239,0],[.368,.015,0]],.026,ink,34)
 b.path([[-.366,.05,.021],[-.334,.227,.021],[-.182,.396,.021],[0,.437,.021],[.182,.396,.021],[.334,.227,.021],[.366,.05,.021]],.009,accent,34)
 for(let i=0;i<2;i++)b.rod([-.296,.099+i*.041,.226],[-.202,.135+i*.041,.312],.01,i?pink:gold)
 star(b,.239,.124,.288,.053,gold)
 b.path([[.008,.39,.061],[.054,.48,.085],[.142,.488,.071],[.177,.453,.053]],.009,hair,13)
 b.draw(head,toon,true)
}
function tail(parent,s){
 const g=group(parent,s*.299,.211,-.192),b=new Batch()
 for(let i=-1;i<=1;i++){
   const off=i*.064,len=1.04-i*i*.125
   loft(b,[
    [0,.025,0,.033,.04],[s*(.13+off),.022,-.041,.092,.096],
    [s*(.189+off),-.147,-.109,.097,.107],
    [s*(.184+off),-.217,-.116,.094,.104,violet],
    [s*(.166+off),-.273,-.128,.093,.108],
    [s*(.116+off),-.52,-.158,.104,.107],
    [s*(.157+off),-.707,-.211,.091,.084,violet],
    [s*(.218+off),-.814,-.233,.069,.061,'b453a8'],
    [s*(.286+off*1.4),-len,-.164,.003,.003,pink]
   ],i===1?'493273':hair,12)
 }
 b.draw(g,toon,true);g.userData={x:0,v:0,z:0,w:0};return g
}
function torso(body){
 const b=new Batch()
 b.rod([0,.425,0],[0,.625,0],.074,skin,.071)
 loft(b,[[0,.52,0,.111,.102],[0,.466,0,.234,.12],[0,.315,.015,.218,.158],[0,.16,0,.185,.124],[0,.075,0,.213,.15],[0,.035,0,.206,.145]],cloth,24)
 loft(b,[[0,.079,0,.217,.156],[0,.035,0,.215,.154],[0,.02,0,.203,.145]],navy)
 b.box(0,.22,.155,.012,.302,.01,ink)
 b.box(0,.351,-.14,.324,.197,.044,navy,[.14,0,0])
 b.box(0,.285,-.168,.318,.014,.009,accent)
 for(let s of [-1,1]){
   b.rod([s*.18,.48,.087],[0,.307,.175],.062,navy,.034)
   b.rod([s*.176,.475,.148],[0,.307,.211],.009,cloth)
   b.oval(s*.057,.325,.207,.068,.045,.022,accent,[0,0,s*.28])
   b.rod([s*.008,.315,.197],[s*.073,.212,.162],.019,accent,.031)
   b.box(s*.127,.153,.119,.086,.015,.018,navy,[0,s*.52,s*.42])
 }
 b.oval(0,.322,.221,.03,.029,.019,accent)
 star(b,0,.322,.246,.021,gold);star(b,0,.366,-.173,.062,gold)
 b.draw(body,toon,true)
}
function makeArm(body,s){
 const upper=group(body,s*.211,.435,0),elbow=group(upper,0,-.277,0),wrist=group(elbow,0,-.273,0)
 const b=new Batch()
 b.oval(0,-.038,0,.094,.094,.101,cloth)
 b.rod([0,-.03,0],[0,-.288,0],.096,cloth,.082,14)
 b.rod([0,-.099,0],[0,-.164,0],.097,navy,.093,14)
 b.rod([0,-.135,0],[0,-.15,0],.098,accent,.095,14)
 b.draw(upper,toon,true)
 const f=new Batch()
 f.oval(0,-.004,0,.086,.088,.086,cloth)
 loft(f,[[0,0,0,.085,.087],[0,-.15,0,.095,.092],[0,-.207,0,.088,.088],[0,-.225,0,.064,.064],[0,-.227,0,.065,.066,navy],[0,-.25,0,.064,.063,accent],[0,-.278,0,.059,.059,navy]],cloth)
 f.oval(0,-.268,0,.056,.015,.057,navy);f.draw(elbow,toon,true)
 const hand=new Batch()
 hand.oval(0,-.057,0,.047,.078,.034,skin);hand.oval(-s*.032,-.056,.021,.021,.044,.022,skin,[0,0,-s*.4])
 hand.draw(wrist,toon,true)
 const fingers=group(wrist),finger=new Batch()
 for(let v of [-1,1]){
   finger.rod([v*.017,-.079,0],[v*.043,-.175,0],.017,skin,.014)
   finger.oval(v*.043,-.175,0,.014,.016,.014,skin)
 }
 finger.draw(fingers,toon,true)
 return {s,upper,elbow,wrist,fingers}
}
function leg(root,s){
 const thigh=group(root,.109*s,0,0),shin=group(thigh,0,-.404,0),foot=group(shin,0,-.393,0)
 const b=new Batch()
 b.rod([0,.015,0],[0,-.4,0],.097,skin,.063,16)
 b.rod([0,-.292,0],[0,-.419,0],.079,navy,.065,16)
 b.rod([0,-.315,0],[0,-.33,0],.08,accent,.078,16)
 b.draw(thigh,toon,true)
 const c=new Batch()
 c.oval(0,0,0,.066,.067,.068,navy)
 loft(c,[[0,0,0,.065,.069],[0,-.122,-.013,.068,.068],[0,-.322,0,.043,.041],[0,-.404,0,.048,.048]],navy)
 c.draw(shin,toon,true)
 const d=new Batch()
 d.oval(0,-.041,.035,.075,.058,.139,cloth)
 d.rod([0,.047,0],[0,-.045,0],.069,cloth,.074)
 d.rod([0,.031,0],[0,.009,0],.071,accent,.071)
 d.oval(0,-.081,.035,.079,.024,.144,ink)
 d.box(0,-.042,-.071,.088,.029,.012,accent)
 for(let i=0;i<3;i++)d.box(0,.011-i*.007,.063+i*.024,.078,.01,.01,navy)
 d.draw(foot,toon,true)
 return {s,thigh,shin,foot}
}
const down=vec(0,-1,0)
function gesture(a,open){
 const {s,upper,elbow,wrist,fingers}=a
 upper.quaternion.setFromUnitVectors(down,vec(s*.77,-.55,.38).normalize())
 elbow.quaternion.copy(upper.quaternion).invert().multiply(new T.Quaternion().setFromUnitVectors(down,vec(s*.12,.69,.714).normalize()))
 wrist.quaternion.copy(elbow.quaternion).invert().multiply(upper.quaternion.clone().invert()).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,pi-s*.28)))
 fingers.visible=open
}
function spring(state,x,v,target,dt){
 state[v]+=((target-state[x])*95-14*state[v])*dt
 state[x]+=state[v]*dt
 return state[x]
}
export function heroine(scene){
 const root=group(scene),pivot=group(root,0,.906,0),body=group(pivot),head=group(body,0,.858,.014),skirt=group(pivot)
 const blink=makeFace(head);hairdo(head);torso(body)
 const k=new Batch()
 loft(k,[[0,.061,0,.183,.143],[0,-.019,0,.232,.174],[0,-.202,0,.301,.239],[0,-.218,0,.309,.244,accent],[0,-.229,0,.314,.247,accent],[0,-.248,0,.321,.253,navy]],navy,54,1)
 k.oval(0,-.086,0,.225,.109,.169,ink)
 k.oval(0,-.219,0,.293,.024,.229,navy)
 k.draw(skirt,toon,true)
 const sides=[-1,1],arms=sides.map(s=>makeArm(body,s)),legs=sides.map(s=>leg(pivot,s)),tails=sides.map(s=>tail(head,s)),dynamics={x:0,v:0,z:0,w:0}
 root.traverse(o=>{if(o.isMesh&&o.material.side!==T.BackSide)o.layers.enable(1)})
 let cycle=0,run=0
 function animate(t,dt,{speed=0,vy=0,air=false,flip=0,dash=false,turn=0,pose=0,title=false,frozen=false}={}){
   run+=(speed-run)*(1-Math.exp(-dt*15))
   if(title||pose||frozen)run=0
   cycle+=dt*13.3*run
   const r=air?0:run,wave=sin(t*2.7),swing=sin(cycle),bob=r*Math.abs(cos(cycle))
   pivot.position.y=.906+wave*.006+.048*bob
   pivot.rotation.set(-flip*2*pi,0,0)
   body.rotation.set(dash?.71:.205*run+.02*wave,pose?-.13:cos(cycle)*.085*r,pose?.057:turn*-.1)
   head.rotation.set(-body.rotation.x*.78+.018*wave,pose?.14:-body.rotation.y*.8,pose?-.115+.028*wave:.037*wave)
   blink((!frozen&&t%3.67>3.51&&t%3.67<3.63)||pose===3)
   for(const {s,thigh,shin,foot} of legs){
     const lead=swing*s
     thigh.rotation.set(air?(s>0?-1.02:.27):pose?(s>0?-.17:.06):r*(-.23-.87*lead),s*.06,-s*(pose?-.117:-.045))
     shin.rotation.x=air?(s>0?1.13:.97):pose&&s<0?.41:r*(.35+.98*Math.max(0,-s*cos(cycle)))
     foot.rotation.x=air?.21:-.46*shin.rotation.x
   }
   for(const a of arms){
     const {upper,elbow,wrist,s,fingers}=a
     fingers.visible=false;wrist.rotation.set(0,0,0)
     upper.rotation.set(dash?1.03:air?-.66:.09+s*swing*r*.94,0,s*(air?.94:.167+.048*wave+.08*r))
     elbow.rotation.set(-.22-.91*r,0,0)
     if((pose===1&&s>0)||pose===2||pose===3&&s<0)gesture(a,pose!==3)
     else if(pose){upper.rotation.set(.48,0,s*.39);elbow.rotation.set(-.89,0,-s*.48)}
   }
   for(let j=0;j<2;j++){
     const o=tails[j],s=sides[j],d=o.userData
     o.rotation.x=spring(d,'x','v',.094+.81*run+.058*sin(t*3+j)+.127*bob+clamp(-vy*.059,-.32,.68)+(dash?.32:0),dt)
     o.rotation.z=spring(d,'z','w',s*(.029+.092*wave+.133*r)+turn*.4+(title?-.11:0),dt)
   }
   skirt.rotation.x=spring(dynamics,'x','v',.23*run+clamp(-vy*.045,-.24,.39)+.056*bob,dt)
   skirt.rotation.z=spring(dynamics,'z','w',.04*wave+.11*swing*r+turn*.24,dt)
   skirt.scale.z=1+run*.19+(air?.18:0)
 }
 return {root,animate}
}
