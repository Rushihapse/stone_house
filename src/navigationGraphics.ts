import {atlasCamera, atlasLocations, puneBounds, smoothstep} from './flightAtlas'


function cloudTexture(seed:number){
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=160
  const ctx=canvas.getContext('2d')
  if(!ctx)return canvas
  const image=ctx.createImageData(canvas.width,canvas.height)
  function sample(x:number,y:number){
    const value=Math.sin(x*127.1+y*311.7+seed*19.3)*43758.5453
    return value-Math.floor(value)
  }
  function noise(x:number,y:number){
    const ix=Math.floor(x),iy=Math.floor(y)
    const a=smoothstep(0,1,x-ix),b=smoothstep(0,1,y-iy)
    const upper=sample(ix,iy)*(1-a)+sample(ix+1,iy)*a
    const lower=sample(ix,iy+1)*(1-a)+sample(ix+1,iy+1)*a
    return upper*(1-b)+lower*b
  }
  for(let j=0;j<canvas.height;j++)for(let i=0;i<canvas.width;i++){
    const x=i/canvas.width,y=j/canvas.height
    const billow=noise(x*5,y*7)*.55+noise(x*12,y*16)*.27+noise(x*29,y*34)*.12+noise(x*61,y*68)*.06
    const edge=smoothstep(0,.19,x)*smoothstep(0,.19,1-x)*smoothstep(0,.22,y)*smoothstep(0,.22,1-y)
    const shadow=smoothstep(.37,.74,billow)
    const at=(j*canvas.width+i)*4
    image.data[at]=153+shadow*85
    image.data[at+1]=138+shadow*77
    image.data[at+2]=142+shadow*78
    image.data[at+3]=255*edge*smoothstep(.31,.62,billow)
  }
  ctx.putImageData(image,0,0)
  return canvas
}

export function createNavigationGraphics(onReady:()=>void){
  const city=new Image()
  let cityReady=false
  city.onload=()=>{cityReady=true;onReady()}
  city.src='./pune-satellite.jpg'

  let clouds:HTMLCanvasElement[]|undefined
  function draw(ctx:CanvasRenderingContext2D,w:number,h:number,travel:number,reduced=false){
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,h)
    const mapBlend=smoothstep(.205,.335,travel)
    if(mapBlend>0&&cityReady){
      const {longitude,latitude,span,offsetX,offsetY,cityOpacity}=atlasCamera(travel,w/h)
      const mapWidth=puneBounds.east-puneBounds.west,mapHeight=puneBounds.north-puneBounds.south
      const scale=Math.max(w/mapWidth,h/mapHeight,h/span)*1.012
      const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value))
      const desiredX=w/2+h*offsetX,desiredY=h/2-h*offsetY
      const left=clamp(desiredX-(longitude-puneBounds.west)*scale,w-mapWidth*scale,0)
      const top=clamp(desiredY-(puneBounds.north-latitude)*scale,h-mapHeight*scale,0)
      const pixelX=city.naturalWidth/(mapWidth*scale),pixelY=city.naturalHeight/(mapHeight*scale)
      ctx.globalAlpha=mapBlend
      ctx.drawImage(city,-left*pixelX,-top*pixelY,w*pixelX,h*pixelY,0,0,w,h)
      const grade=ctx.createLinearGradient(0,h,w,h*.12)
      grade.addColorStop(0,'#10090b99');grade.addColorStop(.56,'#150f112e');grade.addColorStop(1,'#11101427')
      ctx.fillStyle=grade;ctx.fillRect(0,0,w,h)
      for(const location of atlasLocations){
        if(location.scale!=='city')continue
        const lx=left+(location.longitude-puneBounds.west)*scale
        const ly=top+(puneBounds.north-location.latitude)*scale
        if(lx<10||ly<10||lx>w-14||ly>h-12)continue
        pin(ctx,lx,ly,location.name,mapBlend*cityOpacity,location.name==='Wakad')
      }
    }
    if(!reduced){
      const passes=[
        {start:.136,end:.303,seed:2,opacity:.85,origin:.62},
        {start:.165,end:.343,seed:9,opacity:.88,origin:.63},
        {start:.365,end:.488,seed:9,opacity:.39,origin:.51},
        {start:.448,end:.615,seed:2,opacity:.76,origin:.72},
      ]
      for(const pass of passes){
        if(travel<=pass.start||travel>=pass.end)continue
        clouds??=[cloudTexture(2),cloudTexture(9)]
        const t=(travel-pass.start)/(pass.end-pass.start)
        const intensity=smoothstep(0,.30,t)*(1-smoothstep(.66,1,t))
        const wisp=clouds[pass.seed===2?0:1]
        const scale=Math.pow(3.6,t)
        const width=w*(1.03+scale*.72),height=h*(.49+scale*.62)
        const x=w*(pass.origin-t*.24)-width*.5
        const y=h*(.64-t*.30)-height*.5
        ctx.globalAlpha=pass.opacity*intensity
        ctx.drawImage(wisp,x,y,width,height)
      }
    }
    ctx.globalAlpha=1
  }
  return {draw,close(){city.onload=null}}
}

function pin(ctx:CanvasRenderingContext2D,x:number,y:number,label:string,opacity:number,accent:boolean){
  if(opacity<.01)return
  ctx.globalAlpha=opacity
  ctx.font='600 13px system-ui'
  ctx.fillStyle='#0c1716d9'
  ctx.fillRect(x+11,y-12,ctx.measureText(label).width+14,24)
  ctx.fillStyle=accent?'#efb6a5':'#efe6e2'
  ctx.beginPath();ctx.arc(x,y,accent?4:2.5,0,Math.PI*2);ctx.fill()
  ctx.fillText(label,x+18,y+4)
}
