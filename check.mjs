import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {REVISION} from './assets/three.module.min.js'

assert.equal(REVISION,'170')
const html=readFileSync('index.html','utf8')
const css=readFileSync('style.css','utf8')
const header=html.match(/<header>[\s\S]*?<\/header>/)[0]
assert.match(header,/<select id="language"/)
const languages=[...header.matchAll(/<option lang="(\w+)" value="\1">/g)].map(([,lang])=>lang)
assert.deepEqual(languages,['en','mr','hi'])
for(const [element] of html.matchAll(/<[^>]+data-(?:mr|hi)=[^>]*>/g)){
  assert.match(element,/data-mr="[^"]+"/)
  assert.match(element,/data-hi="[^"]+"/)
}
for(const [,target] of html.matchAll(/href="#([^"]+)"/g)){
  assert(html.includes('id="'+target+'"'), target)
}
for(const [,file] of (html+css).matchAll(/(?:src="|href="|url\()([^#")]+)["\)]/g)){
  assert(file.startsWith('https://') || existsSync(file), file)
}

const chats=[...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map(([,href])=>new URL(href))
assert.equal(chats.length,2)
const [booking,contact]=chats
assert.match(booking.pathname,/^\/91\d{10}$/)
assert.equal(contact.pathname,booking.pathname)
assert.match(booking.searchParams.get('text'),/appointment/)
assert.match(contact.searchParams.get('text'),/question/)
assert(!html.replaceAll('https://wa.me'+booking.pathname,'').includes(booking.pathname.slice(-10)))

import {groups,schedule} from './fees.js'
import {createImplant,createTooth,renderImplant} from './implant.js'

const procedures=groups.flatMap(group=>group.rows)
assert.equal(procedures.length,29)
for(const [i,lang] of languages.entries()){
  const list=schedule(lang)
  const currency=new Intl.NumberFormat(lang+'-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})
  for(const [price,name,unit] of procedures){
    assert(name[i] && unit[i])
    assert(list.includes(`<td>${name[i]}</td><td>${unit[i]}</td><td>${currency.format(price)}</td>`))
  }
}
const model=createImplant()
const frame={width:164,height:200,data:new Uint8ClampedArray(164*200*4)}
const depth=new Float32Array(frame.width*frame.height)
const tooth=createTooth()
renderImplant(tooth,frame,depth,.34,.22,-.38,0,0,1.1)
const first=frame.data.slice()
assert(first.some((value,i)=>i%4===3 && value>0 && value<255))
renderImplant(tooth,frame,depth,.34,1,-.38,0,0,1.1,2)
assert(frame.data.some((value,i)=>value!==first[i]))
for(const split of [0,1]){
  renderImplant(model,frame,depth,.3,.5,-.25,split)
  assert(depth.filter(Number.isFinite).length>1500)
  assert(!depth.some((z,i)=>Number.isFinite(z) && (i<164||i>=depth.length-164||i%164===0||i%164===163)))
}
