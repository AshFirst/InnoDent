import {setupFees} from './fees.js'

setupFees()
const header=document.querySelector('header')
const menu=document.querySelector('.menu')
function toggleMenu(open) {
  header.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',open)
}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'))
document.addEventListener('click',e=>{
  if(!menu.contains(e.target)) toggleMenu(false)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('open')){
    toggleMenu(false)
    menu.focus()
  }
})
header.addEventListener('focusout',e=>{
  if(!header.contains(e.relatedTarget)) toggleMenu(false)
})

// Keep booking within reach after the main button scrolls away.
const book=document.querySelector('#book')
const shortcut=book.cloneNode(true)
shortcut.removeAttribute('id')
shortcut.lastChild.textContent='Book a visit'
shortcut.setAttribute('aria-label','Book a visit on WhatsApp')
header.append(shortcut)
new IntersectionObserver(([entry])=>{
  header.classList.toggle('scrolled',!entry.isIntersecting)
},{rootMargin:'-'+header.offsetHeight+'px 0px 0px'}).observe(book)

const viewer=document.querySelector('.viewer')
const observer=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){
    observer.disconnect()
    setupModel().catch(error=>console.warn('Showing the static implant illustration.',error))
  }
},{rootMargin:'300px'})
observer.observe(viewer)

async function setupModel(){
  const {createImplant,renderImplant}=await import('./implant.js')
  const parts=createImplant()
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  if(!ctx) return
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const motion=document.querySelector('.motion')
  const assemble=document.querySelector('#assemble')
  let output,depth,request,previous=0,elapsed=0
  let spin=.35,tilt=.34,split=1,expanded=true,dragging=false,paused=reduced.matches,visible=false

  function queue(){
    if(visible && !request) request=requestAnimationFrame(frame)
  }
  function frame(now){
    request=0
    if(!visible) return
    const dt=Math.min(.055,(now-previous)/1000)
    previous=now
    const moving=!paused && !dragging
    if(moving){
      elapsed+=dt
      spin+=dt*.63
    }
    const goal=expanded?1:0
    split+=(goal-split)*(reduced.matches ? 1 : 1-Math.exp(-dt*6))
    if(Math.abs(goal-split)<.002) split=goal
    renderImplant(parts,output,depth,tilt+Math.sin(elapsed*.85)*.055,spin,-.09,split,Math.sin(elapsed*1.5)*.022)
    ctx.putImageData(output,0,0)
    if(!canvas.isConnected) viewer.replaceChildren(canvas)
    if(moving || split!==goal) queue()
  }
  function measure(){
    // Keep pixel cost bounded on high-density screens.
    canvas.height=Math.min(800,Math.round(viewer.clientHeight*Math.max(1.35,devicePixelRatio)))
    canvas.width=Math.round(canvas.height*.82)
    output=ctx.createImageData(canvas.width,canvas.height)
    depth=new Float32Array(output.width*output.height)
    queue()
  }
  function setPaused(value){
    paused=value
    motion.setAttribute('aria-label',paused?'Play animation':'Pause animation')
    motion.querySelector('use').setAttribute('href',paused?'#play':'#pause')
    queue()
  }
  motion.onclick=()=>setPaused(!paused)
  assemble.onclick=()=>{
    expanded=!expanded
    assemble.textContent=expanded?'Assemble':'Separate'
    queue()
  }
  viewer.onpointerdown=e=>{
    viewer.setPointerCapture(e.pointerId)
    dragging=true
  }
  viewer.onlostpointercapture=()=>{dragging=false;queue()}
  function rotate(dx,dy){
    spin+=dx
    tilt=Math.max(-1.45,Math.min(1.45,tilt+dy))
    queue()
  }
  viewer.onpointermove=e=>{
    if(viewer.hasPointerCapture(e.pointerId)) rotate(e.movementX*.016,e.movementY*.012)
  }
  viewer.onkeydown=e=>{
    const change={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key]
    if(change){
      e.preventDefault()
      rotate(...change)
    }
  }
  reduced.onchange=()=>setPaused(reduced.matches)
  setPaused(paused)
  viewer.tabIndex=0
  viewer.role='group'
  viewer.setAttribute('aria-label','3D dental implant. Drag or use the arrow keys to rotate it.')
  measure()
  new ResizeObserver(measure).observe(viewer)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    queue()
  }).observe(viewer)
}
