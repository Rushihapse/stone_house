import {useState} from 'react'

const themeKey='stone-house-theme'

export function initializeTheme(){
  try{
    document.documentElement.dataset.theme=localStorage.getItem(themeKey)==='light'?'light':'dark'
  }catch{
    document.documentElement.dataset.theme='dark'
  }
}

export function ThemeToggle(){
  const [light,setLight]=useState(()=>typeof document!=='undefined'&&document.documentElement.dataset.theme==='light')
  function toggle(){
    const next=light?'dark':'light'
    document.documentElement.dataset.theme=next
    setLight(next==='light')
    try{localStorage.setItem(themeKey,next)}catch{/* The in-page theme still works. */}
  }
  return <button className="theme-toggle" type="button" aria-label="Light mode" aria-pressed={light} title={light?'Switch to dark mode':'Switch to light mode'} onClick={toggle}>
    <span aria-hidden="true">{light?'☾':'☀'}</span><span className="theme-text">{light?'Dark':'Light'}</span>
  </button>
}
