import {launch} from './preview.mjs'
import assert from 'node:assert/strict'
const {browser,page,snap,errors}=await launch('qa/tmp/test.html')
page.setDefaultTimeout(7200)
const state=()=>page.evaluate(()=>{
 const {p,pos,mode,worldTime,stick,prefs}=inspectGame()
 return {mode,worldTime,stick,p,pos:pos.toArray(),prefs}
})
const mode=async name=>assert.equal((await state()).mode,name)
const session=await page.context().newCDPSession(page)
const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
async function point(el,id){
 const {x,y,width,height}=await page.locator('#'+el).boundingBox()
 return {id,x:x+width/2,y:y+height/2,radiusX:2,radiusY:2}
}
async function walk(x,z){
 await page.evaluate(async([x,z])=>{
   const keys=new Set()
   function drive(code,on){
     if(keys.has(code)===on)return
     if(on)keys.add(code);else keys.delete(code)
     window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
   }
   const start=performance.now()
   while(performance.now()-start<7500){
     const {pos,mode,p}=inspectGame(),dx=x-pos.x,dz=z-pos.z
     if(mode!=='run'||Math.hypot(dx,dz)<.43)break
     drive('KeyA',dx<-.23);drive('KeyD',dx>.23);drive('KeyW',dz<-.23);drive('KeyS',dz>.23)
     await new Promise(requestAnimationFrame)
   }
   for(let code of keys)drive(code,false)
 },[x,z])
}
try{
 await page.waitForTimeout(500);await snap('home')
 await page.tap('#help');await snap('help');await page.tap('article .primary')
 await page.tap('#wardrobe');await snap('closet');await page.tap('article .primary')
 await page.tap('#start');await mode('run')
 await page.waitForTimeout(320);await snap('street')
 const move=await point('stick',1),jump=await point('jump',2),dash=await point('dash',3)
 move.y-=45
 await touch('Start',move);await page.waitForTimeout(340)
 await touch('Start',move,jump);await touch('End',jump)
 await page.waitForTimeout(130)
 let s=await state()
 assert.ok(s.pos[2]<-1&&s.pos[1]>0&&s.stick.z<-.8)
 await touch('Start',move,jump);await touch('End',jump)
 await page.waitForTimeout(137)
 assert.equal((await state()).p.jumps,2)
 await snap('flip')
 await touch('Start',move,dash)
 s=await state()
 assert.ok(s.p.cool>0&&s.stick.z<-.8)
 await snap('dash');await touch('End');await page.waitForTimeout(700)
 console.log('Simultaneous move, jump, double jump and dash passed')
 assert.equal((await state()).stick.z,0)
 await page.tap('#reverse');await snap('return');await page.tap('#reverse')
 await page.tap('#photo');await mode('photo')
 await page.waitForTimeout(360);const frozen=await state();await snap('photo')
 await page.tap('#pose')
 await page.locator('#zoom').evaluate(el=>el.value=1.74)
 await page.waitForTimeout(150);await snap('face')
 await page.mouse.move(410,178);await page.mouse.down();await page.mouse.move(531,197,{steps:8});await page.mouse.up()
 await snap('profile')
 assert.equal((await state()).worldTime,frozen.worldTime)
 const dl=page.waitForEvent('download')
 await page.tap('#snap');const file=await dl
 assert.ok(file.suggestedFilename().endsWith('.png'))
 await page.tap('#clean');await page.touchscreen.tap(331,151);await page.tap('#back');await mode('run')
 console.log('Time freeze, orbit, pose, hide UI and PNG export passed')
 await page.tap('#pause');await mode('pause');await snap('pause')
 await page.getByText('Restart',{exact:true}).tap()
 for(let n=0;n<3;n++)await walk(0,-3.4-n*3.31)
 await walk(-3.51,-10);await walk(-3.5,-15);await snap('venue')
 await page.tap('#interact');await mode('beat')
 await snap('beat')
 await page.evaluate(async()=>{
   const {audio,beatGame}=inspectGame()
   for(let time of beatGame.times){
    while(audio.clock<beatGame.start+time*60/128)await new Promise(requestAnimationFrame)
    document.getElementById('tap').dispatchEvent(new PointerEvent('pointerdown'))
   }
 })
 await page.waitForFunction(()=>inspectGame().mode==='run')
 s=await state();console.log('Rhythm results',s.p.left,s.prefs)
 assert.ok(s.prefs.colors.includes(1)&&s.prefs.poses.includes(2))
 const targets=await page.evaluate(()=>inspectGame().items.map(({x,z,y,charm})=>({x,z,y,charm})).sort((a,b)=>b.z-a.z))
 for(let target of targets){
   if(target.z>-16)continue
   if(target.y>1.5){
     await walk(target.x,target.z+1.45)
     await page.keyboard.press('Space')
   }
   await walk(target.x,target.z)
   if(target.z<-36&&target.z>-39)await snap('performer')
   if(target.z<-77&&target.z>-81)await snap('crossing')
 }
 await walk(0,-84.5)
 await page.waitForFunction(()=>inspectGame().mode==='win')
 await page.waitForTimeout(420);await snap('victory');s=await state()
 console.log('Completed run',s.p.notes,s.p.charms,s.p.score,s.p.left)
 assert.ok(s.p.notes>=12&&s.p.charms>=3&&s.prefs.colors.includes(2)&&s.prefs.poses.includes(3))
 await page.getByText('Photo',{exact:true}).tap();await page.tap('#color');await snap('pose')
 await page.tap('#back');await mode('win')
 await page.getByText('Run again',{exact:true}).tap()
 await page.evaluate(()=>{inspectGame().p.left=.3})
 await page.waitForFunction(()=>inspectGame().mode==='loss')
 await snap('loss');await page.getByText('Try again',{exact:true}).tap()
 await mode('run');assert.equal((await state()).p.notes,0)
 await page.reload();await page.waitForSelector('#load',{state:'hidden'})
 assert.ok((await state()).prefs.colors.includes(2))
 assert.deepEqual(errors,[])
 console.log('Win, loss, replay, reload persistence and console checks passed')
}catch(e){console.log(await state());await snap('failure');throw e}
finally{await browser.close()}
