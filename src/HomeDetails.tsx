import {mapsPhotos, instagram, map, phone, pageLabels} from './content'
import {HomeReels,venuePhoto} from './VenueMedia'

export function HomeDetails({onReserve}:{onReserve:()=>void}) {
  return <div className="home-details">
    <section className="hospitality" id="hospitality" aria-labelledby="hospitality-title">

      <img src="./stone-house-terrace.webp" alt="Stone House terrace with lanterns, woven chairs and a timber pergola" width={1080} height={720} loading="lazy"/>
      <div className="hospitality-copy">
        <p className="eyebrow">Stone House, Wakad</p>
        <h2 id="hospitality-title">Make an evening of it</h2>
        <p>Catch up over dinner, order a cocktail at the bar, or get the whole family together for a celebration. Whatever brings you to Wakad, we’ll be glad to have you.</p>
        <div className="visit-links">
          <a href={mapsPhotos} target="_blank" rel="noreferrer">See photos on Google Maps</a>
          <a href={instagram} target="_blank" rel="noreferrer">Follow Stone House</a>
        </div>
      </div>
    </section>
    <section className="members-section venue-editorial" aria-labelledby="rooms-heading">
      <div className="section-heading"><p className="venue-kicker">Kitchen &middot; Bar &middot; Banquet</p><h2 id="rooms-heading">Find your evening</h2></div>
      <div className="editorial-grid">
        <a href="./kitchen.html"><img src={venuePhoto('booths')} alt="Terracotta booths in the Stone House dining room" loading="lazy" decoding="async"/><span><strong>The kitchen</strong><small>Dinner with friends &rarr;</small></span></a>
        <a href="./club.html"><img src={venuePhoto('bar')} alt="Stone House green bar with illuminated arches" loading="lazy" decoding="async"/><span><strong>After dark</strong><small>Music and drinks &rarr;</small></span></a>
        <a href="./banquet.html"><img src={venuePhoto('banquet')} alt="Stone House banquet portfolio" loading="lazy" decoding="async"/><span><strong>The banquet</strong><small>Weddings and gatherings &rarr;</small></span></a>
      </div>
      <p className="image-sources"><a href={mapsPhotos} target="_blank" rel="noreferrer">Google Maps photos &nearr;</a><a href="https://www.wedmegood.com/wedding-venues/Stone-House-Kitchen-Bar-and-Banquet-26602795" target="_blank" rel="noreferrer">Banquet portfolio &nearr;</a></p>
    </section>
    <HomeReels/>
    <figure className="hospitality arrival-editorial">
      <img src="./stone-house-arrival.webp" alt="Illustrated stone façade at twilight with warm entrance lighting" width={1672} height={941} loading="lazy" decoding="async"/>
      <figcaption className="hospitality-copy"><p className="eyebrow">Stone House, after dusk</p><h2>From the first welcome</h2><p>An architectural illustration inspired by the warmth of a night out in Wakad.</p><div className="visit-links"><a href="#arrival">Return to the 3D entrance &uarr;</a></div></figcaption>
    </figure>
    <section className="plan-strip" aria-label="Plan your visit">
      <div><h3>Dinner and drinks</h3><p>Joining us for dinner? Tell us when and how many.</p><button className="outline" onClick={onReserve}>Reserve a table</button></div>
      <div><h3>Private celebrations</h3><p>Tell us what you’re celebrating and who’s coming.</p><a className="outline" href="./banquet.html#page-details">Plan a celebration</a></div>
      <div><h3>Find the venue</h3><p>Wakad Road, Kaspate Wasti, Pimpri-Chinchwad.</p><a href={map} className="outline" target="_blank" rel="noreferrer">Get directions</a></div>
    </section>
    <nav className="venue-home-links" aria-label="Stone House pages">
      {Object.entries(pageLabels).map(([slug,label])=><a key={slug} href={'./'+slug+'.html'}>{label} <span aria-hidden="true">&rarr;</span></a>)}
    </nav>
    <footer className="home-footer">
      <a href="#orbit" className="brand"><img src="./stone-house-mark.webp" alt="" className="brand-mark" width={34} height={40}/><span>Stone House<small>Kitchen &middot; Bar &middot; Banquet</small></span></a>
      <a href={'tel:'+phone}>+91 91454 15577</a>
      <a href="#orbit">Back to top</a>
      <p className="footer-credit">Developed and maintained by <strong>REDCYBERFOX</strong></p>
    </footer>
  </div>
}
