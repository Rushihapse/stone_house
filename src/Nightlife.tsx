import {useRef,useState} from 'react'
import type {FormEvent} from 'react'
import {ClubTour} from './ClubTour'

const nights=[
  {day:'Thursday',title:'First Press',music:'Vinyl · Funk · Disco',description:'Records at the bar, easy conversations, and a slow turn towards disco.'},
  {day:'Friday',title:'Night Relay',music:'House · UK garage',description:'An opening set that moves from warm house into faster, bass-led selections.'},
  {day:'Saturday',title:'Sublevel',music:'Techno · Leftfield club',description:'A darker lighting programme and longer sets for the main floor.'},
] as const
const menu={
  Cocktails:[['Red Line','Kokum, juniper, grapefruit and soda.'],['Back Room','Dark rum, toasted jaggery and bitters.'],['Half Light','Coffee, orange and cacao.']],
  'Zero-proof':[['Soft Focus','Ginger, green apple, lime and soda.'],['Night Orchard','Pomegranate, black tea and citrus.']],
  'Small plates':[['Chilli-lime corn','Charred corn, lime and green chilli.'],['Mushroom toast','Roasted mushrooms and pepper on grilled sourdough.'],['Spiced potato wedges','Crisp potatoes with tamarind dip.']],
} as const

export function Nightlife(){
  const dialog=useRef<HTMLDialogElement>(null)
  const [selected,setSelected]=useState<(typeof nights)[number]['title']>('First Press')
  const [category,setCategory]=useState<keyof typeof menu>('Cocktails')
  const [plan,setPlan]=useState('')
  function open(night=selected){
    setSelected(night);setPlan('');dialog.current?.showModal()
  }
  function prepare(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    const fields=new FormData(event.currentTarget)
    setPlan(`${selected} · ${fields.get('group')} guests · ${fields.get('space')}`)
  }
  return <>
    <a className="skip-link" href="#lineup">Skip to the lineup</a>
    <header className="hotel-header">
      <a className="hotel-brand" href="#home" aria-label="Low Signal home">LOW<span> / </span>SIGNAL</a>
      <nav aria-label="Main navigation"><a href="#lineup">Lineup</a><a href="#bar">Rooms</a><a href="#menu">Menu</a><a href="#visit">Visit</a></nav>
      <button className="hotel-button secondary" onClick={()=>open()}>Plan a night</button>
    </header>
    <main id="home">
      <section className="hotel-hero" aria-labelledby="club-title">
        <div className="hotel-hero-copy">
          <p className="hotel-kicker">Cocktail pub &amp; listening club · Pune concept</p>
          <h1 id="club-title">LOW<br/>SIGNAL<span>.</span></h1>
          <p>First drink at the bar. Last track on the floor.</p>
          <div className="night-actions"><a className="hotel-button" href="#lineup">Explore the lineup ↘</a><a className="hotel-button secondary" href="#bar">Walk through the club</a></div>
        </div>
        <p className="hero-credit">Architectural concept rendering</p>
      </section>
      <section id="lineup" className="night-section" aria-labelledby="lineup-title">
        <div className="night-section-head"><h2 id="lineup-title">The lineup</h2><p>Sample programme for the Low Signal concept.</p></div>
        <div className="night-lineup">
          {nights.map(night=><article key={night.title}>
            <p className="hotel-kicker">{night.day}</p><h3>{night.title}</h3><strong>{night.music}</strong><p>{night.description}</p>
            <button className="hotel-button secondary" onClick={()=>open(night.title)}>Plan for {night.title}</button>
          </article>)}
        </div>
      </section>
      <ClubTour/>
      <section id="menu" className="night-section night-menu" aria-labelledby="menu-title">
        <div className="night-section-head"><h2 id="menu-title">From the bar</h2><p>Signature drinks, zero-proof pours and food for the table.</p></div>
        <div className="night-actions" aria-label="Menu categories">
          {(Object.keys(menu) as (keyof typeof menu)[]).map(label=><button key={label} className="hotel-button secondary" type="button" aria-pressed={category===label} onClick={()=>setCategory(label)}>{label}</button>)}
        </div>
        <ul aria-label={category}>{menu[category].map(([name,description])=><li key={name}><h3>{name}</h3><p>{description}</p></li>)}</ul>
      </section>
      <section id="visit" className="hotel-book" aria-labelledby="visit-title">
        <div><p className="hotel-kicker">Visiting Low Signal</p><h2 id="visit-title">Make a night of it.</h2></div>
        <div><p>Low Signal is a fictional club and pub concept set in Pune. Use the planner to save a sample night with friends.</p>
          <details><summary>Which room should I choose?</summary><p>Choose bar seating for a quieter start, a booth for a group, or the standing floor if the set is the reason you’re coming.</p></details>
          <button className="hotel-button" onClick={()=>open()}>Plan a night</button></div>
      </section>
    </main>
    <footer className="hotel-footer"><a className="hotel-brand" href="#home">LOW / SIGNAL</a><span>Independent nightlife concept</span><a href="#home">Back to top ↑</a></footer>
    <dialog ref={dialog} className="hotel-dialog" aria-labelledby="night-title">
      <button className="dialog-close" type="button" aria-label="Close night planner" onClick={()=>dialog.current?.close()}>×</button>
      <h2 id="night-title">Plan a night</h2><p>Build a sample plan for your group.</p>
      <form onSubmit={prepare} onInput={()=>setPlan('')}>
        <label>Programme<select value={selected} onChange={event=>setSelected(event.target.value as typeof selected)}>{nights.map(night=><option key={night.title}>{night.title}</option>)}</select></label>
        <label>Guests<input name="group" type="number" min="1" max="12" defaultValue="2" required/></label>
        <label>Space<select name="space"><option>Bar seating</option><option>Velvet booth</option><option>Standing floor</option></select></label>
        <button className="hotel-button">Prepare plan</button>
      </form>
      {plan&&<div className="stay-summary"><p role="status">{plan}</p><a className="hotel-button secondary" download="low-signal-night.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent('Low Signal concept night\n'+plan)}>Save plan</a></div>}
    </dialog>
  </>
}
