import {launch} from './preview.mjs'
const {browser,page,snap,errors}=await launch()
try{
 await page.waitForTimeout(480);await snap('home')
 await page.tap('#start');await page.waitForTimeout(510);await snap('street')
 await page.keyboard.down('w');await page.waitForTimeout(865);await snap('run')
 await page.keyboard.press('Space');await page.waitForTimeout(190);await snap('air')
 await page.keyboard.press('Space');await page.waitForTimeout(175);await snap('flip')
 await page.keyboard.up('w');await page.waitForTimeout(880)
 await page.tap('#photo');await page.waitForTimeout(240);await snap('photo')
 await page.tap('#pose');await page.waitForTimeout(330);await snap('relax')
 await page.tap('#back');await page.keyboard.down('w')
 console.log(await page.evaluate(async()=>{
    const t=[]
    for(let i=0;i<180;i++)t.push(await new Promise(requestAnimationFrame))
    return {fps:179000/(t.at(-1)-t[0]),ms:t.slice(1).map((x,i)=>x-t[i]).sort((a,b)=>a-b)[169],w:document.querySelector('canvas').width}
 }))
 await page.keyboard.up('w');await snap('middle')
 console.log(errors)
}finally{await browser.close()}
