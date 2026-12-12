import {useEffect,useRef,useState} from 'react'
import type {FormEvent} from 'react'
import {hotelLamps,hotelShots,hotelWorld} from './hotelGeometry'
import {createVenueRenderer} from './venueRenderer'

const rooms=[
  {id:'arrive',name:'Arrival',heading:'The arrival court',description:'Follow the edge of a reflection pool to a low laterite pavilion. The deep eaves keep the path sheltered when the rain comes in.',detail:'Laterite walls · Reflecting pool'},
  {id:'stay',name:'Stay',heading:'A room for the rain',description:'A low timber bed, linen, and a sheltered window seat. Leave the screens open and listen to the rain move through the trees.',detail:'Forest suite · Timber screens · Window seat'},
  {id:'dine',name:'Dine',heading:'The long table',description:'Coffee in the morning. A leisurely dinner under the woven lights. The pavilion is built around a few generous tables and an open counter.',detail:'Dining pavilion · Open counter'},
  {id:'unwind',name:'Unwind',heading:'The rain pool',description:'Follow the wet stone path past the daybeds. The pool sits at the edge of the trees, with a covered pavilion for the next passing shower.',detail:'Open-air pool · Sheltered daybeds'},
] as const
const scene={world:hotelWorld,shots:hotelShots,lamps:hotelLamps}

function HotelTour(){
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

  return <section className="hotel-tour" aria-label="Interactive hotel walkthrough">
    <div className="tour-visual" ref={frame}>
      <canvas ref={canvas} className={ready?'ready':undefined} aria-hidden="true"/>
      <div className="tour-caption"><span>{rooms[active].heading}</span><span>Live 3D concept</span></div>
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

export function Hotel(){
  const dialog=useRef<HTMLDialogElement>(null)
  const [summary,setSummary]=useState('')
  const [copied,setCopied]=useState(false)
  const localDate=new Date()
  localDate.setMinutes(localDate.getMinutes()-localDate.getTimezoneOffset())
  function prepare(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const form=event.currentTarget
    const data=new FormData(form)
    if(String(data.get('departure'))<=String(data.get('arrival'))){
      const field=form.elements.namedItem('departure') as HTMLInputElement
      field.setCustomValidity('Choose a departure date after arrival.')
      field.reportValidity()
      return
    }
    setSummary(`Aeren House stay plan\nArrival: ${data.get('arrival')}\nDeparture: ${data.get('departure')}\nGuests: ${data.get('guests')}\nSuite: ${data.get('suite')}`)
  }
  return <>
    <a className="skip-link" href="#arrive">Skip to the walkthrough</a>
    <header className="hotel-header">
      <a className="hotel-brand" href="#home" aria-label="Aeren House home">AEREN <small>HOUSE</small></a>
      <nav aria-label="Hotel navigation"><a href="#stay">Stay</a><a href="#dine">Dine</a><a href="#unwind">Unwind</a></nav>
      <button className="hotel-button secondary" type="button" onClick={()=>dialog.current?.showModal()}>Plan a stay</button>
    </header>
    <main id="home">
      <section className="hotel-hero" aria-labelledby="hotel-title">
        <div className="hotel-hero-copy">
          <p className="hotel-kicker">A forest hotel concept · Western Ghats, India</p>
          <h1 id="hotel-title">Aeren House</h1>
          <p>Deep eaves, warm rooms and a still pool at the edge of the forest.</p>
          <a className="hotel-button" href="#arrive">Explore the hotel <span aria-hidden="true">↓</span></a>
        </div>
        <p className="hero-credit">Architectural concept visualization</p>
      </section>
      <HotelTour/>
      <section className="hotel-book" aria-labelledby="stay-heading">
        <div><p className="hotel-kicker">Aeren House · Western Ghats</p><h2 id="stay-heading">Make time for the hills.</h2></div>
        <div><p>Choose a suite, dates and guest count to draft a stay plan. Aeren House is a fictional hotel concept.</p><button className="hotel-button" onClick={()=>dialog.current?.showModal()}>Plan a stay</button></div>
      </section>
    </main>
    <footer className="hotel-footer"><a className="hotel-brand" href="#home">AEREN <small>HOUSE</small></a><span>Independent hospitality concept</span><a href="#home">Back to top ↑</a></footer>
    <dialog className="hotel-dialog" ref={dialog} aria-labelledby="dialog-heading">
      <button type="button" className="dialog-close" aria-label="Close stay planner" onClick={()=>dialog.current?.close()}>×</button>
      <h2 id="dialog-heading">Plan a stay</h2>
      <p>Build a sample itinerary for the concept hotel.</p>
      <form onSubmit={prepare} onInput={event=>{
        (event.currentTarget.elements.namedItem('departure') as HTMLInputElement).setCustomValidity('')
        setSummary('');setCopied(false)
      }}>
        <label>Arrival<input name="arrival" type="date" min={localDate.toISOString().slice(0,10)} required/></label>
        <label>Departure<input name="departure" type="date" onInput={e=>e.currentTarget.setCustomValidity('')} required/></label>
        <label>Guests<select name="guests"><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
        <label>Suite<select name="suite"><option>Forest Suite</option><option>Rain Court Suite</option></select></label>
        <button className="hotel-button" type="submit">Prepare itinerary</button>
      </form>
      {summary&&<div className="stay-summary"><pre>{summary}</pre>{navigator.clipboard&&<button className="hotel-button secondary" onClick={()=>{void navigator.clipboard.writeText(summary).then(()=>setCopied(true),()=>setCopied(false))}}>{copied?'Copied':'Copy itinerary'}</button>}</div>}
    </dialog>
  </>
}
