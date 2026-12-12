import {useRef, useState} from 'react'
import {instagram, phone} from './content'
import {creativeClubFilm} from './VenueMedia'

const reels = [
  {id:'DgqBi52y-IR', title:'Almost Weekend', type:'DJ aftermovie', caption:'DJ Tashvi at Stone House.', poster:'reel-after'},
  {id:'DgxUKGVyDBg', title:'Sunday Unfiltered', type:'Event announcement', caption:'Rhythm the Band at Stone House · 13 December 2026.', poster:'reel-sunday'},
] as const

export function ClubMedia() {
  const player = useRef<HTMLDialogElement>(null)
  const [active,setActive] = useState<(typeof reels)[number] | null>(null)
  function open(reel:(typeof reels)[number]) {
    setActive(reel)
    player.current?.showModal()
  }
  return <section className="members-section club-section" id="page-details">
    <div className="section-heading"><p className="venue-kicker">Stone House on Instagram</p><h2>Club videos</h2><p>Watch the DJ Tashvi aftermovie and the Sunday Unfiltered announcement from the venue’s official account.</p></div>
    <div className="reels-grid">
      {reels.map(reel=><article className="reel-card" key={reel.id}>
        <button type="button" className={'reel-poster '+reel.poster} onClick={()=>open(reel)} aria-label={'Load Instagram video for '+reel.title}>
          <span className="play-icon" aria-hidden="true">▶</span><span className="reel-play">Watch video</span>
        </button>
        <div className="reel-copy"><p className="venue-kicker">{reel.type}</p><h3>{reel.title}</h3><p>{reel.caption}</p>
          <a href={'https://www.instagram.com/reel/'+reel.id+'/'} target="_blank" rel="noreferrer">Open on Instagram ↗</a>
        </div>
      </article>)}
    </div>
    <figure className="club-creative-film">
      <video controls playsInline preload="none" src={creativeClubFilm.src} poster={creativeClubFilm.poster} aria-label="Afterglow, an AI-styled nightlife clip"/>
      <figcaption><p className="venue-kicker">AI club visual</p><h3>Afterglow</h3><p>A short creative interpretation of a night at the club.</p></figcaption>
    </figure>
    <div className="club-lineup"><div><h3>Plan a night out</h3><p>Confirm the next lineup, entry details and table availability with Stone House.</p></div>
      <div className="venue-actions"><a className="venue-button filled" href={instagram} target="_blank" rel="noreferrer">See latest lineup ↗</a><a className="venue-button" href={'tel:'+phone}>Call the venue</a></div>
    </div>
    <dialog ref={player} className="reel-dialog" aria-label="Stone House video player" onClose={()=>setActive(null)}>
      <div className="reel-dialog-head"><strong>{active?.title}</strong><button type="button" className="venue-button" onClick={()=>player.current?.close()}>Close</button></div>
      {active && <><iframe src={'https://www.instagram.com/reel/'+active.id+'/embed/'} title={active.title+' on Instagram'} allow="encrypted-media; fullscreen; picture-in-picture" allowFullScreen/>
        <a href={'https://www.instagram.com/reel/'+active.id+'/'} target="_blank" rel="noreferrer">Open original video on Instagram ↗</a></>}
    </dialog>
  </section>
}
