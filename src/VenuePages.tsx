import {ThemeToggle} from './ThemeToggle'
import {useRef, useState} from 'react'
import type {FormEvent, ReactNode} from 'react'
import {gallery, instagram, map, mapsPhotos, menu, pageLabels, phone, reservations} from './content'
import {ClubMedia} from './ClubMedia'
import {Flight} from './Flight'
import {VenueMedia, venueCover} from './VenueMedia'

export {pageLabels} from './content'
export type VenuePage = keyof typeof pageLabels
const venueAddress = 'Wakad Road, Kaspate Wasti, Wakad, Pimpri-Chinchwad, Maharashtra 411057'
const menuListing = 'https://www.swiggy.com/restaurants/pune/wakad/stone-house-kitchen-bar-banquet-1391065/dineout/menu'
const venueListing = 'https://www.wedmegood.com/wedding-venues/Stone-House-Kitchen-Bar-and-Banquet-26602795'
const phoneLabel = '+91 91454 15577'
const pageContent = {
  kitchen: {heading:'The Kitchen',description:'Lunch, dinner and drinks on Wakad Road. Explore the food and bar menus before you visit.'},
  club: {heading:'After Dark',description:'DJ nights, live music and drinks at Stone House. Check the venue’s latest lineup before heading out.'},
  banquet: {heading:'Celebrate at Stone House',description:'An indoor banquet in Wakad for the people and occasions you want to bring together.'},
  gallery: {heading:'Venue Gallery',description:'Explore Stone House in 3D, then browse venue photography and videos.'},
  visit: {heading:'Meet us in Wakad',description:venueAddress},
}

function External({href, children, primary = false}: {href:string;children:ReactNode;primary?:boolean}) {
  return <a className={primary ? 'venue-button filled' : 'venue-button'} href={href} target="_blank" rel="noreferrer">{children} <span aria-hidden="true">↗</span></a>
}

function Kitchen() {
  const [selected,setSelected] = useState('all')
  return <section className="members-section" id="page-details">
    <div className="section-heading"><p className="venue-kicker">Food &amp; drink</p><h2>Menu highlights</h2><p>Browse by section, then check the published menu for the full selection and current prices.</p></div>
    <div className="venue-filters" aria-label="Filter menu">
      {[{group:'All',value:'all'},...menu.map(group=>({group:group.group,value:group.group}))].map(({group,value}) => <button key={value} type="button" aria-pressed={selected === value} onClick={()=>setSelected(value)}>{group}</button>)}
    </div>
    <div className="venue-grid">
      {menu.filter(group=>selected === 'all' || selected === group.group).map(group=><article className="venue-card" key={group.group}><h3>{group.group}</h3><ul className="venue-menu">{group.items.map(item=><li key={item}>{item}</li>)}</ul></article>)}
    </div>
    <div className="venue-actions"><External href={menuListing} primary>See the full menu</External><External href={reservations}>Reserve on District</External></div>
  </section>
}

function Banquet() {
  const [summary,setSummary] = useState('')
  const [copied,setCopied] = useState(false)
  const draft = useRef<HTMLTextAreaElement>(null)
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const date = new Date(String(fields.get('date')) + 'T12:00:00')
    setCopied(false)
    setSummary('Stone House banquet enquiry\nOccasion: ' + fields.get('occasion')
      + '\nPreferred date: ' + new Intl.DateTimeFormat('en-IN',{dateStyle:'long'}).format(date)
      + '\nEstimated guests: ' + fields.get('guests')
      + '\nPreferred setup: ' + fields.get('setup')
      + (String(fields.get('notes')).trim() ? '\nNotes: ' + String(fields.get('notes')).trim() : '')
      + '\nCould you share availability and catering options?')
  }
  async function copy() {
    try { await navigator.clipboard.writeText(summary); setCopied(true) }
    catch { draft.current?.focus(); draft.current?.select() }
  }
  const date = new Date()
  const today = new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0,10)
  return <>
    <section className="members-section banquet-occasions" aria-labelledby="occasion-heading">
      <div className="section-heading"><p className="venue-kicker">Stone House Banquet · Wakad</p><h2 id="occasion-heading">A room for your people</h2></div>
      <div className="venue-grid">
        <article className="venue-card"><h3>Weddings &amp; receptions</h3><p>Plan the entrance, the stage and the meal around the moments your family will remember.</p></article>
        <article className="venue-card"><h3>Birthdays &amp; anniversaries</h3><p>Make room for dinner, a toast and a few speeches from the people who know you best.</p></article>
        <article className="venue-card"><h3>Team dinners</h3><p>Talk to us about seating, food and any space you need for a presentation or awards.</p></article>
      </div>
    </section>
    <section className="members-section venue-split" id="page-details">
    <div className="section-heading"><p className="venue-kicker">Dates and details</p><h2>Tell us what you’re planning</h2>
      <p>Ask Stone House about dates, catering and the right setup for your group.</p>
      <div className="capacity"><div><strong>300</strong><span>Seated</span></div><div><strong>400</strong><span>Floating</span></div></div>
      <p className="venue-fineprint">Listed hall capacity. Confirm the layout and capacity for your event with the venue.</p>
      <div className="venue-actions"><External href={venueListing}>View banquet photos</External><a className="venue-button" href="./index.html#banquet-entry">Walk up to the banquet entrance</a><External href={map}>Get directions</External></div>
      <div className="visit-faq banquet-faq">
        <details><summary>Can we discuss the menu and décor?</summary><p>Ask about the in-house catering and décor options, dietary requirements and how you’d like the room set up.</p></details>
        <details><summary>Can we see the hall before booking?</summary><p>Call Stone House to arrange a visit and check how the room will work for your guest count.</p></details>
      </div>
    </div>
    <div className="venue-card enquiry-card">
      <h3>Prepare an enquiry</h3>
      <form className="venue-form" onSubmit={prepare} onChange={()=>{setSummary('');setCopied(false)}}>
        <label>Occasion<select name="occasion"><option>Wedding function</option><option>Birthday or anniversary</option><option>Corporate event</option><option>Other private event</option></select></label>
        <label>Preferred date<input type="date" name="date" min={today} required /></label>
        <label>Estimated guests<input name="guests" type="number" min={1} max={400} required /></label>
        <label>Preferred setup<select name="setup"><option>Help me choose</option><option>Seated dinner</option><option>Reception with mingling</option><option>Presentation and dinner</option></select></label>
        <label>Anything else we should know?<textarea name="notes" rows={3} maxLength={600} placeholder="Menu, stage, décor or other requests"/></label>
        <button className="venue-button filled" type="submit">Prepare enquiry</button>
      </form>
      {summary && <div className="enquiry-draft"><label htmlFor="enquiry-summary">Details to share with Stone House</label><textarea ref={draft} id="enquiry-summary" readOnly value={summary} rows={5}/><button className="venue-button" type="button" onClick={()=>void copy()}>{copied ? 'Copied' : 'Copy enquiry'}</button><span role="status">{copied ? 'Enquiry copied to clipboard.' : ''}</span></div>}
      <p className="venue-fineprint">Call the venue to discuss availability and confirm your enquiry.</p>
      <a className="venue-button" href={'tel:'+phone}>Call {phoneLabel}</a>
    </div>
    </section>
  </>
}

function Gallery() {
  const [stage,setStage]=useState(1)
  return <section className="members-section venue-split" id="page-details">
    <div>
      <div className="gallery-model"><Flight stage={stage}/></div>
      <div className="venue-filters" aria-label="Choose a 3D venue view">
        {['Entrance','Dining','Bar','Terrace','Banquet entrance','Banquet hall'].map((label,index)=><button key={label} type="button" aria-pressed={stage===index+1} onClick={()=>setStage(index+1)}>{label}</button>)}
      </div>
    </div>
    <div className="section-heading"><p className="venue-kicker">The venue</p><h2>Take a closer look</h2><p>Explore more venue photos, see the banquet portfolio, or watch club footage.</p>
      <div className="venue-actions"><External href={mapsPhotos} primary>Google Maps photos</External><External href={gallery}>Dining &amp; ambience photos</External><External href={venueListing}>Banquet portfolio</External><a className="venue-button" href="./club.html#page-details">Club videos</a></div>
    </div>
  </section>
}

function Visit() {
  return <section className="members-section venue-split" id="page-details">
    <div className="section-heading"><p className="venue-kicker">Contact &amp; directions</p><h2>Plan your visit</h2><address>{venueAddress}</address>
      <div className="venue-actions"><External href={map} primary>Get directions</External><a className="venue-button" href={'tel:'+phone}>Call {phoneLabel}</a></div>
    </div>
    <div className="venue-card visit-faq"><h3>Before you go</h3>
      <details><summary>How do I reserve a table?</summary><p>Check table availability on District or call Stone House.</p><External href={reservations}>Open reservations</External></details>
      <details><summary>Where can I see the club lineup?</summary><p>Check Stone House’s latest posts or phone the venue to confirm the lineup and entry details.</p><External href={instagram}>Check Instagram</External></details>
      <details><summary>How do I book a private event?</summary><p>Prepare your date, occasion and expected guest count on the Banquet page, then call the venue.</p><a className="venue-button" href="./banquet.html#page-details">Plan an event</a></details>
    </div>
  </section>
}

export function VenueSite({page}:{page:VenuePage}) {
  const [expanded,setExpanded] = useState(false)
  const details = pageContent[page]
  const PageBody = {kitchen:Kitchen,club:ClubMedia,banquet:Banquet,gallery:Gallery,visit:Visit}[page]
  return <div className="venue-site">
    <a className="skip" href="#page-details">Skip to page details</a>
    <header className="venue-top">
      <a className="brand" href="./index.html"><img src="./stone-house-mark.webp" alt="" className="brand-mark" width={34} height={40}/><span>Stone House<small>Wakad &middot; Pune</small></span></a>
      <button className="venue-menu-toggle" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded} aria-controls="venue-navigation">{expanded ? 'Close' : 'Menu'}</button>
      <nav id="venue-navigation" className={expanded ? 'venue-nav is-open' : 'venue-nav'} aria-label="Main navigation">
        <a href="./index.html">Home</a>
        {Object.entries(pageLabels).map(([key,label])=><a key={key} aria-current={page===key?'page':undefined} href={'./'+key+'.html'}>{label}</a>)}
      </nav>
      <External href={reservations} primary>Reserve</External>
      <ThemeToggle/>
    </header>
    <main>
      <section className={'venue-hero venue-hero-with-photo hero-'+page}>
        <div className="venue-photo-cover" style={{backgroundImage:venueCover(page)}} aria-hidden="true"/>
        <div className="venue-hero-copy"><p className="venue-kicker">Stone House &middot; Wakad</p><h1>{details.heading}</h1><p>{details.description}</p>
          <div className="venue-actions"><a className="venue-button filled" href="#page-details">{{kitchen:'Explore the menu',club:'Watch club reels',banquet:'Plan an event',gallery:'Explore the gallery',visit:'See visitor details'}[page]}</a><a className="venue-button" href="#venue-media">See venue photos</a></div>
        </div>
        <p className="venue-image-credit">{page==='banquet'?'WedMeGood portfolio':'Photo from Google Maps'}</p>
      </section>
      <PageBody />
      <VenueMedia page={page}/>
    </main>
    <footer className="venue-footer"><div><a className="brand" href="./index.html"><img src="./stone-house-mark.webp" alt="" className="brand-mark" width={34} height={40}/><span>Stone House<small>Kitchen &middot; Bar &middot; Banquet</small></span></a><p>{venueAddress}</p></div><div><a href={'tel:'+phone}>{phoneLabel}</a><a href={instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={map} target="_blank" rel="noreferrer">Directions ↗</a></div>
      <p className="footer-credit">Developed and maintained by <strong>REDCYBERFOX</strong></p>
    </footer>
  </div>
}
