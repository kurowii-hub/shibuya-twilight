// 128 BPM, four sixteenth notes per beat. All instruments share one Web Audio clock.
export const beat=60/128
export function soundscape(){
 let ctx,bus,noise,next=0,n=0,playing=false,enabled=true
 const chords=[[53,57,60,64,67],[52,55,59,62,67],[50,53,57,60,64],[48,52,55,59,62],
               [46,50,53,57,60],[48,52,55,58,62],[45,49,52,55,59],[50,53,57,60,64]]
 const hook=[9,-1,12,16,-1,19,16,-1,12,-1,-1,9,7,-1,4,7, 7,-1,11,14,-1,-1,16,19,-1,16,14,-1,11,-1,7,-1,
             7,-1,5,7,12,-1,16,-1,19,-1,21,19,-1,16,12,-1, 14,-1,12,-1,-1,7,9,12,7,-1,-1,4,5,7,-1,-1]
 const hz=m=>440*2**((m-69)/12)
 function tone(freq,at,len,vol,type='sine',end=0,attack=.009){
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.type=type;o.frequency.setValueAtTime(freq,at)
   if(end)o.frequency.exponentialRampToValueAtTime(end,at+len)
   g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(vol,at+attack)
   g.gain.exponentialRampToValueAtTime(.0001,at+len)
   o.connect(g);g.connect(bus);o.start(at);o.stop(at+len+.01)
 }
 function hiss(at,vol,len,cut,end=cut){
   const o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
   o.buffer=noise;f.type='bandpass';f.frequency.setValueAtTime(cut,at);f.frequency.exponentialRampToValueAtTime(end,at+len)
   o.connect(f);f.connect(g);g.connect(bus)
   g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+len)
   o.start(at);o.stop(at+len)
 }
 function sequence(){
   if(!ctx||!playing||!enabled||ctx.state!=='running')return
   if(next<ctx.currentTime)next=ctx.currentTime+.02
   while(next<ctx.currentTime+.13){
    const a=next,k=n%16,bar=Math.floor(n/16)%8,notes=chords[bar],m=hook[n%64]
    if(k%4===0||k===11)tone(154,a,.238,.29,'sine',43)
    if(k%8===4){hiss(a,.139,.168,2160);tone(188,a,.115,.079,'triangle',105)}
    if(k%2===0)hiss(a,k%4?.063:.039,k===14?.126:.059,8700)
    if([0,3,6,8,10,14].includes(k)){
     tone(hz(notes[0]-12+(k===6?12:k===14?7:0)),a,.37,.145,'triangle')
    }
    if([0,6,11].includes(k))for(let i=1;i<5;i++){
     tone(hz(notes[i]),a+i*.011,.77,.049,'sine',0,.019)
     tone(hz(notes[i]+12)*1.002,a+i*.011,.31,.008,'triangle')
    }
    if(m>=0){
     const pitch=hz(60+m+(bar>=4&&k>11?5:0))
     tone(pitch,a,.315,.052,'triangle')
     tone(pitch*2.001,a,.19,.008,'square')
     tone(pitch,a+beat*.75,.27,.015)
    }
    n++;next+=beat/4
   }
 }
 setInterval(sequence,38)
 function wake(){
   if(!ctx){
     ctx=new AudioContext({latencyHint:'interactive'})
     bus=ctx.createGain();bus.gain.value=enabled?.56:0
     const limiter=ctx.createDynamicsCompressor();bus.connect(limiter);limiter.connect(ctx.destination)
     noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
     const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   playing=true;sequence()
 }
 function fx(id,v=0){
   if(!enabled||!ctx)return
   const a=ctx.currentTime
   switch(id){
    case 'note':case 'flower':case 'win':
      (id==='note'?[0,7]:id==='flower'?[0,4,7,12]:[0,4,7,11,12,16,19]).forEach((o,i)=>{
        tone(hz(72+o+v%5),a+i*.067,.45,.128);tone(hz(84+o+v%5),a+i*.067,.25,.026,'triangle')
      });break
    case 'jump':tone(275+v*70,a,.186,.122,'triangle',740+v*177);break
    case 'dash':hiss(a,.309,.41,9000,260);tone(177,a,.26,.063,'sine',55);break
    case 'step':hiss(a,.099,.07,1000);tone(114,a,.061,.06,'sine',76);break
    case 'bell':for(let f of [824,1241,1662,2257])tone(f,a,.53,.058,'sine');break
    case 'beat':tone(880,a,.143,.164,'triangle');hiss(a,.14,.116,2100);break
    case 'miss':tone(241,a,.263,.093,'triangle',107);break
    case 'snap':hiss(a,.19,.085,4000);hiss(a+.115,.136,.08,1350);break
    default:tone(657,a,.139,.094,'triangle',1091)
   }
 }
 return {wake,fx,enable(on){enabled=on;if(ctx)bus.gain.setTargetAtTime(on?.56:0,ctx.currentTime,.024)},
   pause(){if(ctx)ctx.suspend().catch(()=>{})},get clock(){return ctx?.currentTime??performance.now()/1000},
   firstBeat(){return (enabled?next+(4-n%4)%4*beat/4:Math.ceil(this.clock/beat)*beat)+beat*3}}
}
