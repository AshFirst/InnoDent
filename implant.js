import * as T from './assets/three.module.min.js'

const {PI, sin, cos, abs, exp, pow, sqrt} = Math
const turn = 2 * PI
// Smoothly join two tapered roots to a rounded crown with four cusps.
function enamel(x,y,z) {
  const a=x+.05*sin(5*z)+.06*z, b=z-.08*x-.04
  const groove=exp(-14*a*a)+exp(-16*b*b)
  const top=T.MathUtils.smoothstep(y,.74,1.29)
  const ridge=.12+.038*x-.052*z-.141*groove-.053*(exp(-240*a*a)+exp(-260*b*b))
  const width=.926+.11*y-.062*groove-.072*top
  const crown=(pow(abs(x/width),3.25)+pow(abs(z/(width*.91)),3)+pow(abs((y-.62-top*ridge)/.71),3.1))**.32-1
  const root=side=>{
    const t=(Math.sqrt(y*y+.04)-y)*.5
    const dx=x-side*(.435+.126*t+.041*sin(4*t))+.055*z
    const dz=z+.07*side*sin(2*t)
    return sqrt(dx*dx+dz*dz*.56+((y+.54+.06*side)*.239)**2)-(.50-.18*t-(y+t)*.29)
  }
  const join=(a,b,k)=>Math.min(a,b)-Math.max(k-abs(a-b),0)**2/(4*k)
  return join(crown,join(root(-1),root(1),.11),.43)
}

// Capture softbox reflections, a transparent centre and the dark rim of a drop.
function water(){
  const color=new Uint32Array(256*256)
  const bytes=new Uint8ClampedArray(color.buffer)
  for(let i=0;i<color.length;i++){
    const x=(i%256-127.5)/127.5, y=((i>>8)-127.5)/127.5
    const z=sqrt(Math.max(0,1-x*x-y*y))
    const rim=exp(-110*(z-.37)**2)+exp(-460*(z-.09)**2)
    const glow=exp(-10*(x-.21)**2-38*(y+.68)**2)
    const spec=exp(-pow((x+.47)/.24,4)-pow((y-.53)/.15,4))+
      exp(-200*(x-.69)**2-45*(y-.29)**2)+.5*exp(-36*(z-.53)**2)*abs(y)
    bytes[i*4]=12+100*rim+125*glow+245*spec
    bytes[i*4+1]=68+66*z+112*rim+130*glow+175*spec
    bytes[i*4+2]=187+53*z+90*rim+90*glow+112*spec
    bytes[i*4+3]=51+179*(1-z)+120*glow+207*spec
  }
  return color
}

export function createTooth(){
  // Surface nets put one vertex in each grid cell crossed by the enamel surface.
  const n=48, layer=n*n, step=.052, values=new Float32Array(layer*68)
  const ids=new Uint32Array(values.length)
  const vertices=[], indices=[]
  const stride=[1,n,layer]
  const corners=[0,1,n,n+1,layer,layer+1,layer+n,layer+n+1]
  for(let i=0;i<values.length;i++){
    const x=i%n, z=Math.floor(i/layer), y=Math.floor(i/n)%n
    values[i]=enamel((x-24)*step,(z-34)*step,(y-24)*step)
  }
  for(let i=0;i<values.length-layer;i++){
    const x=i%n, z=Math.floor(i/layer), y=Math.floor(i/n)%n
    if(x===n-1 || y===n-1 || corners.every(c=>(values[i+c]<0)===(values[i]<0))) continue
    const p=[0,0,0]
    let count=0
    for(let c=0;c<8;c++) for(let axis=0;axis<3;axis++){
      if(c & (1<<axis)) continue
      const a=values[i+corners[c]], b=values[i+corners[c]+stride[axis]]
      if((a<0)===(b<0)) continue
      for(let j=0;j<3;j++) p[j]+=j===axis ? a/(a-b) : (c>>j)&1
      count++
    }
    ids[i]=vertices.length/3
    vertices.push((x-24+p[0]/count)*step,(z-34+p[2]/count)*step,(y-24+p[1]/count)*step)
    for(let axis=0;axis<3;axis++){
      if((values[i]<0)===(values[i+stride[axis]]<0))continue
      const j=stride[(axis+1)%3],k=stride[(axis+2)%3]
      const a=ids[i],b=ids[i-j],c=ids[i-j-k],d=ids[i-k]
      if(values[i]<0) indices.push(a,d,c,a,c,b)
      else indices.push(a,b,c,a,c,d)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setIndex(indices)
  const normals=vertices.slice()
  for(let i=0;i<vertices.length;i+=3){
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2],h=.012
    normals[i]=enamel(x+h,y,z)-enamel(x-h,y,z)
    normals[i+1]=enamel(x,y+h,z)-enamel(x,y-h,z)
    normals[i+2]=enamel(x,y,z+h)-enamel(x,y,z-h)
  }
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geometry.normalizeNormals()
  const color=water()
  const drops=[[-1.29,1.11,.223],[1.21,-.99,.247],[1.28,1.19,.082],[-1.67,.56,.052],[-1.31,-1.17,.048],[.77,-1.39,.074]]
  return [
    {geometry,color:finish(true),height:0,offset:0},
    {geometry:new T.TorusGeometry(1.76,.085,28,160),color,ring:true},
    ...drops.map(([x,y,r])=>({geometry:new T.SphereGeometry(r,26,20),color,x,y}))
  ]
}


// Revolve a profile, leaving the centre of the fixture open for the abutment.
function lathe(profile, sides = 64) {
  return new T.LatheGeometry(profile.map(([r,y]) => new T.Vector2(r,y)), sides)
}

function molar() {
  const contour = new T.CatmullRomCurve3([
    [0,0],[.38,0],[.55,.05],[.66,.19],[.84,.54],[.91,.87],[.87,1.14],
    [.76,1.34],[.58,1.41],[.34,1.37],[.15,1.33],[0,1.32]
  ].map(([x,y])=>new T.Vector3(x,y,0)))
  const shape = lathe(contour.getPoints(52).map(p=>[p.x,p.y]),96)
  const pos = shape.attributes.position
  // Rounded rectangular section, four irregular cusps and two intersecting fissures.
  for (let i=0; i<pos.count; i++) {
    let x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i)
    const angle = Math.atan2(x,z)
    const k = (1 - .072*cos(4*angle) + .03*sin(3*angle)) * Math.min(1,y+.8)
    x *= k
    z *= k * .9
    const a=x+.04*sin(9*z)+.08*z, b=z+.04*cos(8*x)-.05
    const groove = exp(-16*a*a) + exp(-19*b*b)
    const top = T.MathUtils.smoothstep(y,.88,1.34)
    const swell = 1 - .034 * groove * T.MathUtils.smoothstep(y,.15,1)
    const ridge = .10+.08*x-.06*z-.122*groove-.032*(exp(-220*a*a)+exp(-240*b*b))
    pos.setXYZ(i,x*swell,y+ridge*top+.026*sin(7*x)*z,z*swell)
  }
  shape.computeVertexNormals()
  // Share the normals at the seam.
  const normals=shape.attributes.normal
  for(let i=0;i<53;i++) normals.copyAt(pos.count-53+i,normals,i)
  return shape
}

function fixture() {
  const profile = [[0,-2.02],[.16,-2.02],[.23,-1.98]]
  // The profile is sampled densely so the spiral can taper at both ends.
  const samples = 12, turns = 10
  for(let i=0; i<=samples*turns; i++) {
    const t=i/(samples*turns)
    profile.push([.23+.115*Math.pow(t,.52), -1.98+t*1.76])
  }
  profile.push([.37,-.2],[.39,-.18],[.39,-.15],[.36,-.14],[.36,-.12],[.39,-.11],
    [.39,-.09],[.36,-.08],[.36,-.06],[.41,-.05],[.41,-.01],[.39,0],[.22,0],[.2,-.02],[.2,-.23],[0,-.23])
  const shape=lathe(profile,56)
  const pos=shape.attributes.position
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i)
    if(y<=-1.98 || y>=-.22) continue
    const t=(y+1.98)/1.76
    const thread = (turns*t + Math.atan2(x,z)/turn + 1) % 1
    const rise = Math.max(0,Math.min(1,(thread-.1)*2,(.88-thread)*4))
    const r=1+.34*rise*Math.min(1,t*10,(1-t)*15)
    pos.setXYZ(i,x*r,y,z*r)
  }
  shape.computeVertexNormals()
  return shape
}

// Studio lighting keyed by each surface normal, precomputed once per finish.
function finish(enamel) {
  const pixels=new Uint32Array(256*256)
  const clamp=n=>Math.max(0,Math.min(255,Math.round(n)))
  for(let i=0;i<pixels.length;i++){
    const x=(i%256-127.5)/127.5, y=((i>>8)-127.5)/127.5
    const z=sqrt(Math.max(0,1-x*x-y*y))
    const u=2*x*z, v=2*y*z, w=2*z*z-1
    const edge = pow(1-z,3)
    const panel=(cx,cy,sx,sy)=>exp(-pow((u-cx)/sx,6)-pow((v-cy)/sy,6))
    let r,g,b
    if(enamel){
      const glow=160+37*y-31*x+54*z
      const spec = w>-.25 ? 74*panel(.62,.26,.087,.34)+70*panel(-.72,.39,.21,.43) : 0
      const rim=exp(-13*(z-.22)**2)
      const strip=exp(-160*(z-.31)**2)
      const shine=glow+spec+24*exp(-8*(x+.18)**2-7*(y-.33)**2)
      r=shine+24*edge+14*strip-17*rim
      g=shine+7+43*edge+22*strip+9*rim
      b=shine+29+74*rim+50*edge-10*y
    } else {
      const stripe = 180*panel(-.62,0,.18,1.2)+100*panel(.22,0,.26,1.3)+174*panel(.91,0,.08,1.1)
      const softbox = 70*panel(.1,.75,1,.21)+32*panel(0,-.9,.96,.17)
      const shine = 57+28*v+8*w+stripe+softbox+edge*55
      r=shine-9+5*u
      g=shine+4
      b=shine+20-10*u
    }
    pixels[i]=(255<<24)|(clamp(b)<<16)|(clamp(g)<<8)|clamp(r)
  }
  return pixels
}

export function createImplant(){
  const metal=finish(false)
  const joint=lathe([[0,-.2],[.16,-.2],[.17,-.18],[.17,0],[.36,0],[.38,.02],
    [.38,.06],[.32,.1],[.32,.14],[.39,.25],[.43,.28],[.43,.32],[.29,.32],
    [.23,.68],[.2,.71],[.1,.71],[.09,.49],[0,.49]])
  return [
    {geometry:molar(),color:finish(true),height:.31,offset:1.18},
    {geometry:joint,color:metal,height:0,offset:0},
    {geometry:fixture(),color:metal,height:0,offset:-1,threaded:true}
  ]
}

// A small orthographic depth buffer also works in browsers with WebGL disabled.
export function renderImplant(parts,output,depth,tilt,spin,lean,split,lift=0,zoom=1,time=0){
  const {width,height,data}=output
  const pixels=new Uint32Array(data.buffer)
  pixels.fill(0)
  depth.fill(-Infinity)
  const scale=zoom*Math.min(height/(4.75+split*1.98),width/3.85)
  const rotation=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,spin,lean,'ZXY'))
  for (const part of parts) {
    const {geometry,color}=part
    const vertices=geometry.attributes.position.array
    const normals=geometry.attributes.normal.array
    const triangles=geometry.index.array
    const projected=part.buffer ??= new Float32Array(vertices.length/3*5)
    let m=rotation.elements
    if(part.ring){
      const orbit=new T.Euler(1.90+.09*sin(time),.03*cos(time),.36+.1*cos(time*.8),'ZXY')
      m=new T.Matrix4().makeRotationFromEuler(orbit).elements
    }
    if(part.threaded) m=rotation.clone().multiply(new T.Matrix4().makeRotationY(turn*split)).elements
    const y0=part.height===undefined ? 0 : part.height+part.offset*split
    for(let j=0,k=0;j<vertices.length;j+=3,k+=5){
      const x=vertices[j], y=vertices[j+1]+y0,z=vertices[j+2]
      if(part.x!==undefined){
        projected[k]=width*.5+scale*(x+part.x+.09*cos(time*.83+part.y*4))
        projected[k+1]=height*(.5+lift)-scale*(y+part.y+.12*sin(time+part.x*3))
        projected[k+2]=z+2
        projected[k+3]=127.5+127*normals[j]
        projected[k+4]=127.5+127*normals[j+1]
        continue
      }
      projected[k]=width*.5+scale*(m[0]*x+m[4]*y+m[8]*z)
      projected[k+1]=height*(.5+lift)-scale*(m[1]*x+m[5]*y+m[9]*z)
      projected[k+2]=m[2]*x+m[6]*y+m[10]*z
      projected[k+3]=127.5+127*(m[0]*normals[j]+m[4]*normals[j+1]+m[8]*normals[j+2])
      projected[k+4]=127.5+127*(m[1]*normals[j]+m[5]*normals[j+1]+m[9]*normals[j+2])
    }
    for(let i=0;i<triangles.length;i+=3){
      const a=triangles[i]*5,b=triangles[i+1]*5,c=triangles[i+2]*5
      const x=projected[a], y=projected[a+1]
      const bx=projected[b]-x, by=projected[b+1]-y
      const cx=projected[c]-x, cy=projected[c+1]-y
      const area=bx*cy-by*cx
      if(area>=0) continue
      const x1=Math.max(0,Math.ceil(x+Math.min(0,bx,cx)))
      const x2=Math.min(width-1,Math.floor(x+Math.max(0,bx,cx)))
      const y1=Math.max(0,Math.ceil(y+Math.min(0,by,cy)))
      const y2=Math.min(height-1,Math.floor(y+Math.max(0,by,cy)))
      for(let py=y1;py<=y2;py++){
        for(let px=x1;px<=x2;px++){
          const u=((px-x)*cy-(py-y)*cx)/area
          const v=((py-y)*bx-(px-x)*by)/area
          const t=1-u-v
          if(u<0||v<0||t<0) continue
          const index=py*width+px
          const z=projected[a+2]*t+projected[b+2]*u+projected[c+2]*v
          if(depth[index]>=z) continue
          depth[index]=z
          const nx=projected[a+3]*t+projected[b+3]*u+projected[c+3]*v
          const ny=projected[a+4]*t+projected[b+4]*u+projected[c+4]*v
          const pixel=color[(nx|0)+((ny|0)<<8)]
          if((pixel>>>24)===255 || !pixels[index]) pixels[index]=pixel
          else{
            const a=(pixel>>>24)/255
            for(let channel=0;channel<3;channel++){
              const offset=index*4+channel
              data[offset]+=(((pixel>>>(channel*8))&255)-data[offset])*a
            }
          }
        }
      }
    }
  }
}
