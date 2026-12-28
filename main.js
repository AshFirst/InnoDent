import {setupFees} from './fees.js'

const language=document.querySelector('#language')
setupFees(language)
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

// Keep booking within reach after the opening scene.
const book=document.querySelector('#book')
const shortcut=book.cloneNode(true)
shortcut.removeAttribute('id')
shortcut.lastChild.textContent='Book a visit'
shortcut.lastChild.dataset.mr='वेळ घ्या'
shortcut.lastChild.dataset.hi='समय लें'
document.querySelector('.header-actions').append(shortcut)
const story=document.querySelector('.story')
const marker=document.querySelector('#implant')
const viewer=document.querySelector('.viewer')
const hero=document.querySelector('.hero')
const explainer=document.querySelector('.explainer')
const explore=document.querySelector('.explore')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const tide=document.querySelector('.tide')
const motion=document.querySelector('.motion')
const assemble=document.querySelector('#assemble')
let expanded=true,paused=reduced.matches
const labels={
  en:{language:'Language',menu:'Menu',nav:'Main',visit:'Plan your visit',assemble:'Assemble',separate:'Separate',pause:'Pause animation',play:'Play animation',tooth:'3D tooth',implant:'3D dental implant',rotate:'Drag or use the arrow keys to rotate.'},
  mr:{language:'भाषा',menu:'मेनू',nav:'मुख्य',visit:'भेटीचे नियोजन',assemble:'जोडा',separate:'वेगळे करा',pause:'अ‍ॅनिमेशन थांबवा',play:'अ‍ॅनिमेशन सुरू करा',tooth:'3D दात',implant:'3D डेंटल इम्प्लांट',rotate:'फिरवण्यासाठी ओढा किंवा बाणांची बटणे वापरा.'},
  hi:{language:'भाषा',menu:'मेन्यू',nav:'मुख्य',visit:'मिलने की जानकारी',assemble:'जोड़ें',separate:'अलग करें',pause:'ऐनिमेशन रोकें',play:'ऐनिमेशन चलाएँ',tooth:'3D दाँत',implant:'3D डेंटल इम्प्लांट',rotate:'घुमाने के लिए खींचें या तीर वाली कुंजियाँ दबाएँ।'}
}
function labelModel(){
  const text=labels[language.value]
  motion.setAttribute('aria-label',paused?text.play:text.pause)
  assemble.textContent=expanded?text.assemble:text.separate
  viewer.setAttribute('aria-label',`${story.classList.contains('light')?text.implant:text.tooth}. ${text.rotate}`)
}
const translated=document.querySelectorAll('[data-mr]')
for(const el of translated) el.dataset.en=el.textContent
function changeLanguage(){
  const lang=language.value
  const text=labels[lang]
  document.documentElement.lang=lang
  for(const el of translated) el.textContent=el.dataset[lang]
  language.setAttribute('aria-label',text.language)
  menu.setAttribute('aria-label',text.menu)
  document.querySelector('#nav').setAttribute('aria-label',text.nav)
  document.querySelector('#visit').setAttribute('aria-label',text.visit)
  shortcut.setAttribute('aria-label',lang==='en'?'Book a visit on WhatsApp':book.textContent)
  labelModel()
}
language.addEventListener('change',changeLanguage)
changeLanguage()
const set=(name,value)=>story.style.setProperty('--'+name,value)
const ease=(x,start,end)=>{
  const t=Math.min(1,Math.max(0,(x-start)/(end-start)))
  return t*t*(3-2*t)
}

for(let i=0;i<20;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',`M-10 ${540+i*6} C450 ${800-i*16} 800 ${260+i*22} 1030 ${347+i*9} S1400 ${280+i*13} 1520 ${40+i*13}`)
  tide.append(path)
}

let progress,travel,scan,queue,target
function scrollScene(){
  const amount=Math.max(0,Math.min(1,scrollY/marker.offsetTop))
  target=reduced.matches ? Number(amount>=.5) : amount
  if(target===progress) return
  if(!queue || reduced.matches || Math.abs(target-progress)>.5) pose(target)
  queue?.()
}
function pose(p){
  if(progress===p) return
  progress=p
  travel=ease(p,.07,.88)
  scan=ease(p,.27,.62)
  const light=p>.48
  const exit=ease(p,0,.27)
  const entry=ease(p,.61,.93)
  set('exit',exit)
  set('entry',entry)
  set('travel',travel)
  set('scan',scan)
  set('light',ease(p,.32,.69))
  set('focus',ease(p,.15,.43)*(1-ease(p,.46,.73)))
  set('beam',ease(scan,0,.19)*(1-ease(scan,.8,1)))
  hero.inert=explore.inert=exit===1
  explainer.inert=entry===0
  header.classList.toggle('scrolled',exit>.92)
  header.classList.toggle('light',light)
  if(story.classList.contains('light')!==light){
    story.classList.toggle('light',light)
    labelModel()
  }
}
window.addEventListener('resize',scrollScene)
window.addEventListener('scroll',scrollScene,{passive:true})
scrollScene()

async function setupModel(){
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  if(!ctx) return
  const {createImplant,createTooth,renderImplant}=await import('./implant.js')
  const tooth=createTooth(),implant=createImplant()
  let output,depth,request,previous=0,elapsed=0
  let spin=0,tilt=.34,velocity=0,pan=0,aim=0,split=1
  let dragging=false,visible=false

  queue=()=>{
    if(visible && !request) request=requestAnimationFrame(frame)
  }
  function frame(now){
    request=0
    if(!visible) return
    const dt=Math.min(.05,(now-previous)/1000)
    previous=now
    // Soften wheel steps without taking over native scrolling or anchor links.
    const delta=target-progress
    pose(Math.abs(delta)<.001 ? target : progress+delta*(1-Math.exp(-dt*14)))
    const moving=!paused && !dragging
    if(moving){
      elapsed+=dt
      spin+=velocity*dt
      velocity*=Math.exp(-dt*5)
      pan+=(aim-pan)*(1-Math.exp(-dt*5))
    }
    const goal=expanded?1:0
    split+=(goal-split)*(reduced.matches ? 1 : 1-Math.exp(-dt*6))
    if(Math.abs(goal-split)<.002) split=goal

    const wave=Math.sin(elapsed*1.45)
    const attitude=tilt+.07*Math.sin(elapsed*.78)
    const angle=spin+pan+travel*Math.PI*2+.22-2.9*Math.exp(-elapsed*4)*(reduced.matches?0:1)
    const size=canvas.width
    const cut=Math.round(size*scan)
    // Draw each side of the moving scan line with its own depth buffer pass.
    if(cut<size){
      const yaw=angle+.38*Math.sin(elapsed*.68)
      renderImplant(tooth,output,depth,attitude,yaw,-.38+.07*wave+.27*travel,0,.017*wave,1.1,elapsed)
      ctx.putImageData(output,0,0,0,cut,size,size-cut)
    }
    if(cut>0){
      renderImplant(implant,output,depth,attitude,angle+elapsed*.45,-.11,split*ease(progress,.59,.96),.012*wave)
      ctx.putImageData(output,0,0,0,0,size,cut)
    }
    if(!canvas.isConnected) viewer.replaceChildren(canvas)
    tide.style.setProperty('--wave',wave)
    if(moving || split!==goal || progress!==target) queue()
  }
  function measure(){
    const density=Math.min(1.75,Math.max(1.3,devicePixelRatio))
    const size=Math.min(960,Math.round(viewer.clientWidth*density))
    if(!size || size===canvas.width && output) return
    canvas.width=canvas.height=size
    output=ctx.createImageData(size,size)
    depth=new Float32Array(size*size)
    queue()
  }
  function setPaused(value){
    paused=value
    velocity=0
    labelModel()
    motion.querySelector('use').setAttribute('href',paused?'#play':'#pause')
    story.classList.toggle('paused',paused)
    queue()
  }
  motion.onclick=()=>setPaused(!paused)
  assemble.onclick=()=>{
    expanded=!expanded
    labelModel()
    queue()
  }
  story.onpointermove=e=>{
    if(e.pointerType==='mouse' && !dragging) aim=(e.clientX/innerWidth-.5)*.43
  }
  story.onpointerleave=()=>{aim=0}
  let lastX,lastY
  viewer.onpointerdown=e=>{
    if(!e.isPrimary) return
    viewer.setPointerCapture(e.pointerId)
    lastX=e.clientX
    lastY=e.clientY
    dragging=true
    velocity=0
  }
  viewer.onlostpointercapture=()=>{dragging=false;queue()}
  function rotate(dx,dy){
    spin+=dx
    tilt=Math.max(-1.35,Math.min(1.35,tilt+dy))
    queue()
  }
  viewer.onpointermove=e=>{
    if(!viewer.hasPointerCapture(e.pointerId)) return
    const dx=e.clientX-lastX
    velocity=paused?0:Math.max(-5,Math.min(5,dx*.4))
    rotate(dx*.014,(e.clientY-lastY)*.01)
    lastX=e.clientX
    lastY=e.clientY
  }
  viewer.onkeydown=e=>{
    const change={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key]
    if(change){
      e.preventDefault()
      rotate(...change)
    }
  }
  reduced.onchange=()=>{scrollScene();setPaused(reduced.matches)}
  setPaused(paused)
  viewer.tabIndex=0
  viewer.role='group'
  measure()
  story.classList.add('ready')
  new ResizeObserver(measure).observe(viewer)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    queue()
  }).observe(story)
}
setupModel().catch(error=>console.warn('Showing the static dental illustration.',error))
