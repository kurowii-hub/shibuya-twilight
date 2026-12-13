import {createServer} from 'node:http'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const port=18447
const adb=(...args)=>execFileSync(process.env.ADB||'../AndroidTooling/Sdk/platform-tools/adb.exe',args,{encoding:'utf8'})
const token=Math.random().toString(36).slice(2)
function benchmark(){
 let stream=[],n=0
 const send=(data)=>fetch(location.pathname,{method:'POST',body:JSON.stringify(data)})
 window.onerror=(msg,src,line,col,err)=>send({err:msg,line,col,stack:err?.stack?.slice(0,300)})
 console.error=(...args)=>send({err:String(args.join(' ')).slice(0,1900)})
 const proto=WebGL2RenderingContext.prototype
 let calls=0,tris=0
 for(const key of ['drawElements','drawArrays']){
  const original=proto[key];proto[key]=function(...args){calls++;tris+=args[key==='drawElements'?1:2]/3;return original.apply(this,args)}
 }
 function go(){
  const canvas=document.querySelector('#game')
  const gl=canvas.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const info={renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2',view:[innerWidth,innerHeight,devicePixelRatio]}
  send(info)
  document.getElementById('start').click()
  document.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,code:'KeyW'}))
  let from=performance.now(),previous=from,result=[]
  function benchmarkFrame(time){
    stream.push(time-previous);previous=time
    if(time-from>=2000){
      n++
      let sample={n,fps:Math.round(stream.length*10000/(time-from))/10,p95:Math.round(stream.sort((a,b)=>a-b)[Math.floor(stream.length*.95)]),calls:Math.round(calls/stream.length),tris:Math.round(tris/stream.length),width:canvas.width,height:canvas.height}
      result.push(sample);send(sample)
      stream=[];calls=tris=0;from=time
      if(n>=8){
        document.querySelector('#pause').click()
        document.querySelector('article button').click()
        send({finish:true,info,result});return
      }
    }
    requestAnimationFrame(benchmarkFrame)
  }
  requestAnimationFrame(benchmarkFrame)
 }
 window.addEventListener('load',()=>{
   let check=setInterval(()=>{if(document.querySelector('#load').hidden){clearInterval(check);go()}},180)
 })
}
const html=readFileSync('SHIBUYA TWILIGHT.html','utf8').replace('<head>','<head><script>('+benchmark.toString()+')()</script>')
const server=createServer((req,res)=>{
 if(req.url!=='/'+token){res.writeHead(404);res.end();return}
 if(req.method==='GET'){
   res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store')
   console.log('Loading game');res.end(html);return
 }
 let buffer='';req.on('data',c=>buffer+=c)
 req.on('end',()=>{
   res.end('ok')
   const d=JSON.parse(buffer)
   console.log(d)
   if(d.finish){writeFileSync('qa/android-fps.json',JSON.stringify(d,null,2));setTimeout(stop,500)}
 })
})
let timer
function stop(){
 clearTimeout(timer);server.close();adb('reverse','--remove','tcp:'+port)
}
server.listen(port,'127.0.0.1',()=>{
 adb('reverse','--no-rebind','tcp:'+port,'tcp:'+port)
 console.log(adb('shell','am','start','-a','android.intent.action.VIEW','-d','http://127.0.0.1:'+port+'/'+token,'com.android.chrome'))
 timer=setTimeout(()=>{console.warn('No complete benchmark received');process.exitCode=1;stop()},50000)
})
