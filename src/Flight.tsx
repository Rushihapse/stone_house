import {useEffect,useRef} from 'react'
import type {RefObject} from 'react'
import {createNavigationGraphics} from './navigationGraphics'
import {createVenueRenderer} from './venueRenderer'
import {flightStages} from './content'
import {smoothstep} from './flightAtlas'
import {creativeClubFilm,venuePhoto} from './VenueMedia'

export function Flight({progress,stage:fixedStage}:{progress?:RefObject<number>;stage?:number}) {
  const navigation=useRef<HTMLCanvasElement>(null)
  const venue=useRef<HTMLCanvasElement>(null)
  const outgoing=useRef<HTMLCanvasElement>(null)
  const scene=useRef<HTMLDivElement>(null)
  const fallback=useRef<HTMLImageElement>(null)
  const logo=useRef<HTMLIFrameElement>(null)
  const openingVideo=useRef<HTMLVideoElement>(null)
  useEffect(()=>{
    const maps=navigation.current!, models=venue.current!, layers=scene.current!
    const fade=outgoing.current!
    const fadeContext=fade.getContext('2d')
    let previousStage=0,previousProgress=0,dissolveStart=-Infinity,fallbackStage=0
    const ctx=maps.getContext('2d')
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    let renderer:ReturnType<typeof createVenueRenderer>
    let pointerX=0,pointerY=0,viewX=0,viewY=0
    const interactive=window.matchMedia('(pointer: fine)')
    let compact=false, needsResize=true, sceneFade:Animation|undefined
    let videoPlaying=false
    const video=openingVideo.current
    let tried=false, frame=0, lastTick=-Infinity, lastDraw=-Infinity, drawn=-1
    const navigationGraphics=fixedStage===undefined?createNavigationGraphics(()=>{drawn=-1;lastTick=-Infinity}):undefined
    let current=fixedStage??progress?.current??0
    const resize=()=>{
      compact=layers.clientWidth<800||!interactive.matches
      const density=compact?1:1.5
      function fit(canvas:HTMLCanvasElement,pixelBudget:number){
        const width=Math.max(1,canvas.clientWidth),height=Math.max(1,canvas.clientHeight)
        const scale=Math.min(window.devicePixelRatio||1,density,1440/width,900/height,Math.sqrt(pixelBudget/(width*height)))
        const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale))
        if(w===canvas.width&&h===canvas.height)return false
        canvas.width=w;canvas.height=h
        return true
      }
      const mapResized=fit(maps,compact?320_000:Infinity)
      const venueResized=fit(models,compact?220_000:Infinity)
      if(venueResized){
        fade.width=models.width;fade.height=models.height
        dissolveStart=-Infinity
      }
      return mapResized||venueResized
    }
    const draw=(now:number)=>{
      if(fixedStage===undefined)frame=requestAnimationFrame(draw)
      if(document.hidden){
        if(videoPlaying){video?.pause();videoPlaying=false}
        return
      }
      const interval=compact&&current>.46 ? 1000/30 : 0
      if(now-lastTick<interval-.75)return
      const elapsed=Math.min(64,now-lastDraw)
      lastDraw=now
      lastTick=interval&&now-lastTick<64 ? Math.max(now-interval,lastTick+interval) : now
      const target=fixedStage??progress?.current??0
      const reduced=motion.matches||fixedStage!==undefined
      const selected=reduced?flightStages.reduce<number>((best,next)=>Math.abs(next-target)<Math.abs(best-target)?next:best,0):target
      if(reduced)current=selected
      else current+=(selected-current)*(1-Math.exp(-elapsed/(compact?88:122)))
      if(Math.abs(current-selected)<.001)current=selected
      const resized=needsResize&&resize()
      needsResize=false
      const stage=Math.min(flightStages[flightStages.length-1],Math.max(1,Math.round(current)))
      const still=motion.matches
      const nextX=still?0:viewX+(pointerX-viewX)*.18
      const nextY=still?0:viewY+(pointerY-viewY)*.18
      const moved=Math.abs(nextX-viewX)+Math.abs(nextY-viewY)>.001
      viewX=nextX;viewY=nextY
      const shouldPlay=Boolean(video)&&current<.135&&!still
      if(videoPlaying!==shouldPlay){
        videoPlaying=shouldPlay
        if(shouldPlay)void video?.play().catch(()=>{})
        else video?.pause()
      }
      const blend=reduced?1:smoothstep(0,440,now-dissolveStart)
      if(!compact)fade.style.opacity=String(1-blend)
      if(!resized && drawn===current && !moved && (reduced || stage!==3 || current<.66))return
      if(fixedStage===undefined){
        const opacity=1-smoothstep(.159,.272,current)
        layers.style.setProperty('--logo-opacity',String(opacity))
        layers.style.setProperty('--opening-photo-opacity',String(1-smoothstep(.012,.153,current)))
        if(opacity>0)logo.current?.contentWindow?.postMessage({
          type:'stone-house-logo-progress',progress:reduced?.742:Math.min(1,current/.192),
        },'*')
      }
      const arrival=smoothstep(.46,.605,current)
      const localProgress=stage===1?smoothstep(.48,1.50,current):Math.max(0,Math.min(1,current-stage+.5))
      if(current<.605 && ctx)navigationGraphics?.draw(ctx,maps.width,maps.height,current,reduced)
      if(arrival>0&&!tried){
        tried=true
        renderer=createVenueRenderer(models,refresh,undefined,compact)
      }
      if(arrival>0&&renderer){
        if(!reduced&&fadeContext&&previousStage&&previousStage!==stage&&Math.abs(previousStage-stage)===1){
          if(compact){
            // Avoid copying the WebGL framebuffer to a 2D canvas on phones.
            sceneFade?.cancel()
            sceneFade=models.animate([{opacity:arrival*.88},{opacity:arrival}],{duration:190,easing:'ease-out'})
          }else{
            renderer.render(previousStage,previousProgress,now/1000,models.width/models.height<1.34,[viewX,viewY])
            fadeContext.drawImage(models,0,0)
            dissolveStart=now
            fade.style.opacity='1'
          }
        }
        previousStage=stage;previousProgress=localProgress
        renderer.render(stage,localProgress,reduced?0:now/1000,models.width/models.height<1.34,[viewX,viewY])
        models.style.opacity=String(arrival)
      }else{
        sceneFade?.cancel()
        models.style.opacity='0'
        previousStage=0;dissolveStart=-Infinity;fade.style.opacity='0'
      }
      const fallbackVisible=arrival>0&&!renderer
      if(fallbackVisible&&fallbackStage!==stage&&fallback.current){
        const photo=stage===4?'./stone-house-terrace.webp':venuePhoto(stage===2?'booths':stage===3?'bar':stage>=5&&stage<=6?'banquet':'pottery',720)
        fallback.current.src=photo
        fallbackStage=stage
      }
      layers.dataset.visual=fallbackVisible?'unavailable':'available'
      const venueActive=arrival>=1?'true':'false'
      if(layers.dataset.venueActive!==venueActive)layers.dataset.venueActive=venueActive
      layers.style.setProperty('--venue-presence',String(arrival))
      drawn=current
    }
    function lose(event:Event){
      event.preventDefault()
      renderer?.close();renderer=undefined
      previousStage=0;dissolveStart=-Infinity;fade.style.opacity='0'
      models.style.opacity='0';drawn=-1;lastTick=-Infinity
      if(fixedStage!==undefined)draw(performance.now())
    }
    function restore(){
      tried=false;drawn=-1;lastTick=-Infinity
      if(fixedStage!==undefined)draw(performance.now())
    }
    const refresh=()=>{drawn=-1;lastTick=-Infinity;if(fixedStage!==undefined)draw(performance.now())}
    function aim(event:PointerEvent){
      if(!interactive.matches||motion.matches)return
      if(fixedStage!==undefined){
        const bounds=layers.getBoundingClientRect()
        pointerX=Math.max(-1,Math.min(1,(event.clientX-bounds.left)*2/bounds.width-1))
        pointerY=Math.max(-1,Math.min(1,(event.clientY-bounds.top)*2/bounds.height-1))
        viewX=pointerX;viewY=pointerY;refresh()
      }else{
        pointerX=event.clientX*2/window.innerWidth-1
        pointerY=event.clientY*2/window.innerHeight-1
      }
    }
    function reset(){
      pointerX=pointerY=0
      if(fixedStage!==undefined){viewX=viewY=0;refresh()}
    }
    const pointerTarget=fixedStage===undefined?window:layers
    pointerTarget.addEventListener('pointermove',aim as EventListener,{passive:true})
    pointerTarget.addEventListener('pointerleave',reset)
    const logoFrame=logo.current
    logoFrame?.addEventListener('load',refresh)
    const observer=new ResizeObserver(()=>{needsResize=true;refresh()})
    observer.observe(layers)
    observer.observe(models)
    interactive.addEventListener('change',refreshLayout)
    motion.addEventListener('change',refreshMotion)
    function refreshLayout(){needsResize=true;fade.style.opacity='0';refresh()}
    function refreshMotion(){sceneFade?.cancel();refresh()}
    document.addEventListener('visibilitychange',refresh)
    models.addEventListener('webglcontextlost',lose)
    models.addEventListener('webglcontextrestored',restore)
    frame=requestAnimationFrame(draw)
    return ()=>{
      sceneFade?.cancel()
      interactive.removeEventListener('change',refreshLayout)
      motion.removeEventListener('change',refreshMotion)
      cancelAnimationFrame(frame);video?.pause();observer.disconnect();renderer?.close();navigationGraphics?.close()
      document.removeEventListener('visibilitychange',refresh)
      logoFrame?.removeEventListener('load',refresh)
      pointerTarget.removeEventListener('pointermove',aim as EventListener)
      pointerTarget.removeEventListener('pointerleave',reset)
      models.removeEventListener('webglcontextlost',lose)
      models.removeEventListener('webglcontextrestored',restore)
    }
  },[progress,fixedStage])
  return <div className={fixedStage===undefined?'flight flight-graphics':'flight-graphics page-model'} ref={scene} aria-hidden="true">
    <canvas ref={navigation} className="navigation-canvas" />
    <img ref={fallback} className="flight-venue-fallback" alt="" decoding="async"/>
    <span className="flight-unavailable">Showing a venue photo. 3D viewing is unavailable on this device.</span>
    {fixedStage===undefined && <div className="opening-photograph">
      <video ref={openingVideo} src={creativeClubFilm.src} poster={creativeClubFilm.poster} muted loop playsInline preload="metadata"/>
    </div>}
    {fixedStage===undefined && <div className="logo-stage">
      <iframe ref={logo} className="logo-intro" src="./Stone-House-Assembly-Smog.html?embed=1" title="Stone House logo assembly" tabIndex={-1} sandbox="allow-scripts"/>
    </div>}
    <canvas ref={venue} className="venue-canvas" />
    <canvas ref={outgoing} className="outgoing-venue"/>
    <div className="flight-vignette"/>
  </div>
}
