import * as T from 'three'
export {T}
export const pi=Math.PI, sin=Math.sin,cos=Math.cos, clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
export const vec=(...a)=>new T.Vector3(...a)
export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group(); parent.add(g); g.position.set(x,y,z); return g
}
let seed=182
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const pick=list=>list[Math.floor(rand()*list.length)]
const colors=new Map()
export function rgb(hex){
  if(Array.isArray(hex))return hex
  if(!colors.has(hex)){
    const n=parseInt(hex.replace('#',''),16)
    colors.set(hex,[n>>16,(n>>8)&255,n&255].map(v=>v/255))
  }
  return colors.get(hex)
}
export function canvas(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.anisotropy=2;return t
}

const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry(1,1),ball=new T.SphereGeometry(1,10,7),low=new T.IcosahedronGeometry(1,0)
const m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler(),v=vec(),a=vec(),b=vec(),up=vec(0,1,0)
const tubes=new Map()
export class Batch {
  constructor(){this.p=[];this.n=[];this.c=[];this.uv=[];this.i=[]}
  geo(g,color,x=0,y=0,z=0,w=1,h=1,d=1,r=null,uv=null){
    m.compose(a.set(x,y,z),r?.isQuaternion?r:q.setFromEuler(e.set(...(r||[0,0,0]))),b.set(w,h,d));nm.getNormalMatrix(m)
    const {position:P,normal:N,uv:U}=g.attributes, t=this.p.length/3,C=rgb(color)
    for(let j=0;j<P.count;j++){
      v.fromBufferAttribute(P,j).applyMatrix4(m);this.p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(N,j).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z)
      this.c.push(...C)
      const u=U?.getX(j)||0,f=U?.getY(j)||0
      if(uv)this.uv.push(uv[0]+u*uv[2],uv[1]+f*uv[3]);else this.uv.push(u,f)
    }
    if(g.index){for(let j=0;j<g.index.count;j++)this.i.push(t+g.index.array[j])}
    else for(let j=0;j<P.count;j++)this.i.push(t+j)
    return this
  }
  box(x,y,z,w,h,d,c,rot){return this.geo(cube,c,x,y,z,w,h,d,rot)}
  oval(x,y,z,w,h,d,c,rot){return this.geo(ball,c,x,y,z,w,h,d,rot)}
  rock(x,y,z,w,h,d,c,rot){return this.geo(low,c,x,y,z,w,h,d,rot)}
  petal(x,y,z,w,h,c,flat=false){
    const i=this.p.length/3
    this.p.push(x-w,y,z,x+w,y,z,x+.28*w,y+(flat?0:h),z+(flat?-h:0))
    for(let j=0;j<3;j++){this.n.push(0,.8,.6);this.uv.push(0,0);this.c.push(...rgb(c))}
    this.i.push(i,i+1,i+2)
  }
  plane(x,y,z,w,h,c,rot,uv){return this.geo(plane,c,x,y,z,w,h,1,rot,uv)}
  rod(p1,p2,r,c,r2=r,n=8){
    const diff=vec(...p2).sub(vec(...p1)),len=diff.length(),ctr=vec(...p1).addScaledVector(diff,.5)
    const k=[r2/r,n].join('/')
    if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(r2/r,1,1,n))
    return this.geo(tubes.get(k),c,ctr.x,ctr.y,ctr.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,diff.normalize()))
  }
  path(points,r,c,n=12,sides=6){
    return this.geo(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>vec(...p))),n,r,sides),c)
  }
  geometry(){
    const geo=new T.BufferGeometry()
    for(const [name,array,size] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(array,size))
    geo.setIndex(this.i);return geo
  }
  draw(parent,material,outline=false){
    if(!this.p.length)return
    const mesh=new T.Mesh(this.geometry(),material);parent.add(mesh)
    if(outline)mesh.add(new T.Mesh(mesh.geometry,ink))
    return mesh
  }
}
export function shader(vs,fs,uniforms={},opts={}){
  return new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,value])=>[k,{value}])),toneMapped:false,...opts})
}
const ink=shader(`
void main(){
 vec3 p=position+normal*.0038;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_Position.z+=.00004;
}`,`void main(){gl_FragColor=vec4(.085,.045,.17,1.);}`,{},{side:T.BackSide})
export const vs=`
attribute vec3 color;
varying vec3 C,N,W;
varying vec2 U;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 W=p.xyz; C=color; U=uv;
 N=normalMatrix*normal;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const common=`
varying vec3 C,N,W;
varying vec2 U;
float fog(){float d=distance(W,cameraPosition);return min(.91,1.-exp(-.00037*d*d-.004*d));}
vec3 haze(vec3 col){return mix(col,mix(vec3(.76,.39,.62),vec3(1.,.65,.55),smoothstep(30.,95.,distance(W,cameraPosition))),fog());}
`
export const city=shader(vs,common+`
void main(){
 vec3 n=normalize(N);
 float light=dot(n,mat3(viewMatrix)*normalize(vec3(-.5,.62,-.55)));
 vec3 col=C*mix(vec3(.78,.75,.92),vec3(1.18,.99,1.03),step(.24,light));
 col+=vec3(.075,.025,.04)*smoothstep(1.,9.,W.y);
 gl_FragColor=vec4(haze(col),1.);
}`)
export const lit=shader(vs,common+`
void main(){gl_FragColor=vec4(haze(C),1.);}`)
export function textured(map,world=true,cut=false){
  return shader(vs,common+`
  uniform sampler2D tex;
  void main(){
    vec4 p=texture2D(tex,U);
    ${cut?'if(p.a<.42)discard;':''}
    gl_FragColor=vec4(${world?'haze(C*p.rgb)':'C*p.rgb'},1.);
  }`,{tex:map},{side:T.DoubleSide})
}
export const toon=shader(vs,common+`
uniform vec3 accent,cloth;
void main(){
 vec3 n=normalize(N);
 float l=dot(n,normalize(vec3(-.44,.73,.56)));
 vec3 c=C.r>1.9?accent:C.g>1.9?cloth:C;
 float warm=smoothstep(.67,.95,-n.x);
 float edge=smoothstep(.62,.83,1.-max(n.z,0.));
 vec3 shade=c*mix(vec3(.73,.61,.83),vec3(.987,.963,1.),step(.08,l));
 shade+=vec3(.033,.008,.056)*(1.-step(-.04,l));
 shade+=vec3(.28,.125,.18)*warm+vec3(.29,.17,.28)*edge;
 if(C.b>1.9)shade=vec3(C.rg,1.);
 gl_FragColor=vec4(shade,1.);
}`,{accent:rgb('ff337c'),cloth:rgb('fff2ee')})
export const accent=[2,0,0],cloth=[0,2,0]
const lightVS=`
attribute vec3 color; varying vec3 C;varying vec2 U;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*p; C=color;U=uv;
}`
export const glow=shader(lightVS,`
varying vec3 C;varying vec2 U;void main(){
 vec2 d=U*2.-1.;float f=max(0.,1.-length(d));
 gl_FragColor=vec4(C,f*f*.57);
}`,{},{depthWrite:false,blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide})

export function createDisplay(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false})
 const gl=renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):''
 const compact=/Adreno.*\b[345]\d\d\b|Mali-(T|G[35])|PowerVR/i.test(gpu)||(/Android/i.test(navigator.userAgent)&&(navigator.deviceMemory||4)<=3)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.04
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.045,190)
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
 const bloom=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const mirror=new T.WebGLRenderTarget(1,1), reflected=camera.clone(),dir=vec()
 let frame=0
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),null)
 quad.frustumCulled=false
 const screenVS='varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const bright=shader(screenVS,`
 varying vec2 U;
 uniform sampler2D src; uniform vec2 px;
 void main(){
   vec3 c=texture2D(src,U+px).rgb+texture2D(src,U-px).rgb+
          texture2D(src,U+vec2(px.x,-px.y)).rgb+texture2D(src,U+vec2(-px.x,px.y)).rgb;
   c*=.25;
   gl_FragColor=vec4(c*smoothstep(.68,.99,max(max(c.r,c.g),c.b)),1.);
 }`,{src:target.texture,px:new T.Vector2()})
 const finish=shader(screenVS,`
 varying vec2 U;
 uniform sampler2D src,light,zmap;
 uniform vec2 px; uniform float focus,blur;
 void main(){
  vec3 base=texture2D(src,U).rgb;
  vec3 halo=texture2D(light,U).rgb;
  if(blur>0.){
    float z=.045/(1.000237-texture2D(zmap,U).r);
    float coc=smoothstep(.34,2.3,abs(z-focus))*blur;
    if(coc>.05){
      for(int i=0;i<14;i++){
        float a=float(i)*2.4;
        base+=texture2D(src,U+px*vec2(cos(a),sin(a))*sqrt(float(i)+1.)*coc).rgb;
      }
      base/=15.;
    }
  }
  for(int i=0;i<${compact?4:8};i++){
    float a=float(i)*${compact?'1.5708':'.785398'};
    halo+=texture2D(light,U+px*vec2(cos(a),sin(a))*(5.+mod(float(i),2.)*6.)).rgb;
  }
  vec2 d=U-.5;
  vec3 col=base*base+halo*(.17/${compact?'5.':'9.'});
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  vec3 film=sqrt(max(gl_FragColor.rgb,vec3(0.)));
  gl_FragColor=vec4(mix(sqrt(col),film,.38)*(1.045-.32*dot(d,d)),1.);
 }`,{src:target.texture,light:bloom.texture,zmap:target.depthTexture,px:new T.Vector2(),focus:0,blur:0},{toneMapped:true})
 // The moving character is projected onto the street in a small ground-space shadow map.
 const shadow=new T.WebGLRenderTarget(compact?128:256,compact?128:256,{depthBuffer:false})
 const caster=shader(`uniform vec2 origin;
 void main(){
 vec3 w=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=vec4((w.xz-origin+vec2(.31,.63)*w.y)/2.6,0.,1.);
 }`,`void main(){gl_FragColor=vec4(1.);}`,{origin:new T.Vector2()},{side:T.DoubleSide})
 const shade=shader(`varying vec2 U;void main(){
 U=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,`varying vec2 U;uniform sampler2D mask;
 void main(){
 vec2 uv=vec2(U.x,1.-U.y); vec2 s=vec2(.004,0.);
 float f=texture2D(mask,uv+s).r+texture2D(mask,uv-s).r+texture2D(mask,uv+s.yx).r+texture2D(mask,uv-s.yx).r;
 gl_FragColor=vec4(.07,.025,.17,f*.095);
 }`,{mask:shadow.texture},{transparent:true,depthWrite:false})
 const patch=new T.Mesh(new T.PlaneGeometry(5.2,5.2),shade)
 patch.rotation.x=-pi/2; scene.add(patch)
 let scale=1,active=false
 function resize(s=scale){
  scale=s;const w=innerWidth,h=innerHeight
  const budget=compact?(active?294000:715000):/Android/i.test(navigator.userAgent)?990000:1650000
  const ratio=Math.min(2,devicePixelRatio,Math.sqrt(budget/(w*h)))*scale
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  renderer.setSize(W,H,false);target.setSize(W,H);bloom.setSize(Math.ceil(W/4),Math.ceil(H/4))
  mirror.setSize(Math.ceil(W/3),Math.ceil(H/3));frame=0
  for(const pass of [bright,finish])pass.uniforms.px.value.set(1/W,1/H)
  camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 resize();renderer.info.autoReset=false
 function draw(hero,focus=0,blur=0){
   renderer.info.reset()
   if(frame++%(compact?6:4)===0||focus){
     reflected.copy(camera);reflected.layers.set(2)
     camera.getWorldDirection(dir);dir.y*=-1;reflected.position.y*=-1
     reflected.lookAt(dir.add(reflected.position))
     renderer.setRenderTarget(mirror);renderer.render(scene,reflected)
   }
   const {x,z}=hero.position
   patch.position.set(x,.014,z)
   if(!compact||frame===1||frame%3===2||focus){
     caster.uniforms.origin.value.set(x,z)
     renderer.setRenderTarget(shadow);scene.overrideMaterial=caster
     camera.layers.set(1);renderer.render(scene,camera)
     scene.overrideMaterial=null;camera.layers.set(0)
   }
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   quad.material=bright;renderer.setRenderTarget(bloom);renderer.render(quad,ortho)
   finish.uniforms.focus.value=focus;finish.uniforms.blur.value=blur
   quad.material=finish;renderer.setRenderTarget(null);renderer.render(quad,ortho)
 }
 function action(on){
   if(on!==active){active=on;if(compact)resize(1)}
   frame=0
 }
 return {renderer,camera,scene,resize,draw,action,compact,reflection:mirror.texture,get scale(){return scale}}
}
