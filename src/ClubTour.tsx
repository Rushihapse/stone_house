import {useEffect,useRef,useState} from 'react'
import {clubLamps,clubShots,clubWorld} from './clubGeometry'
import {createVenueRenderer} from './venueRenderer'

const rooms=[
  {id:'bar',name:'The bar',heading:'Start at the bar',description:'A long bronze counter, amber backlighting and a seat close enough to see what’s being poured.',detail:'Cocktails · Small plates · Counter seating'},
  {id:'floor',name:'The floor',heading:'Move closer to the sound',description:'A low ceiling, a booth at floor level and speakers facing the crowd. The room builds from the opening record to the last track.',detail:'DJ booth · Standing floor'},
  {id:'booths',name:'The booths',heading:'Your corner of the night',description:'Pull back from the floor into a velvet booth. There’s room to talk without losing sight of the room.',detail:'Lounge seating · Group tables'},
] as const
const scene={world:clubWorld,shots:clubShots,lamps:clubLamps,enclosed:true,texture:'./low-signal-surface.webp'}

export function ClubTour(){
  const canvas=useRef<HTMLCanvasElement>(null)
  const frame=useRef<HTMLDivElement>(null)
  const nodes=useRef<(HTMLElement|null)[]>([])
  const [active,setActive]=useState(0)
  const [ready,setReady]=useState(false)

  useEffect(()=>{
    const surface=canvas.current, panel=frame.current
    if(!surface||!panel)return
    let running=0,visible=false,dirty=true,previous=-1,attempted=false
    let renderer:ReturnType<typeof createVenueRenderer>
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    function draw(){
      running=0
      if(!visible||!surface||!panel)return
      if(!attempted){attempted=true;renderer=createVenueRenderer(surface,resize,scene)}
      if(!renderer)return
      const guide=window.innerHeight*(window.matchMedia('(max-width: 700px)').matches?.62:.46)
      let selected=0
      for(const [index,node] of nodes.current.entries()){
        if(node && node.getBoundingClientRect().top<=guide)selected=index
      }
      const chapter=nodes.current[selected]
      if(!chapter)return
      const rect=chapter.getBoundingClientRect()
      const progress=motion.matches?.53:Math.max(0,Math.min(1,(guide-rect.top)/rect.height))
      const position=selected+progress*.99
      if(dirty||Math.abs(previous-position)>.0008){
        const width=panel.clientWidth, height=panel.clientHeight
        const density=Math.min(window.devicePixelRatio||1,1.35,1380/Math.max(1,width))
        const w=Math.round(width*density), h=Math.round(height*density)
        if(w<1||h<1)return
        if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
        renderer.render(selected+1,progress,0,width/height<1.12)
        setActive(selected);setReady(true)
        previous=position;dirty=false
      }
    }
    function requestDraw(){if(!running)running=requestAnimationFrame(draw)}
    function resize(){dirty=true;requestDraw()}
    function lost(event:Event){
      event.preventDefault();renderer?.close();renderer=undefined;setReady(false)
    }
    function restored(){attempted=false;resize()}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)resize()},{rootMargin:'160px'})
    observer.observe(panel)
    const size=new ResizeObserver(resize);size.observe(panel)
    window.addEventListener('scroll',requestDraw,{passive:true})
    surface.addEventListener('webglcontextlost',lost)
    surface.addEventListener('webglcontextrestored',restored)
    motion.addEventListener('change',resize)
    return ()=>{
      cancelAnimationFrame(running);observer.disconnect();size.disconnect();renderer?.close()
      surface.removeEventListener('webglcontextlost',lost)
      surface.removeEventListener('webglcontextrestored',restored)
      window.removeEventListener('scroll',requestDraw);motion.removeEventListener('change',resize)
    }
  },[])

  return <section className="hotel-tour" aria-label="Interactive club walkthrough">
    <div className="tour-visual" ref={frame}>
      <canvas ref={canvas} className={ready?'ready':undefined} aria-hidden="true"/>
      <div className="tour-caption"><span>{rooms[active].heading}</span><span>Live 3D walkthrough</span></div>
      <nav className="tour-nav" aria-label="Walkthrough chapters">
        {rooms.map((room,index)=><a key={room.id} href={'#'+room.id} aria-current={index===active?'location':undefined}>{room.name}</a>)}
      </nav>
    </div>
    <div className="tour-chapters">
      {rooms.map((room,index)=><article key={room.id} id={room.id} ref={node=>{nodes.current[index]=node}}>
        <p className="hotel-kicker">{room.name}</p>
        <h2>{room.heading}</h2><p>{room.description}</p><small>{room.detail}</small>
      </article>)}
    </div>
  </section>
}
