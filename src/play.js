import {pi,vec,sin,cos,clamp,group,Batch,lit,glow} from './engine.js'
import {styles,selectStyle} from './hero.js'
import {finishZ,stops} from './world.js'
import {icon,$} from './ui.js'
import {soundscape,beat} from './audio.js'
const TOTAL=60,needed=12,petals=3
const poses=['Relaxed','Peace','Double V','Sunshine']
const unlocks=['Available from the start','Hit 4 beats in one session','Clear the crossing','Collect all 6 blossoms in one run']
const saveKey='twilight-v1'
const wrap=a=>Math.atan2(sin(a),cos(a))
const mix=(a,b,s)=>a+(b-a)*s
function store(data){try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}}
function load(){
 const data={colors:[0],poses:[0,1],style:0,best:0,sound:true}
 try{Object.assign(data,JSON.parse(localStorage.getItem(saveKey))||{})}catch{}
 return data
}
export function play(display,hero,items){
 const {camera,scene}=display,root=hero.root,pos=root.position
 const prefs=load(),audio=soundscape(),keys=new Set(),stick={x:0,z:0,id:null}
 const $panel=document.querySelector('article')
 let mode='home',p={},near,beatGame,notice=0,last=0,angle=0,pitch=.15,pose=1,drag=null,photoRot=0
 let photoFrom='run',pausedMode='run',autoHint=0,direction=1
 const savedPosition=vec()
 let moment=0,worldTime=0,viewTime=0
 const particles=Array.from({length:24},()=>{
   const m=new Batch().rock(0,0,0,.054,.11,.052,'ffe479').draw(scene,lit)
   m.visible=false;return {m,v:vec(),life:0}
 })
 const trails=Array.from({length:6},(_,i)=>{
   const g=group(scene)
   const b=new Batch()
   b.rod([0,0,-.69],[0,0,.31],.008,i%2?'67ffff':'ff75dc',.039)
   b.draw(g,lit);new Batch().plane(0,0,0,.43,.5,'f51b8a').draw(g,glow);g.visible=false
   return g
 })
 function burst(x,y,z){
  for(let i=0;i<12;i++){
    const a=particles.shift();particles.push(a)
    a.m.position.set(x,y,z);a.life=.48;a.v.set((Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4)
    a.m.visible=true
  }
 }
 function soundUI(){
   $('sound').innerHTML=icon(prefs.sound?'sound':'mute');audio.enable(prefs.sound)
   document.body.classList.toggle('music',prefs.sound)
 }
 soundUI();selectStyle(prefs.style)
 window.addEventListener('pointerdown',()=>{audio.wake()},{capture:true,once:true})
 function toast(s,seconds=1.7){
   $('toast').textContent=s;$('toast').classList.add('show');notice=moment+seconds
 }
 function unlock(what,i,reply=true){
   const a=prefs[what]
   if(a.includes(i))return ''
   a.push(i);store(prefs)
   const item=what==='colors'?styles[i][0]+' outfit':poses[i]+' pose'
   if(reply)toast('Unlocked · '+item)
   return item
 }
 function release(){
   stick.x=stick.z=0;stick.id=null;keys.clear();drag=null
   $('knob').style.transform=''
 }
 function change(next){
   mode=next;document.body.dataset.mode=next
   display.action(['run','pause','beat','loss'].includes(next))
   $('overlay').classList.remove('show');$('toast').classList.remove('show')
   release();last=performance.now()
 }
 function panel(id,subtitle,title,body,buttons){
   change(id)
   $panel.innerHTML='<div class="kicker">'+subtitle+'</div><h2>'+title+'</h2>'+body+'<div class="flex"></div>'
   const row=$panel.lastElementChild
   for(const [label,act,cls] of buttons){
     const b=document.createElement('button');b.innerHTML=label;b.className=cls||'secondary';b.onclick=()=>{audio.fx('click');act()};row.append(b)
   }
   $('overlay').classList.add('show')
 }
 function home(){
   change('home');p={left:TOTAL};near=null;beatGame=null;worldTime=0
   for(const {m} of particles)m.visible=false
   for(const g of trails)g.visible=false
   for(const item of items)item.root.visible=false
   for(const stop of stops)stop.root.visible=false
 }
 function start(){
   audio.wake();audio.fx('click');change('run')
   pos.set(0,0,0);root.rotation.y=pi;direction=1
   p={left:TOTAL,elapsed:0,notes:0,charms:0,score:0,jumps:0,vy:0,x:0,z:0,aimX:0,aimZ:-1,dash:0,cool:0,flip:0,step:0,chain:0,chainTime:0,warning:0}
   for(const item of items)item.root.visible=true
   for(const stop of stops)stop.root.visible=true
   for(const a of particles){a.m.visible=false;a.life=0}
   for(const g of trails)g.visible=false
   near=null;beatGame=null;worldTime=0
   $('combo').textContent='';$('interact').hidden=true
   if(document.fullscreenElement)screen.orientation?.lock?.('landscape').catch(()=>{})
   hud()
 }
 function help(){
   const row=(ic,txt,bind)=>'<div class="row"><i>'+icon(ic)+'</i><span>'+txt+'</span><kbd>'+bind+'</kbd></div>'
   panel('help','SHIBUYA  •  01','How to play',
    '<p>Collect 12 notes and 3 blossoms. Reach the striped gates before time runs out.</p>'+
    row('wave','Move with the left stick. Tap ↻ to look back.','WASD / R')+
    row('jump','Tap Jump again in the air to flip for high pickups.','Space')+
    row('dash','Dash on the beat for a longer burst and bonus points.','Shift')+
    row('note','Enter a cyan ring and play along for extra time.','E → Space')+
    row('camera','Freeze the scene, orbit, pose and save a photo.','P')+
    row('pause','Pause or resume your run.','Esc'),[['Got it',home,'primary']])
 }
 function closet(){
   panel('outfits','DRESSING ROOM',styles[prefs.style][0],'<div id="swatches" class="flex"></div><p id="req">Choose your jacket color</p>',[['Done',home,'primary']])
   styles.forEach(([name,a,b],i)=>{
     const el=document.createElement('button'),has=prefs.colors.includes(i)
     el.className='swatch'+(prefs.style===i?' picked':'');el.style.background='linear-gradient(135deg,#'+a+' 55%,#'+b+' 56%)'
     el.setAttribute('aria-label',name);if(!has)el.innerHTML=icon('lock')
     el.onclick=()=>{if(!has){$('req').textContent=name+' · '+unlocks[i];return}
       prefs.style=i;selectStyle(i);store(prefs);closet()}
     $('swatches').append(el)
   })
 }
 function pause(){
   if(mode!=='run'&&mode!=='beat')return
   pausedMode=mode
   panel('pause','SHIBUYA TWILIGHT','Paused','<p>'+p.notes+' notes &nbsp; · &nbsp; '+p.charms+' blossoms &nbsp; · &nbsp; '+p.score+' pts</p>',
     [['Title',home],['Restart',start],['Resume',resume,'primary']])
   audio.pause()
 }
 function resume(){audio.wake();change(pausedMode)}
 function end(win){
   p.left=win?p.left:0;p.dash=0
   for(const g of trails)g.visible=false
   pos.y=0
   const bonus=win?Math.ceil(p.left)*25:0
   p.score+=bonus
   const prizes=win?[unlock('colors',2,false),unlock('poses',3,false)].filter(Boolean):[]
   prefs.best=Math.max(p.score,prefs.best);store(prefs)
   audio.fx(win?'win':'miss')
   panel(win?'win':'loss',win?'CROSSING CLEARED':'THE LAST TRAIN',win?'Made it!':'Gates closed',
    '<p>'+p.notes+' notes &nbsp; · &nbsp; '+p.charms+' blossoms &nbsp; · &nbsp; '+p.score+' pts<br>Best '+prefs.best+' pts'+(bonus?' &nbsp; · &nbsp; Time bonus +'+bonus:'')+'</p>'+
    (prizes.length?'<p class="gold">Unlocked '+prizes.join(' & ' )+'</p>':''),
    [['Title',home],...(win?[['Photo',photo]]:[]),[win?'Run again':'Try again',start,'primary']])
 }
 function moveInput(){
    let x=stick.x+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
    let z=stick.z+Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
    x*=direction;z*=direction
    let len=Math.hypot(x,z)
    if(len<.12)return [0,0]
    p.aimX=x/len;p.aimZ=z/len
    return [x/Math.max(len,1),z/Math.max(len,1)]
 }
 function onBeat(){
   const delta=(audio.firstBeat()-audio.clock)/beat
   return Math.abs(delta-Math.round(delta))<.18
 }
 function jump(){
   if(mode!=='run'||p.jumps>=2)return
   p.vy=p.jumps?6.69:7.53
   if(p.jumps)p.flip=.54
   audio.fx('jump',p.jumps++)
 }
 function dash(){
   if(mode!=='run'||p.cool>0)return
   moveInput()
   const perfect=onBeat()
   p.cool=1.04;p.dash=perfect?.266:.193;p.dx=p.aimX;p.dz=p.aimZ
   audio.fx('dash');burst(pos.x,.63+pos.y,pos.z)
   if(perfect){p.score+=75;toast('On beat!   +75',.7)}
 }
 function photo(){
   if(mode!=='run'&&mode!=='win')return
   photoFrom=mode;photoRot=root.rotation.y;savedPosition.copy(pos)
   change('photo');angle=-.34;pitch=.071;pose=photoFrom==='win'?3:1
   for(const g of trails)g.visible=false
   $('cameraView').classList.remove('clean');$('pose').textContent=poses[pose]
   $('zoom').value=3.65;$('photoHint').hidden=false
   root.rotation.y=0;pos.y=0
   autoHint=moment+2.6
 }
 function exitPhoto(){
   pos.copy(savedPosition);root.rotation.y=photoRot
   change(photoFrom);if(mode==='win')$('overlay').classList.add('show')
 }
 function savePhoto(){
   audio.fx('snap');draw()
   const data=$('game').toDataURL('image/png')
   const name='Shibuya-'+Date.now()+'.png'
   if(window.Capacitor?.isNativePlatform?.()){
    window.Capacitor.nativePromise('Gallery','save',{data:data.split(',')[1],name}).then(()=>toast('Saved to Pictures')).catch(()=>toast('Hide controls to take a screenshot'))
   }else{
    const a=document.createElement('a');a.href=data;a.download=name;a.click();toast('Photo captured')
   }
 }
 function beginBeat(){
   if(mode!=='run'||!near)return
   change('beat');audio.wake()
   beatGame={stop:near,start:audio.firstBeat(),times:[0,1,2,3,4,4.5,5,6],hit:0,combo:0,best:0,done:new Set()}
   $('venue').textContent=near.name.toUpperCase()+'  •  128 BPM'
   $('beats').innerHTML=beatGame.times.map(()=>'<i>'+icon('note')+'</i>').join('')
   $('judgement').textContent='Get ready!';$('streak').textContent='0 / 8'
 }
 function beatTap(){
   if(mode!=='beat')return
   const b=beatGame,now=audio.clock-b.start
   let delta=Infinity,index=-1
   b.times.forEach((time,i)=>{
     const d=Math.abs(now-time*beat)
     if(!b.done.has(i)&&d<delta){delta=d;index=i}
   })
   if(delta<.152){
     b.done.add(index);b.hit++;b.combo++;b.best=Math.max(b.best,b.combo)
     p.score+=delta<.077?300:150
     $('judgement').textContent=delta<.077?'Perfect!':'Good!'
     audio.fx('beat');$('streak').textContent=b.combo+'× combo'
   }else{b.combo=0;$('judgement').textContent='Off beat';audio.fx('miss')}
 }
 function rhythmTick(){
   const b=beatGame,now=(audio.clock-b.start)/beat
   b.times.forEach((time,i)=>{
     if(now>time+.325&&!b.done.has(i)){
       b.done.add(i);b.combo=0;$('judgement').textContent='Miss';$('streak').textContent=b.hit+' / 8'
     }
     const el=$('beats').children[i];el.hidden=b.done.has(i)
     el.style.left=(18+(time-now)*26)+'%'
   })
   if(now>7.18){
     b.stop.root.visible=false;p.left+=b.hit;near=null;change('run')
     const prizes=[]
     if(b.hit>=4)prizes.push(unlock('colors',1,false))
     if(b.best>=5)prizes.push(unlock('poses',2,false))
     toast(b.hit+'/8   ·   +'+b.hit+'s'+prizes.filter(Boolean).map(n=>'   ·   '+n).join(''),2.6)
     hud()
   }
 }
 function label(id,value){
   const el=$(id)
   if(el.textContent!==String(value))el.textContent=value
 }
 function hud(){
   const time=Math.max(0,Math.ceil(p.left))
   label('time',String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0'))
   $('timer').classList.toggle('danger',time<=10)
   label('dist',Math.max(0,Math.ceil(pos.z-finishZ))+' m')
   $('progress').style.width=clamp(pos.z/finishZ*100,1,100)+'%'
   label('notes',p.notes);label('flowers',p.charms)
   $('dash').classList.toggle('cool',p.cool>0)
   $('dash').classList.toggle('pulse',p.cool<=0&&onBeat())
   $('interact').hidden=!near
   const enough=p.notes>=needed&&p.charms>=petals
   const str=near?'Play for extra time  ·  E':direction<0?'Looking back   ·   Tap ↻ to face the gates':enough?'Reach the crossing  ↑':pos.z<-77?'Missing pickups · Tap ↻ to look back':p.elapsed<5?'Collect 12 notes and 3 blossoms before the gates close':p.left<10?'Hurry! The gates are closing':''
   if($('hint').textContent!==str)$('hint').textContent=str
   label('combo',p.chainTime>.92&&p.chain>=3?p.chain+'×':'')
 }
 function tick(dt){
   p.left-=dt;p.elapsed+=dt
   if(p.left<=0){end(false);return}
   p.cool=Math.max(p.cool-dt,0);p.dash=Math.max(p.dash-dt,0);p.flip=Math.max(p.flip-dt,0)
   p.chainTime=Math.max(p.chainTime-dt,0)
   const [ix,iz]=moveInput(),k=1-Math.exp(-dt*16)
   p.x=mix(p.x,ix*5.58,k);p.z=mix(p.z,iz*5.58,k)
   const vx=p.dash?p.dx*18:p.x,vz=p.dash?p.dz*18:p.z
   const speed=Math.hypot(vx,vz),turn=speed>.15?wrap(Math.atan2(vx,vz)-root.rotation.y):0
   root.rotation.y+=turn*(1-Math.exp(-dt*16))
   pos.x=clamp(pos.x+vx*dt,-4.02,4.02);pos.z=clamp(pos.z+vz*dt,finishZ,2.8)
   p.vy-=19.35*dt;pos.y+=p.vy*dt
   if(pos.y<=0){p.jumps=0;pos.y=p.vy=0}
   if(speed>.33&&!p.jumps){
     p.step-=dt*speed
     if(p.step<=0){p.step=1.32;audio.fx('step')}
   }
   p.speed=clamp(speed/5.6,0,1);p.turn=clamp(turn,-1,1)
   for(let j=0;j<trails.length;j++){
     const m=trails[j];m.visible=!!p.dash;if(!m.visible)continue
     const side=j%2?1:-1,d=.9+.24*(j%3)
     m.position.set(pos.x-p.dx*d+side*p.dz*.37,pos.y+.36+j*.23,pos.z-p.dz*d-side*p.dx*.37)
     m.rotation.y=Math.atan2(p.dx,p.dz);m.scale.z=1.3+sin(worldTime*40+j)*.6
   }
   for(let a of particles){
     if(a.life<=0)continue
     a.life-=dt;a.v.y-=5*dt;a.m.position.addScaledVector(a.v,dt);a.m.rotation.z+=dt*6
     a.m.visible=a.life>0;a.m.scale.setScalar(Math.max(0,a.life*2))
   }
   for(let o of items){
     if(!o.root.visible)continue
     if((pos.x-o.x)**2+(pos.z-o.z)**2<1.16&&Math.abs(pos.y+1.02-o.y)<1.08){
       o.root.visible=false;burst(o.x,o.y,o.z)
       if(o.charm){p.charms++;audio.fx('flower');if(p.charms===6)unlock('colors',3)}
       else{p.notes++;audio.fx('note',p.notes)}
       p.chain=p.chainTime>0?p.chain+1:1;p.chainTime=1.46
       p.score+=(o.charm?300:100)+25*Math.min(10,p.chain-1)
     }
   }
   near=stops.find(o=>o.root.visible&&Math.hypot(pos.x-o.x,pos.z-o.z)<2.13)
   if(p.left<10||pos.z<-72){
     p.warning-=dt
     if(p.warning<0){audio.fx('bell');p.warning=p.left<10?.53:.91}
   }
   if(pos.z<=finishZ+.15&&p.notes>=needed&&p.charms>=petals){end(true);return}
 }
 function cameraAt(target,yaw,tilt,r){
   const dx=sin(yaw)*cos(tilt),dz=cos(yaw)*cos(tilt)
   r=Math.min(r,(4.38-Math.sign(dx)*target.x)/Math.max(.01,Math.abs(dx)))
   camera.position.copy(target).addScaledVector(vec(dx,sin(tilt),dz),r)
   camera.lookAt(target);return r
 }
 function draw(dt=0,prepare){
   const homeView=['home','outfits','help'].includes(mode)
   let focus=0,blur=0,params={}
   if(homeView){
     const x=-Math.min(1.13,camera.aspect*.456)
     camera.fov=36;camera.position.set(x,1.31,2.84);camera.lookAt(x,1.465+.009*sin(viewTime*.72),0)
     root.position.set(0,0,0);root.rotation.y=-.38;params={pose:1,title:true}
   }else if(mode==='photo'){
     camera.fov=45
     const r=+$('zoom').value
     const dx=sin(angle)*cos(pitch)*r,dz=cos(angle)*cos(pitch)*r
     pos.x=clamp(savedPosition.x,Math.min(0,-4.3-dx),Math.max(0,4.3-dx))
     pos.z=Math.max(savedPosition.z,finishZ-1-dz)
     const target=vec(pos.x,clamp(1.17+(3.04-r)*.327,1.07,1.63),pos.z)
     focus=cameraAt(target,angle,pitch,r)
     blur=+$('blur').value
     params={pose,frozen:true}
     $('photoHint').hidden=moment>autoHint
   }else if(mode==='win'){
     camera.fov=49;camera.position.set(pos.x-1.32,1.38,pos.z+3.34)
     camera.lookAt(pos.x-1.32,1.18,pos.z);root.rotation.y=-.34;params={pose:2}
   }else{
     camera.fov=56+(p.dash?5:0)
     const offset=1.21*direction
     camera.position.set(clamp(pos.x*.76+offset,-3.56,3.56),3.22+pos.y*.36,pos.z+direction*4.92)
     camera.lookAt(pos.x*.89+offset*.45,1.057+pos.y*.56,pos.z-direction*3.09)
     params={speed:p.speed||0,air:!!p.jumps,vy:p.vy,turn:p.turn||0,dash:!!p.dash,flip:p.flip?1-p.flip/.54:0}
   }
   camera.updateProjectionMatrix()
   prepare?.()
   hero.animate(viewTime,dt,params)
   for(const stop of stops){
     const close=Math.abs(pos.z-stop.z)<29
     for(const object of stop.root.children)object.visible=close
   }
   for(let item of items){
     if(!item.root.visible)continue
     item.model.visible=Math.abs(pos.z-item.z)<26
     item.root.children[1].visible=Math.abs(pos.z-item.z)<11
     item.root.position.y=item.y+.123*sin(worldTime*2.7+item.z)
     item.root.children[1].position.y=.035-item.root.position.y
     item.model.rotation.y=sin(worldTime*2.17+item.z)*.69
     item.model.rotation.z=.13*sin(worldTime*3.12+item.x)
   }
   display.draw(root,focus,blur)
 }
 function click(id,fn){$(id).onclick=fn}
 function press(id,fn){$(id).onpointerdown=e=>{e.preventDefault();fn()}}
 click('start',start);click('help',help);click('wardrobe',closet);click('pause',pause)
 function reverse(){
   if(mode!=='run')return
   direction*=-1;p.x=p.z=p.aimX=0;p.aimZ=-direction
   display.action(true)
 }
 click('reverse',reverse)
 click('sound',()=>{prefs.sound=!prefs.sound;soundUI();store(prefs);audio.wake()})
 click('fullscreen',async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen()
    else{await document.documentElement.requestFullscreen();await screen.orientation?.lock?.('landscape').catch(()=>{})}}
    catch{toast('Fullscreen unavailable here')}
 })
 press('jump',jump);press('dash',dash);press('interact',beginBeat);press('tap',beatTap)
 click('photo',photo);click('back',exitPhoto);click('snap',savePhoto)
 click('pose',()=>{
   pose=prefs.poses[(prefs.poses.indexOf(pose)+1)%prefs.poses.length];$('pose').textContent=poses[pose]
 })
 click('color',()=>{
   prefs.style=prefs.colors[(prefs.colors.indexOf(prefs.style)+1)%prefs.colors.length]
   selectStyle(prefs.style);store(prefs);toast(styles[prefs.style][0])
 })
 click('clean',()=>{$('cameraView').classList.add('clean')})
 const pad=$('stick')
 function move(e){
   if(e.pointerId!==stick.id)return
   const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,s=Math.max(r.width*.36,Math.hypot(x,z))
   stick.x=x/s;stick.z=z/s
   $('knob').style.transform='translate('+stick.x*r.width*.31+'px,'+stick.z*r.height*.31+'px)'
 }
 pad.onpointerdown=e=>{if(stick.id===null){stick.id=e.pointerId;pad.setPointerCapture(e.pointerId);move(e)}}
 pad.onpointermove=move
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.z=0;$('knob').style.transform=''}}
 const surface=$('game')
 surface.onpointerdown=e=>{
   if(mode!=='photo')return
   drag={x:e.clientX,y:e.clientY,id:e.pointerId};surface.setPointerCapture(e.pointerId)
 }
 surface.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return
   angle-=(e.clientX-drag.x)*.011;pitch=clamp(pitch+(e.clientY-drag.y)*.008,-.144,.9)
   drag.x=e.clientX;drag.y=e.clientY
 }
 surface.onpointerup=surface.onpointercancel=()=>{drag=null;$('cameraView').classList.remove('clean')}
 window.addEventListener('keydown',e=>{
   if(e.target.tagName==='INPUT'&&e.code!=='Escape'&&e.code!=='KeyP'||e.ctrlKey||e.metaKey)return
   if(e.code==='Space')e.preventDefault()
   if(e.repeat)return
   audio.wake();keys.add(e.code)
   if(e.code==='Escape'){
     if(mode==='pause')resume();else if(mode==='photo')exitPhoto()
     else if(mode==='outfits'||mode==='help')home();else pause()
   }else if(e.code==='Enter'&&mode==='home')start()
   else if(e.code==='KeyP'&&mode==='photo')exitPhoto()
   else if(e.code==='Space'&&mode==='beat')beatTap()
   else if(mode==='run'){
     if(e.code==='Space')jump()
     if(['ShiftLeft','ShiftRight','KeyX'].includes(e.code))dash()
     if(e.code==='KeyE')beginBeat()
     if(e.code==='KeyP')photo()
     if(e.code==='KeyR')reverse()
   }
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',release)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();audio.pause()}else if(mode!=='pause'&&moment>1)audio.wake()
 })
 window.addEventListener('contextmenu',e=>e.preventDefault())
 window.addEventListener('resize',()=>{display.resize();if(innerHeight>innerWidth)pause()})
 home()
 let windowTime=0,frames=0,slow=0
 function update(now){
   let dt=clamp((now-last)/1000,0,.1);last=now;moment+=dt
   if(notice<moment)$('toast').classList.remove('show')
   if(!['photo','pause','beat'].includes(mode))worldTime+=dt
   if(mode!=='pause'&&mode!=='photo')viewTime+=dt
   if(mode==='run'){
     let remain=dt
     while(remain>0&&mode==='run'){
       const slice=Math.min(1/90,remain);tick(slice);remain-=slice
     }
     hud()
   }else if(mode==='beat')rhythmTick()
   if(mode==='run'||mode==='home'){
     frames++;windowTime+=dt
     if(windowTime>=2.5){
       const fps=frames/windowTime
       if(fps<54)slow++;else slow=0
       if(slow>=2&&display.scale>.66){display.resize(Math.max(.66,display.scale-.13));slow=0}
       windowTime=frames=0
     }
   }
   return {worldTime,left:p.left,dt:mode==='pause'?0:Math.min(.04,dt)}
 }
 if(__TEST__) window.inspectGame=()=>({p,pos,mode,worldTime,stick,beatGame,audio,items,prefs,root})
 return {update,draw}
}
