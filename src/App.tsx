import {ThemeToggle} from './ThemeToggle'
import {useEffect,useRef,useState} from 'react'
import type {FormEvent} from 'react'
import {chapters,dining,flightStages,map,mapsPhotos,menu,pageLabels,phone,reservations} from './content'
import {HomeDetails} from './HomeDetails'
import {Flight} from './Flight'
import {createSound} from './audio'

type DialogMode = 'menu' | 'table'
const initialType = {menu:'Menu highlights',table:'Plan a table'}
function localDate() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,10)
}
export function App() {
  const [mode,setMode]=useState<DialogMode>('table')
  const [summary,setSummary]=useState('')
  const [mobileNav,setMobileNav]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  const bookingForm=useRef<HTMLFormElement>(null)
  const [chapter,setChapter]=useState(0)
  const [opening,setOpening]=useState(0)
  const [tourVisible,setTourVisible]=useState(true)
  const [sound,setSound]=useState(false)
  const [audioError,setAudioError]=useState(false)
  const soundtrack=useRef<ReturnType<typeof createSound>|undefined>(undefined)
  const progress=useRef(0)
  const track=useRef<HTMLDivElement>(null)
  const sections=useRef<(HTMLElement|null)[]>([])
  useEffect(()=>{
    let frame=0
    let offsets:number[]=[]
    let endOfTour=Infinity
    const hospitality=document.getElementById('hospitality')
    function measure(){
      offsets=sections.current.map(section=>section?.offsetTop??Infinity)
      endOfTour=hospitality ? hospitality.getBoundingClientRect().top+window.scrollY : Infinity
      scheduleUpdate()
    }
    function scheduleUpdate(){
      if(!frame)frame=requestAnimationFrame(update)
    }
    function update(){
      frame=0
      const y=window.scrollY
      setTourVisible(endOfTour-y>window.innerHeight*.65)
      const next=offsets.findIndex(top=>top>y+1)
      const index=next<0?chapters.length-1:Math.max(0,next-1)
      const start=offsets[index]??0
      const end=offsets[index+1]??start
      const fraction=end>start?Math.min(1,Math.max(0,(y-start)/(end-start))):0
      progress.current=flightStages[index]+((flightStages[index+1]??flightStages[index])-flightStages[index])*fraction
      const travel=progress.current
      setOpening(travel<.183?0:travel<.324?1:travel<.795?2:-1)
      track.current?.style.setProperty('--progress',String((index+fraction)/(chapters.length-1)))
      setChapter(index+(fraction>=.5?1:0))
    }
    measure()
    const observer=new ResizeObserver(measure)
    for(const section of sections.current)if(section)observer.observe(section)
    window.addEventListener('scroll',scheduleUpdate,{passive:true})
    window.addEventListener('resize',measure)
    return ()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll',scheduleUpdate)
      window.removeEventListener('resize',measure)
      soundtrack.current?.close()
      soundtrack.current=undefined
    }
  },[])
  useEffect(()=>{soundtrack.current?.level(sound&&tourVisible?(chapter===5?.65:.22):0)},[chapter,sound,tourVisible])
  async function toggleSound(){
    try{
      const player=soundtrack.current??createSound()
      soundtrack.current=player
      if(!sound)await player.resume()
      setSound(!sound)
      setAudioError(false)
    }catch{setAudioError(true)}
  }
  function show(next:DialogMode){
    setMode(next)
    setSummary('')
    bookingForm.current?.reset()
    if(!dialog.current?.open)dialog.current?.showModal()
  }
  function prepareVisit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const data=new FormData(event.currentTarget)
    const date=new Date(String(data.get('date'))+'T12:00:00')
    const label=new Intl.DateTimeFormat('en-IN',{dateStyle:'long'}).format(date)
    setSummary(label+' · '+data.get('time')+' · '+data.get('guests')+' guests')
  }
  return <>
    <a className="skip" href="#visit">Skip to visitor information</a>
    <Flight progress={progress}/>
    <header className="top">
      <a href="#orbit" className="brand" aria-label="Stone House home"><img src="./stone-house-mark.webp" alt="" className="brand-mark" width={34} height={40}/><span>Stone House<small>Kitchen &middot; Bar &middot; Banquet</small></span></a>
      <button className="mobile-nav" type="button" aria-expanded={mobileNav} aria-controls="site-navigation" onClick={()=>setMobileNav(!mobileNav)}>{mobileNav?'Close':'Menu'}</button>
      <nav id="site-navigation" aria-label="Main navigation" className={mobileNav?'open':''}>
        <a href="./index.html" aria-current="page" onClick={()=>setMobileNav(false)}>Home</a>
        {Object.entries(pageLabels).map(([slug,label])=><a key={slug} href={'./'+slug+'.html'}>{label}</a>)}
      </nav>
      <button className="outline reserve" onClick={()=>show('table')}>Reserve a table</button>
      <ThemeToggle/>
    </header>
    <main>
      {chapters.map((item,index)=>{
        const Heading=index===0?'h1':'h2'
        return <section key={item.id} id={item.id} className={'chapter chapter-'+item.id} ref={node=>{sections.current[index]=node}}>
          <div className={'chapter-copy'+(index<3?' opening-copy':'')} data-opening-active={index<3 ? opening===index : undefined} data-arrival-ready={index===3 ? opening<0 : undefined}>
            <p className="eyebrow">{item.label}</p><Heading>{item.title}</Heading><p className="intro">{item.note}</p>
            {index<4 || item.id==='banquet-entry' ? <a className="primary" href={'#'+chapters[index+1].id}>{item.action} <span aria-hidden="true">&darr;</span></a>
              : item.id==='bar' || item.id==='banquet' ? <a className="primary" href={index===5?'./club.html':'./banquet.html'}>{item.action}</a>
              : <button className="primary" onClick={()=>show(index===4?'menu':'table')}>{item.action}</button>}
            {index===0 && <a className="entrance-link" href="#venue-reels">Watch venue videos</a>}
            {index===0 && <p className="scene-credit opening-visual-credit">Afterglow &middot; AI club visual</p>}
            {item.id==='pune' && <p className="scene-credit">Satellite view &middot; Wakad, Pimpri-Chinchwad</p>}
            {index>0 && index<3 && <a className="entrance-link" href="#arrival">Go straight to the entrance</a>}
            {index===3 && <div className="visit-links"><a href={mapsPhotos} target="_blank" rel="noreferrer">See Stone House on Google Maps</a><a href="#banquet-entry">Find the banquet entrance</a></div>}
            {item.id==='terrace' && <p className="scene-credit">Terrace &middot; Interactive 3D walkthrough</p>}

            {item.id==='visit' && <div className="visit-links"><a href={map} target="_blank" rel="noreferrer">Get directions</a><a href={'tel:'+phone}>Call Stone House</a></div>}
          </div>
        </section>
      })}
      <HomeDetails onReserve={()=>show('table')}/>
    </main>
    <div className="hud" hidden={!tourVisible}>
      <div className="telemetry"><span className="tour-label"><span className="tour-brand">Stone House </span>Tour</span><strong>{chapters[chapter].nav}</strong></div>
      <div className="track" ref={track} aria-hidden="true"><i/></div>
      <button className="sound" type="button" aria-pressed={sound} onClick={()=>void toggleSound()}>Sound {sound?'on':'off'}</button>
      {audioError && <span className="audio-error" role="status">Sound is unavailable on this browser.</span>}
    </div>
    <dialog ref={dialog} className="detail" aria-labelledby="dialog-title">
      <button className="close" aria-label="Close dialog" onClick={() => dialog.current?.close()}>×</button>
      <p className="eyebrow">Stone House · Wakad</p><h2 id="dialog-title">{initialType[mode]}</h2>
      {mode === 'menu' ? <>
        <div className="menu-list">{menu.map(group => <div key={group.group}><h3>{group.group}</h3><ul>{group.items.map(name => <li key={name}>{name}</li>)}</ul></div>)}</div>
        <a className="primary" href={dining + "/menu"} target="_blank" rel="noreferrer">View full menu on Zomato ↗</a>
      </> : <>
        <p>Choose your details, then call the venue to confirm availability.</p>
        <form ref={bookingForm} onSubmit={prepareVisit} onInput={() => setSummary('')}>
          <label>Date<input name="date" type="date" min={localDate()} required /></label>
          <label>Time<input name="time" type="time" required /></label>
          <label>Guests<input name="guests" type="number" defaultValue={2} min={1} max={400} required /></label>
          <button type="submit" className="primary">Review visit details</button>
        </form>
        {summary && <p role="status" className="summary">{summary}</p>}
        <div className="visit-links"><a href={'tel:'+phone}>Call Stone House ↗</a>{mode === 'table' && <a href={reservations} target="_blank" rel="noreferrer">Check online reservations ↗</a>}</div>
      </>}
    </dialog>
  </>
}
