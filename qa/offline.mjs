import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},offline:true})
 const remote=[],errors=[]
 page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())})
 page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(dest,...rest){
    if(dest===this.context.destination){
      const analyser=this.context.createAnalyser()
      connect.call(this,analyser)
      const data=new Float32Array(analyser.fftSize)
      window.level=()=>{
        analyser.getFloatTimeDomainData(data)
        return Math.sqrt(data.reduce((a,v)=>a+v*v,0)/data.length)
      }
    }
    return connect.call(this,dest,...rest)
  }
 })
 await page.goto(pathToFileURL('SHIBUYA TWILIGHT.html').href)
 await page.waitForSelector('#load',{state:'hidden'})
 await page.waitForTimeout(400)
 await page.screenshot({path:'qa/title-wide.png'})
 await page.click('#start');await page.waitForTimeout(1000)
 const sound=await page.evaluate(()=>window.level())
 await page.click('#sound');await page.waitForTimeout(600)
 const muted=await page.evaluate(()=>window.level())
 assert.ok(sound>0.001&&muted<0.0001)
 await page.setViewportSize({width:390,height:844})
 assert.ok(await page.locator('#rotate').isVisible())
 await page.setViewportSize({width:844,height:390})
 assert.ok(await page.locator('#rotate').isHidden())
 assert.deepEqual(remote,[]);assert.deepEqual(errors,[])
 console.log({sound,muted,remote,errors})
}finally{await browser.close()}
