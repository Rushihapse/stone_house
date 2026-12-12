import {useEffect, useRef, useState} from 'react'
import {mapsPhotos} from './content'
import type {VenuePage} from './VenuePages'

const mapsMedia='https://lh3.googleusercontent.com/gps-cs-s/'
const banquetSource='https://www.wedmegood.com/wedding-venues/Stone-House-Kitchen-Bar-and-Banquet-26602795'
const photos = {
  terrace: {title:'Terrace after dark', id:'ANWiy9QF20CtvKGNgVM4grRr7v8VNfmh3JH0rO60FGiZOFI7A3qpYB_0y9uVsMQBDfoOpJ3oHnHCTACdTfiJCHJHxOhJX_iOAj4IcUeUn-mZ0K20wrNcWPr_nQWV_10q0NCFhByFUuJqZ4aqkK8'},
  bar: {title:'The green bar', id:'ANWiy9TcSNwxOq9uTP_5kSs-UGoC1EvAK9Mm_H05dYSL3yHbkF76410oMWW3xr6rTquhhKhyk3Me7kcKXjIy59W8uTqCLuozKQaBDHwVr8O6nczvmmegj08aA-05cYf7tRgKTJFd_0a9ODtuDawY'},
  booths: {title:'Dining booths', id:'ANWiy9QeE_hFh4a-Pdk8SgMHytJrgqsmWp5l4QSsoYwylD3GiAOXaTGH8xpA6bZeJdwTjTOSVyQepL6SNvEeGvLQ_Y--r3gnozUF7TebLA1ILlk6bwgKDdJxmQaavcCs61EM-QZBvg7gzkRGjLQ'},
  dining: {title:'Inside the dining room', id:'ANWiy9RD1-NJufrQS2yYuq5p-pbmlbChUjz6EC7AGH49anEfoGiGe7VUD2bTVXNzg-ajOmX_lezmFvHGcLUzX4FsfVW7YNDaHeineVlI3UgcqWMTP9CC_Sct4K93SvrH4hb9uhPED12DRM7jhZ_I'},
  pottery: {title:'Stone and pottery alcove', id:'ANWiy9Q-bGnpfEFSiRE_uosfHUhGvsZqnMrNZn3g19vQC8hRTq4vkC_oF0MajDazjiuHQDRGpfF-FWlBFnoWKL_UsTvT_ZklOuRxtHE2miypuAxVl9bjgvDgRk-4Eg6wRQaAyWuqd2SNIWJosBs'},
  food: {title:'From the kitchen', id:'ANWiy9S1q38Qco_cioJif9O9_10v9YwxwDonFhwAigQYD-MNQg8kA3x81SS6T1jJe7LxNWhxPwnDbkETEy5732CaX9IHRF6Vveib6M8NEW6xMBC892g48dNvYt6r2hIOG2qrXa7RwpAbHlPCzj8'},
  table: {title:'Food and drink at Stone House', id:'ANWiy9RBNZYpNbSbWDrcufedDiBhHm1VlGWb6_Ul0vQC9VjjgA95YIzYVy5zCS83zuLb5D-GI8u3G_NWVaq_lrwc8MHwZAYbgU50QSpnq3cxHR71mtqM9_FdszXoPcBNCnrkTuSk9gMY0mALduM'},
  banquet: {title:'Banquet portfolio', url:'https://image.wedmegood.com/resized/1000X/uploads/member/26602795/1782730482_Screenshot_2026_06_29_162422.png'},
} as const

const clips = {
  bar: {title:'A look inside the bar', id:'ANWiy9R2rkqnw7UuH-o1hbSus2CIDuTyHDPx2nVVogiAc58ObkVFdUtWlG8xfeAvsJPTrRjDtJ8bMBtUK6XzDLEwQgIaicADPciAewuOM0oeWMZ_kJ2G-fiP27AsotUOG07UYWKsdRb5zcMsUngk', credit:'Traveller'},
  arrival: {title:'Arriving on Wakad Road', id:'ANWiy9QZkND35iFUJhcxN6wWncl6idQhGvjhjUD0AUkwS9-vRlzfzrpYIYcfCnLdIaZOiyU8hzViwVSVB11bFwufZ4wGUTeVgkNqJq-csUlgBn0iJzF5oq-rh1OrW25pTXs8bFRZoPfXVXvONHM', credit:'Traveller'},
} as const

export const creativeClubFilm = {src:'./stone-house-afterglow.webm',poster:'./stone-house-afterglow.webp'} as const

type PhotoKey = keyof typeof photos
type ClipKey = keyof typeof clips
const sections: Record<VenuePage,{title:string;photos:PhotoKey[];clips:ClipKey[]}> = {
  kitchen: {title:'Around the table',photos:['food','table','booths','dining','terrace'],clips:['bar']},
  club: {title:'Stone House after dark',photos:['bar','terrace','dining'],clips:['bar']},
  banquet: {title:'A look around Stone House',photos:['banquet','dining','pottery'],clips:[]},
  gallery: {title:'Photos from Stone House',photos:['terrace','booths','bar','pottery','dining','food','table','banquet'],clips:['bar','arrival']},
  visit: {title:'Before you arrive',photos:['pottery','terrace','dining'],clips:['arrival']},
}

export function venuePhoto(key:PhotoKey,width=900){
  const photo=photos[key]
  return 'id' in photo ? mapsMedia+photo.id+'=w'+width : photo.url
}

export function venueCover(page: VenuePage) {
  return 'url("'+venuePhoto(sections[page].photos[0],1200)+'")'
}

function VenueReels({items}:{items:ClipKey[]}) {
  const frame=useRef<HTMLDivElement>(null)
  const player=useRef<HTMLVideoElement>(null)
  const [selected,select]=useState(items[0])
  const [visible,setVisible]=useState(false)
  const [loaded,setLoaded]=useState(false)
  const [failed,setFailed]=useState(false)
  const clip=clips[selected]

  useEffect(()=>{
    const root=frame.current
    if(!root || typeof IntersectionObserver==='undefined')return
    const observer=new IntersectionObserver(([entry])=>{
      const inView=entry.intersectionRatio>=.4
      setVisible(inView)
      if(inView)setLoaded(true)
    },{threshold:.4})
    observer.observe(root)
    return ()=>observer.disconnect()
  },[])
  useEffect(()=>{
    const video=player.current
    if(!video)return
    const sync=()=>{
      if(!visible || document.hidden){video.pause();return}
      if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        video.muted=true
        void video.play().catch(()=>{})
      }
    }
    sync()
    document.addEventListener('visibilitychange',sync)
    return ()=>document.removeEventListener('visibilitychange',sync)
  },[selected,visible,loaded,failed])

  return <div className="venue-reels">
    <div className="venue-reel-screen" ref={frame}>
      {loaded && !failed
        ? <video key={selected} ref={player} src={mapsMedia+clip.id+'=m18'} poster={mapsMedia+clip.id+'=w540'} aria-label={clip.title} controls playsInline muted loop preload="none" onError={()=>setFailed(true)}/>
        : <button className="venue-reel-load" type="button" style={{backgroundImage:'url("'+mapsMedia+clip.id+'=w540")'}} onClick={()=>{setFailed(false);setLoaded(true)}}>
            <span>{failed?'Try video again':'Load video'} &nbsp; &#9654;</span>
          </button>}
    </div>
    <div className="venue-reel-detail">
      <h3>Stone House on video</h3>
      <div className="venue-reel-playlist" aria-label="Venue clips">
        {items.map(id=><button key={id} className="venue-button" type="button" aria-pressed={selected===id} onClick={()=>{if(id!==selected){setFailed(false);select(id)} setLoaded(true)}}>{clips[id].title}</button>)}
      </div>
      <p className="venue-fineprint">Clip by {clip.credit} on Google Maps.</p>
      <a href={mapsPhotos} target="_blank" rel="noreferrer">Open the original gallery &nearr;</a>
    </div>
  </div>
}

export function HomeReels(){
  return <section className="members-section home-reel-section" id="venue-reels" aria-labelledby="home-reels-title">
    <div className="section-heading"><p className="venue-kicker">Inside Stone House &middot; Wakad</p><h2 id="home-reels-title">A night at Stone House</h2></div>
    <VenueReels items={['bar','arrival']}/>
    <div className="venue-actions"><a className="venue-button filled" href="./club.html">Explore club nights</a><a className="venue-button" href="./gallery.html">Explore the gallery</a></div>
  </section>
}

export function VenueMedia({page}:{page:VenuePage}) {
  const section=sections[page]
  return <section id="venue-media" className="members-section venue-media" aria-labelledby="venue-media-title">
    <div className="section-heading"><h2 id="venue-media-title">{section.title}</h2></div>
    <div className="venue-photo-grid">
      {section.photos.map(key=>{
        const photo=photos[key]
        const fromMaps='id' in photo
        const src='id' in photo?mapsMedia+photo.id+'=w640':photo.url
        return <figure key={key}>
          <a href={src.replace('=w640','=w1200')} target="_blank" rel="noreferrer" aria-label={'Enlarge '+photo.title}>
            <img src={src} alt={photo.title} width={640} height={440} loading="lazy" decoding="async"/>
          </a>
          <figcaption><span>{photo.title}</span><a href={fromMaps?mapsPhotos:banquetSource} target="_blank" rel="noreferrer">{fromMaps?'Google Maps':'WedMeGood'} &nearr;</a></figcaption>
        </figure>
      })}
    </div>
    <div className="venue-actions"><a className="venue-button" href={mapsPhotos} target="_blank" rel="noreferrer">Browse all Google Maps photos and videos &nearr;</a></div>
    {section.clips.length>0 && <VenueReels items={section.clips}/>}
  </section>
}
