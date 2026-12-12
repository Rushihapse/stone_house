import type {World} from './venueGeometry'

type Vec=[number,number,number]
type Lamp=[number,number,number,number]
const coal:Vec=[.15,.14,.16], oak:Vec=[.27,.16,.12], velvet:Vec=[.45,.10,.15], brass:Vec=[.68,.42,.20], red:Vec=[.88,.10,.25]
export const clubShots=[
  {from:[3.1,2.25,7.05],to:[1.9,1.74,-.75],look:[-1.5,1.48,-5.7]},
  {from:[2.4,2.31,7.4],to:[.42,1.72,-.9],look:[0,1.71,-6.8]},
  {from:[3.5,2.05,5.9],to:[1.4,1.56,-.7],look:[-2.15,1.36,-5.1]},
] satisfies {from:Vec;to:Vec;look:Vec}[]
export const clubLamps:Lamp[][]=[
  [[-2,2.72,-6.5,7],[.7,2.5,-4.6,4],[3.1,1.3,1.3,3]],
  [[-2.85,2.7,-6.9,4],[2.85,2.7,-6.9,4],[0,3.16,-2.6,2]],
  [[-2.5,1.6,-4.2,5],[2.1,2.7,-6,4],[-4,2.8,2,4]],
]

export function clubWorld(stage:number):World{
  const solid:World['solid']=[]
  const add=(at:Vec,size:Vec,tint:Vec,finish=0,glow=0,shape:World['solid'][number]['shape']='box')=>{
    solid.push({at,size,tint,finish,glow,shape,angle:0})
  }
  const wood:Vec=[.32,.21,.16]
  add([0,-.15,0],[16,.30,26],coal,1)
  add([0,1.72,-8.4],[13,3.44,.22],coal,5)
  add([0,3.49,-1.2],[13,.18,15],coal)
  for(const side of [-1,1]){
    add([side*6.5,1.72,-1.2],[.32,3.44,15],coal,5)
    for(let n=0;n<20;n++)add([side*6.29,1.62,-7.9+n*.65],[.12,3.24,.17],oak,2)
    add([side*6.29,3.21,-1.23],[.07,.032,13.9],red,0,.85)
  }
  for(let i=0;i<9;i++)add([0,3.32,-7.8+i*1.4],[12.7,.18,.16],wood,2)
  if(stage===1){
    add([0,.58,-6.18],[9.5,1.16,1.07],oak,2)
    add([0,1.16,-6.18],[9.67,.13,1.18],brass,9)
    add([0,1.08,-5.61],[9.50,.035,.044],[1,.64,.18],0,.95)
    for(let n=0;n<46;n++)add([-4.52+n*.20,.58,-5.61],[.067,1.08,.11],wood,2)
    for(const y of [1.58,2.05,2.51]){
      add([0,y,-7.98],[9.78,.08,.51],oak,2)
      add([0,y+.052,-7.83],[9.78,.027,.062],brass,0,.9)
      for(let n=0;n<39;n++){
        const h=.16+(n%5)*.045,x=-4.66+n*.24
        add([x,y+.062+h/2,-7.92],[.12,h,.104],n%3?[.44,.30,.14]:[.19,.29,.20],8,.14,'round')
        add([x,y+h+.083,-7.92],[.058,.041,.051],brass,9,.26,'round')
      }
    }
    for(let n=0;n<8;n++){
      const x=-4.2+n*1.17
      add([x,.65,-4.62],[.09,1.27,.09],brass,9,0,'round')
      add([x,1.28,-4.62],[.43,.15,.43],velvet,4,0,'soft')
      add([x,.06,-4.62],[.32,.10,.32],coal,9,0,'round')
    }
  }else if(stage===2){
    add([0,.18,-6.7],[8.8,.36,3],coal)
    add([0,.91,-6.66],[3.45,1.1,1.05],oak,2)
    add([0,1.47,-6.66],[3.52,.075,1.12],coal,9)
    for(const x of [-.86,0,.86]){
      add([x,1.57,-6.58],[.56,.12,.43],coal,9)
      add([x,1.644,-6.58],[.23,.022,.23],brass,9,.23,'round')
    }
    for(const x of [-3.53,3.53])for(const y of [.83,1.6,2.37]){
      add([x,y,-7.35],[.78,.73,.64],coal)
      add([x,y,-7.008],[.45,.45,.07],[.09,.09,.1],0,0,'round')
    }
    for(let n=0;n<39;n++){
      const x=(n-19)*.265
      const h=.45+(Math.sin(n*.44)**2)*1.48
      add([x,2.11,-8.15],[.055,h,.07],red,0,.70)
    }
    for(const x of [-3.8,-1.9,0,1.9,3.8])add([x,3.19,-2.9],[.06,.05,6.4],red,0,.58)
  }else{
    for(const side of [-1,1])for(const z of [-5.35,-1.9,1.55]){
      const x=side*4.56
      add([x,.29,z],[1.55,.58,2.28],oak,2)
      add([x,.57,z],[1.52,.29,2.26],velvet,4,0,'soft')
      for(let n=0;n<14;n++)add([x+1.04*side,.83,z+(n-6.5)*.16],[.24,.92,.21],velvet,4,0,'soft')
      add([x-side*1.74,.76,z],[1.18,.093,1.18],wood,2,0,'round')
      add([x-side*1.74,.37,z],[.13,.74,.13],brass,9,0,'round')
      add([x-side*1.74,.87,z],[.115,.14,.115],brass,9,.75,'round')
    }
    for(const x of [-3.6,-1.2,1.2,3.6]){
      add([x,3.03,-4.9],[.028,.84,.028],coal)
      add([x,2.63,-4.9],[.36,.27,.36],brass,9,.38,'soft')
    }
  }
  return {solid,moving:[],clear:[.13,.085,.102]}
}
