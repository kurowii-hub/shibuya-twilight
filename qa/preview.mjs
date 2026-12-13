import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
export async function launch(path='SHIBUYA TWILIGHT.html'){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--no-first-run','--disable-background-timer-throttling']})
 const page=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:+process.env.DPR||1,isMobile:true,hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(String(e))})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.type(),m.text().slice(0,2800))})
 await page.goto(pathToFileURL(path).href)
 await page.waitForSelector('#load',{state:'hidden',timeout:24000})
 const snap=name=>page.screenshot({path:'qa/'+name+'.png',timeout:15000})
 console.log(await page.evaluate(()=>{
  const gl=document.querySelector('canvas').getContext('webgl2')
  return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),gl.drawingBufferWidth,gl.drawingBufferHeight]
 }))
 return {browser,page,snap,errors}
}
if(process.argv[1]?.endsWith('preview.mjs')){
 const {browser,snap,page}=await launch()
 await page.waitForTimeout(850);await snap('home')
 await browser.close()
}
