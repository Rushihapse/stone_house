import {floorOcclusion,mesh,stageWorld} from './venueGeometry'
import {smoothstep} from './flightAtlas'

type Point = [number,number,number]
const vert = `attribute vec3 point;
attribute vec4 paint;
uniform vec3 eye, forward, side, up, offset;
uniform float aspect, lens;
varying vec4 color;
varying float finish;
varying float distanceFromEye;
varying vec3 surfacePoint;
void main(){
  vec3 ray=point+offset-eye;
  float depth=dot(ray,forward);
  gl_Position=vec4(dot(ray,side)/(aspect*lens),dot(ray,up)/lens,depth-.16,depth);
  finish=floor(paint.a*.5+.001);
  color=vec4(paint.rgb,paint.a-2.*finish);
  distanceFromEye=depth; surfacePoint=point+offset;
}`
const frag = `precision highp float;
varying vec4 color;
varying float finish;
varying float distanceFromEye;
varying vec3 surfacePoint;
uniform vec3 atmosphere;
uniform highp vec3 eye;
uniform vec4 lampA, lampB, lampC;
uniform float pulse, fillLight;
uniform sampler2D contactMap, surfaceAtlas, logoTexture;
uniform vec4 logoRegion;
float material(float id){return 1.-step(.25,abs(finish-id));}
float photoDetail(vec2 uv,float slot){
  vec2 tile=(fract(uv)*.984+.008+vec2(slot,0.))*vec2(.25,1.);
  return texture2D(surfaceAtlas,tile).r-.5;
}
float hash(vec3 cell){
  cell=fract(cell*.1031);
  cell+=dot(cell,cell.yzx+33.33);
  return fract((cell.x+cell.y)*cell.z);
}
float noise(vec3 p){
  vec3 cell=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 low=vec4(hash(cell),hash(cell+vec3(1,0,0)),hash(cell+vec3(0,1,0)),hash(cell+vec3(1,1,0)));
  cell.z+=1.;
  vec4 high=vec4(hash(cell),hash(cell+vec3(1,0,0)),hash(cell+vec3(0,1,0)),hash(cell+vec3(1,1,0)));
  vec4 values=mix(low,high,f.z);
  return mix(mix(values.x,values.y,f.x),mix(values.z,values.w,f.x),f.y);
}
vec3 lamp(vec4 source,vec3 normal,vec3 view,vec3 albedo,float rough,float metal,vec3 tint){
  vec3 delta=source.xyz-surfacePoint;
  float distance2=dot(delta,delta);
  vec3 toLight=delta*inversesqrt(max(.02,distance2));
  float falloff=source.w/(1.+distance2*1.24);
  float nl=max(0.,dot(normal,toLight));
  float nv=max(.02,dot(normal,view));
  vec3 halfway=normalize(toLight+view);
  float nh=max(0.,dot(normal,halfway));
  float vh=max(0.,dot(view,halfway));
  float a2=pow(max(.28,rough),4.);
  float d=nh*nh*(a2-1.)+1.;
  float distribution=a2/max(.004,3.1416*d*d);
  float k=(rough+1.)*(rough+1.)*.125;
  float visibility=(nl/(nl*(1.-k)+k))*(nv/(nv*(1.-k)+k));
  vec3 base=mix(vec3(.045),albedo,metal);
  vec3 fresnel=base+(1.-base)*pow(1.-vh,5.);
  vec3 specular=min(vec3(.6),distribution*visibility*fresnel/max(.05,4.*nv*nl));
  return tint*falloff*nl*(albedo*(1.-metal*.7)+specular);
}
void main(){
  if(finish>10.5){
    vec2 uv=(surfacePoint.xy-logoRegion.xy)/logoRegion.zw;
    vec4 mark=texture2D(logoTexture,vec2(uv.x,1.-uv.y));
    if(mark.a<.12)discard;
    gl_FragColor=vec4(mix(vec3(.055,.027,.025),mark.rgb,smoothstep(.12,.95,mark.a)),1.);
    return;
  }
  vec3 view=normalize(eye-surfacePoint);
  vec3 normal=vec3(0.,.84,.54);
  #ifdef STONE_NORMALS
    vec3 slope=cross(dFdx(surfacePoint),dFdy(surfacePoint));
    normal=slope*inversesqrt(max(dot(slope,slope),.00000001));
    if(dot(normal,view)<0.)normal=-normal;
  #endif
  vec3 p=surfacePoint;
  float floorSurface=(1.-smoothstep(.043,.088,p.y))*abs(normal.y);
  vec2 tile=p.xz*vec2(.91,1.16);
  vec2 edge=abs(fract(tile)-.5);
  float seam=smoothstep(.472,.496,max(edge.x,edge.y));
  float mottling=noise(p*8.)*.66+noise(p*26.)*.34;
  float mineral=noise(p*2.4+vec3(mottling*.42));
  float timber=material(2.), wicker=material(3.), fabric=material(4.);
  float plaster=material(5.), leather=material(6.), lacquer=material(7.);
  float glassy=material(8.), metal=material(9.);
  float masonry=max(material(1.),floorSurface);
  vec2 uv=abs(normal.y)>.72?p.xz:vec2(abs(normal.z)>.55?p.x:p.z,p.y);
  float finishDetail=0.;
  if(finish>0.5 || floorSurface>.1){
    float slot=timber+2.*wicker+3.*fabric;
    vec2 scale=mix(vec2(2.1),vec2(1.15,4.2),timber);
    finishDetail=photoDetail(uv*scale,slot)*(masonry+timber+wicker+fabric);
  }
  #ifdef STONE_NORMALS
    vec3 dx=dFdx(p), dy=dFdy(p);
    vec3 tangent=cross(dy,normal), bitangent=cross(normal,dx);
    float area=max(abs(dot(dx,tangent)),.0000001);
    float relief=(mottling-.5)*.008*masonry+finishDetail*.005+(mineral-.5)*.007*plaster;
    normal=normalize(normal-(tangent*dFdx(relief)+bitangent*dFdy(relief))/area);
  #endif
  float fleck=.89+mottling*.17+mineral*.08+finishDetail*.82;
  fleck=mix(fleck,.91+mineral*.17+mottling*.035,plaster);
  fleck=mix(fleck,.93+mottling*.14,leather);
  float water=material(10.);
  float ripple=sin(p.z*21.+sin(p.x*9.))*.5+sin(p.x*19.+p.z*17.)*.5;
  float rough=.85-.52*water-.29*timber-.24*leather-.42*lacquer-.59*glassy-.53*metal;
  rough=mix(rough,.49,floorSurface);
  vec3 albedo=color.rgb*fleck*mix(1.,(.87+.22*hash(vec3(floor(tile),0.)))*(1.-seam*.35),floorSurface);
  float upper=normal.y*.5+.5;
  float bounce=.66+.34*smoothstep(.03,.52,p.y);
  vec3 ambient=mix(vec3(.19,.135,.105),vec3(.27,.34,.38),upper);
  vec3 lighting=albedo*(ambient+fillLight*vec3(1.,.88,.78))*bounce;
  lighting+=albedo*vec3(.18,.16,.14)*max(dot(normal,normalize(vec3(-.6,.9,.5))),0.);
  lighting+=lamp(lampA,normal,view,albedo,rough,metal,vec3(1.,.72,.46));
  lighting+=lamp(lampB,normal,view,albedo,rough,metal,vec3(1.,.83,.65));
  lighting+=lamp(lampC,normal,view,albedo,rough,metal,vec3(.79,.88,1.));
  vec2 contactUv=(p.xz+vec2(8.,10.))/16.;
  float contact=texture2D(contactMap,contactUv).a;
  contact*=float(all(greaterThan(contactUv,vec2(0.))) && all(lessThan(contactUv,vec2(1.))));
  lighting*=1.-min(contact,.72)*floorSurface*.78;
  float grazing=pow(1.-max(0.,dot(normal,view)),4.);
  lighting+=vec3(.20,.29,.32)*glassy*(.22+grazing)*.36;
  lighting+=vec3(.15,.24,.23)*water*(.40+grazing*.85+ripple*.069);
  lighting+=color.a*(color.rgb*.52+pulse*vec3(.29,.14,.047));
  float fog=1.-exp(-max(distanceFromEye,0.)*.021);
  vec3 result=mix(lighting,atmosphere,fog*.67);
  gl_FragColor=vec4(pow(result/(.78+result),vec3(.73)),1.);
}`

function direction(p:Point):Point{
  const size=Math.hypot(...p)||1
  return p.map(x=>x/size) as Point
}
function cross(a:Point,b:Point):Point{
  return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
}
function interpolate(a:Point,b:Point,t:number):Point{
  return a.map((x,i)=>x+(b[i]-x)*t) as Point
}
const shots: {from:Point;to:Point;look:Point;openingLook?:Point;curve?:Point}[]=[
  {from:[2.2,5.0,14.5],to:[-2.55,1.66,.06],look:[-2.52,1.97,-1.79]},
  {from:[.45,2.48,7.1],curve:[-1.05,1.86,1.2],to:[-.32,1.70,-3.3],openingLook:[-2.0,1.65,-4.5],look:[1.1,1.49,-7.9]},
  {from:[-2.7,2.40,5.1],curve:[.15,1.95,1.5],to:[1.7,1.73,-2.45],openingLook:[.4,1.88,-7.7],look:[-1.0,1.77,-7.9]},
  {from:[.55,2.48,6.1],curve:[-1.35,1.83,.85],to:[.52,1.73,-3.55],openingLook:[2.5,1.65,-4.8],look:[1.2,1.21,-7.0]},
  {from:[1.55,2.74,8.7],curve:[8.35,2.40,6.3],to:[6.66,1.76,.10],openingLook:[4.2,2.42,-1.6],look:[6.66,1.85,-2.25]},
  {from:[2.9,4.1,6.1],to:[-.65,1.79,-2.1],look:[0,1.69,-6.7]},
  {from:[-1.45,2.5,4.2],to:[-3.9,5.1,15.1],look:[-1.3,2.03,-1.65]},
]
const lamps: [number,number,number,number][][]=[
  [[-5.35,.96,-.41,3.2],[-2.65,2.58,.4,3.0],[2.8,3.32,-.17,2.9]],
  [[-2.2,2.8,1.1,2.7],[2.5,2.81,-2.65,3.8],[.4,3.08,-6.2,2.4]],
  [[-2.35,2.8,-7.2,3.0],[.1,2.83,-5.87,4.0],[2.69,2.67,-3.73,2.9]],
  [[-3.15,1.05,2.75,2.0],[3.15,1.13,-.18,2.2],[.18,3.24,-3.5,3.6]],
  [[5.71,2.13,-.38,2.4],[7.61,2.29,-.36,2.4],[6.66,2.08,-2.00,3.4]],
  [[-2.78,2.81,-2.0,3.5],[2.76,2.81,-3.9,3.4],[.19,2.77,-7.3,4.0]],
  [[-5.35,.96,-.41,3.2],[-2.65,2.58,.4,3.0],[2.8,3.32,-.17,2.9]],
]

export function createVenueRenderer(canvas:HTMLCanvasElement,onTextureReady:()=>void,concept?:{
  world:typeof stageWorld; shots:typeof shots; lamps:typeof lamps; texture?:string; enclosed?:boolean
}, mobileProfile=false){
  const context=canvas.getContext('webgl',{alpha:Boolean(concept),antialias:!mobileProfile,depth:true,powerPreference:'low-power'})
  if(!context)return
  const gl=context
  const program=gl.createProgram()
  if(!program)return
  const compile=(type:number,source:string)=>{
    const shader=gl.createShader(type)
    if(!shader)return
    gl.shaderSource(shader,source);gl.compileShader(shader)
    if(gl.getShaderParameter(shader,gl.COMPILE_STATUS))return shader
    console.warn(gl.getShaderInfoLog(shader));gl.deleteShader(shader)
  }
  const normalSupport=gl.getExtension('OES_standard_derivatives')
  const lightingSource=normalSupport?'#extension GL_OES_standard_derivatives : enable\n#define STONE_NORMALS\n'+frag:frag
  const vertex=compile(gl.VERTEX_SHADER,vert),fragment=compile(gl.FRAGMENT_SHADER,lightingSource)
  if(vertex&&fragment){gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program)}
  if(vertex)gl.deleteShader(vertex)
  if(fragment)gl.deleteShader(fragment)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
  gl.uniform1f(gl.getUniformLocation(program,'fillLight'),mobileProfile?.11:0)
  const point=gl.getAttribLocation(program,'point'),paint=gl.getAttribLocation(program,'paint')
  gl.enableVertexAttribArray(point);gl.enableVertexAttribArray(paint)
  const uniform=(name:string)=>gl.getUniformLocation(program,name)
  const u={eye:uniform('eye'),forward:uniform('forward'),side:uniform('side'),up:uniform('up'),offset:uniform('offset'),aspect:uniform('aspect'),lens:uniform('lens'),atmosphere:uniform('atmosphere'),pulse:uniform('pulse'),lampA:uniform('lampA'),lampB:uniform('lampB'),lampC:uniform('lampC')}
  const buffers:WebGLBuffer[]=[]
  const textures:WebGLTexture[]=[]
  const atlas=gl.createTexture()
  const atlasImage=new Image()
  if(atlas){
    textures.push(atlas)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D,atlas)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]))
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.uniform1i(uniform('surfaceAtlas'),1)
    gl.activeTexture(gl.TEXTURE0)
    atlasImage.onload=()=>{
      if(gl.isContextLost())return
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D,atlas)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlasImage)
      gl.activeTexture(gl.TEXTURE0)
      onTextureReady()
    }
    atlasImage.src=concept?.texture??(concept?'./aeren-surface-detail.webp':'./stone-house-surface-detail.webp')
  }
  const markImage=new Image()
  const markTexture=concept?null:gl.createTexture()
  let markReady=false
  const logoRegion=uniform('logoRegion')
  if(markTexture){
    textures.push(markTexture)
    gl.uniform1i(uniform('logoTexture'),2)
    gl.activeTexture(gl.TEXTURE2)
    gl.bindTexture(gl.TEXTURE_2D,markTexture)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.activeTexture(gl.TEXTURE0)
    markImage.onload=()=>{
      if(gl.isContextLost())return
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D,markTexture)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,markImage)
      gl.activeTexture(gl.TEXTURE0)
      markReady=true;onTextureReady()
    }
    markImage.src='./stone-house-logo.webp'
  }
  const signPositions: Record<number,[number,number,number,number]> = {
    1:[-2.52,2.51,-.607,1.04],
    3:[0,.89,-5.307,.89],
    5:[6.66,3.68,-1.27,1.19],
    6:[0,2.04,-8.76,1.34],
    7:[-2.52,2.51,-.607,1.04],
  }
  const signs=new Map<number,{region:[number,number,number,number];geometry:ReturnType<typeof upload>}>()
  function drawSign(stage:number){
    const position=signPositions[stage]
    if(!markReady||!position)return
    let sign=signs.get(stage)
    if(!sign){
      const [x,y,z,width]=position,height=width/(markImage.naturalWidth/markImage.naturalHeight)
      const left=x-width/2,bottom=y-height/2
      const data=new Float32Array([[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]].flatMap(([i,j])=>[left+i*width,bottom+j*height,z,1,1,1,22]))
      sign={region:[left,bottom,width,height],geometry:upload(data)}
      signs.set(stage,sign)
    }
    gl.uniform4f(logoRegion,...sign.region)
    draw(sign.geometry,[0,0,0])
  }
  function upload(data:Float32Array){
    if(!data.length)return
    const buffer=gl.createBuffer()
    if(!buffer)return
    buffers.push(buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    return {buffer,count:data.length/7}
  }
  function prepare(stage:number){
    const world=(concept?.world??stageWorld)(stage)
    const contact=gl.createTexture()
    if(contact){
      textures.push(contact)
      gl.bindTexture(gl.TEXTURE_2D,contact)
      const size=256
      gl.texImage2D(gl.TEXTURE_2D,0,gl.ALPHA,size,size,0,gl.ALPHA,gl.UNSIGNED_BYTE,floorOcclusion(world.solid,size))
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    }
    return {solid:upload(mesh(world.solid)),moving:world.moving.map(prop=>upload(mesh([prop]))),clear:world.clear,contact}
  }
  const worlds=new Map<number,ReturnType<typeof prepare>>()
  function draw(chunk:ReturnType<typeof upload>,offset:Point){
    if(!chunk)return
    gl.bindBuffer(gl.ARRAY_BUFFER,chunk.buffer)
    gl.vertexAttribPointer(point,3,gl.FLOAT,false,28,0)
    gl.vertexAttribPointer(paint,4,gl.FLOAT,false,28,12)
    gl.uniform3f(u.offset,...offset);gl.drawArrays(gl.TRIANGLES,0,chunk.count)
  }
  return {
    render(stage:number, progress:number, time:number, compact:boolean, aim:[number,number]=[0,0]){
      if(gl.isContextLost())return
      const worldKey=!concept&&(stage===5||stage===7)?1:stage
      let world=worlds.get(worldKey)
      if(!world){world=prepare(worldKey);worlds.set(worldKey,world)}
      const shot=(concept?.shots??shots)[stage-1], t=smoothstep(0,1,progress)
      const eye=shot.curve
        ? interpolate(interpolate(shot.from,shot.curve,t),interpolate(shot.curve,shot.to,t),t)
        : interpolate(shot.from,shot.to,t)
      const look=shot.openingLook?interpolate(shot.openingLook,shot.look,smoothstep(0,.72,t)):shot.look
      const forward=direction(look.map((x,i)=>x-eye[i]) as Point)
      const side=direction(cross(forward,[0,1,0]))
      const up=cross(side,forward)
      const aspect=canvas.width/Math.max(1,canvas.height)
      const portrait=compact?1-smoothstep(.85,1.34,aspect):0
      for(let i=0;i<3;i++){
        eye[i]+=side[i]*(aim[0]*.46-.77*(1-portrait))+up[i]*(portrait*.12-aim[1]*.23)
      }
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clearColor(...world.clear,concept&&!concept.enclosed?0:1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform3f(u.eye,...eye);gl.uniform3f(u.forward,...forward);gl.uniform3f(u.side,...side);gl.uniform3f(u.up,...up)
      // Keep a minimum horizontal field of view on narrow screens.
      const lens=Math.max(.67-.09*t,portrait*(.73-.07*t)/aspect)
      gl.uniform1f(u.aspect,aspect);gl.uniform1f(u.lens,lens)
      gl.uniform3f(u.atmosphere,...world.clear);gl.uniform1f(u.pulse,1)
      const [first,second,third]=(concept?.lamps??lamps)[stage-1]
      gl.uniform4f(u.lampA,...first);gl.uniform4f(u.lampB,...second);gl.uniform4f(u.lampC,...third)
      gl.bindTexture(gl.TEXTURE_2D,world.contact)
      draw(world.solid,[0,0,0])
      drawSign(stage)
      for(const [index,chunk] of world.moving.entries()){
        const open=smoothstep(.51,.94,t)
        if(stage===3){
          const beat=Math.sin(time*4.6+index*.72)
          gl.uniform1f(u.pulse,.69+.31*beat)
          draw(chunk,[0,beat*.36,0])
        }else{
          const isBanquet=index>=4
          const opens=isBanquet?stage===5:stage===1
          const movesLeft=isBanquet?index<11:index<2
          draw(chunk,[opens?(movesLeft?-1:1)*open*.86:0,0,0])
        }
      }
    },
    close(){atlasImage.onload=markImage.onload=null;for(const buffer of buffers)gl.deleteBuffer(buffer);for(const texture of textures)gl.deleteTexture(texture);gl.deleteProgram(program)},
  }
}
