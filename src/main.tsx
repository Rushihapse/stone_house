import {useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {App} from './App'
import {VenueSite, pageLabels} from './VenuePages'
import type {VenuePage} from './VenuePages'
import {initializeTheme} from './ThemeToggle'
import './style.css'

initializeTheme()

const root=document.getElementById('root')!
const page=root.dataset.page as VenuePage | undefined
function Site(){
  useEffect(()=>{
    const anchor=document.getElementById(window.location.hash.slice(1))
    if(anchor)anchor.scrollIntoView({behavior:'instant'})
  },[])
  return page && Object.hasOwn(pageLabels,page) ? <VenueSite page={page}/> : <App/>
}

createRoot(root).render(<Site/>)
