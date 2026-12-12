import type {World} from './venueGeometry'

type Vec = [number,number,number]
type Light = [number,number,number,number]
const brick:Vec=[.46,.28,.20], timber:Vec=[.25,.17,.12], canvas:Vec=[.81,.73,.60]
const plaster:Vec=[.57,.52,.43], leaf:Vec=[.18,.30,.22], water:Vec=[.18,.30,.30]
const amber:Vec=[.98,.70,.40], stone:Vec=[.36,.35,.30]

export const hotelShots: {from:Vec;to:Vec;look:Vec;openingLook?:Vec;curve?:Vec}[]=[
  {from:[5,4.5,15],curve:[4.5,2.7,9],to:[1.2,1.8,2.2],look:[.5,1.85,-2.2]},
  {from:[3.4,2.25,5.3],to:[1.45,1.66,-.9],look:[-1.3,1.45,-4.6]},
  {from:[4.3,2.2,7],curve:[3,1.6,3.2],to:[.55,1.7,.7],look:[.2,1.4,-4.8]},
  {from:[4.5,3.9,9],curve:[4,2,4],to:[1.55,1.68,-.3],look:[-.5,1.2,-6]},
]
export const hotelLamps:Light[][]=[
  [[-2,2.8,-.8,5.4],[2,2.6,-1,5.3],[0,1.5,-4.3,4.8]],
  [[-2.3,1.7,-3.6,5.5],[1.8,2.7,-2.1,4],[3,1.4,-4.9,4.5]],
  [[-3.4,2.1,-2,4.3],[.2,2.3,-2.3,5.3],[3.3,1.75,-5,4.3]],
  [[-3.3,1.4,1,4],[3.1,1.4,-5,4],[.4,2.4,-7,4.5]],
]

export function hotelWorld(stage:number):World{
  const solid:World['solid']=[]
  const put=(at:Vec,size:Vec,tint:Vec,finish=0,glow=0,shape:World['solid'][number]['shape']='box',angle=0)=>{
    solid.push({at,size,tint,finish,glow,shape,angle})
  }
  const greens:Vec[]=[[.14,.24,.16],[.19,.30,.20],[.23,.35,.23]]
  function tree(x:number,z:number,scale:number){
    put([x,1.35*scale,z],[.21*scale,2.7*scale,.21*scale],timber,2,0,'round')
    for(let n=0;n<11;n++){
      const a=n*2.399, distance=(.25+(n%4)*.20)*scale
      put([x+Math.sin(a)*distance,(2.6+(n%3)*.27)*scale,z+Math.cos(a)*distance],
        [1.5*scale,(.73+n%2*.2)*scale,1.2*scale],greens[n%3],0,0,'soft',a)
    }
  }
  function masonry(x:number,z:number,width:number,height:number){
    put([x,height/2,z],[width,height,.48],brick,1)
    const count=Math.ceil(width/.68)
    const length=(width-.04)/count
    for(let row=0;row<Math.floor(height/.27);row++)for(let col=0;col<count;col++){
      const tone=1+Math.sin(col*9.13+row*2.5)*.11
      put([x-width/2+.02+(col+.5)*length,(row+.51)*.27,z+.246],[length-.018,.253,.026],
        brick.map(channel=>channel*tone) as Vec,1)
    }
  }
  function roof(x:number,z:number,width:number,depth:number,height:number){
    put([x,height,z],[width,.26,depth],timber,2)
    put([x,height+.16,z],[width+.16,.08,depth+.21],stone,1)
    for(let n=0;n<Math.floor(width/.48);n++) put([x-width/2+.16+n*.48,height-.13,z],[.085,.15,depth+.09],timber,2)
  }
  function lantern(x:number,y:number,z:number){
    put([x,y,z],[.085,.27,.085],timber,2)
    put([x,y,z+.048],[.044,.17,.018],amber,0,.81)
  }
  function pool(x:number,z:number,width:number,depth:number){
    put([x,.025,z],[width,.047,depth],water,10)
    for(const sign of [-1,1]){
      put([x+sign*(width/2+.14),.055,z],[.26,.11,depth+.55],stone,1)
      put([x,.055,z+sign*(depth/2+.14)],[width,.11,.26],stone,1)
    }
  }
  function room(){
    put([0,-.12,-1],[14,.24,16],stone,1)
    put([0,1.85,-7.1],[13,3.7,.32],plaster,5)
    put([-6,1.85,-1.6],[.29,3.7,11],plaster,5)
    roof(0,-2,12.35,11.5,3.64)
    for(let n=0;n<22;n++){
      put([-5.75+n*.53,.014,-2],[.018,.016,10.5],timber,2)
    }
  }
  put([0,-.32,0],[76,.37,73],leaf)
  if(stage===1){
    put([0,-.045,3],[15,.09,18],stone,1)
    pool(-3.65,3.4,3.8,7.8)
    masonry(-4.75,-2.8,3.9,3.6)
    masonry(5.1,-3.2,4.3,3.6)
    masonry(0,-7.2,14,3.6)
    roof(0,-3.5,15,7,3.73)
    for(const x of [-2.8,2.75,6.7]){
      put([x,1.8,-1.37],[.19,3.6,.26],timber,2)
      lantern(x,2.34,-1.19)
    }
    for(let n=0;n<14;n++)put([3.12+n*.21,1.8,-2.91],[.09,3.57,.13],timber,2)
    put([0,.04,-3.75],[5.7,.16,5.95],plaster,1)
    put([0,.47,-5.2],[2.8,.86,.73],brick,1)
    put([0,.95,-5.2],[2.97,.14,.91],timber,2)
    for(let n=0;n<17;n++)put([-1.39+n*.174,.51,-4.823],[.07,.76,.038],timber,2)
    for(const x of [-1.8,0,1.8]){
      put([x,3.29,-3.4],[.021,.53,.021],timber,2)
      put([x,2.96,-3.4],[.40,.27,.40],amber,3,.55,'soft')
    }
    for(const x of [-1.36,.14,1.64])put([x,.013,2.9],[.012,.012,7.8],timber)
    for(let n=0;n<6;n++){
      const x=-6.8+n*2.74
      put([x,.15,-.64],[.13,.30,.13],stone,1)
      put([x,.16,-.555],[.06,.05,.026],amber,0,.81)
    }
    for(let n=0;n<16;n++)tree((n%2?1:-1)*(8+n%4*2),8-n*1.17,1+n%3*.19)
  }else if(stage===2){
    room()
    masonry(-2.6,-6.86,6,3.4)
    put([-2,.23,-3.8],[3.55,.45,3.61],timber,2)
    put([-2,.59,-3.77],[3.39,.36,3.49],canvas,4,0,'soft')
    put([-2,.42,-3.60],[3.21,.31,3.60],canvas,4)
    put([-2,.9,-5.55],[3.63,1.41,.22],timber,2)
    for(const x of [-2.81,-1.19]){
      put([x,.85,-4.99],[1.24,.25,.64],canvas,4,0,'soft')
      put([x+(x<-2?-1.51:1.51),.51,-5],[.76,.99,.63],timber,2)
      lantern(x+(x<-2?-1.53:1.53),1.34,-5.63)
    }
    put([-2,.83,-2.95],[3.19,.044,1.62],[.39,.44,.36],4)
    for(let n=0;n<23;n++)put([.65+n*.225,1.9,-6.61],[.115,3.33,.09],timber,2)
    put([2.75,.18,-2.7],[1.75,.36,.68],timber,2)
    put([2.75,.43,-2.7],[1.65,.18,.63],canvas,4,0,'soft')
  }else if(stage===3){
    room()
    masonry(-2.25,-6.85,7,3.4)
    for(const x of [-3,1.5])for(const z of [-4.2,-.1]){
      put([x,.81,z],[2.34,.13,1.17],timber,2)
      put([x,.39,z],[.19,.76,.19],timber,2)
      for(const side of [-1,1])for(const dx of [-.56,.56]){
        put([x+dx,.46,z+side*.86],[.56,.16,.57],canvas,4,0,'soft')
        put([x+dx,.76,z+side*1.07],[.59,.47,.11],timber,2)
        for(const leg of [-.21,.21])put([x+dx+leg,.19,z+side*.86],[.058,.38,.48],timber,2)
      }
      put([x,.93,z],[.11,.16,.11],amber,0,.45,'round')
      put([x,3.04,z],[.02,1.0,.02],timber)
      put([x,2.58,z],[.48,.34,.48],amber,3,.37,'soft')
    }
    put([2.5,.51,-6.02],[4.8,1.02,.97],brick,1)
    put([2.5,1.04,-6.02],[4.86,.09,1.06],stone,1)
  }else{
    put([0,-.045,-1.4],[14,.09,15],stone,1)
    pool(-1,-1.9,5.9,9.9)
    for(const x of [-5.6,4.6])for(const z of [1.9,-.6,-3.2]){
      put([x,.24,z],[1.74,.47,.68],timber,2)
      put([x,.51,z],[1.67,.13,.65],canvas,4,0,'soft')
    }
    roof(0,-8.3,9,3.15,2.99)
    masonry(0,-9.4,8.35,2.8)
    for(const x of [-4,-1.3,1.4,4]){
      put([x,1.45,-7.1],[.15,2.9,.15],timber,2)
      lantern(x,1.72,-7)
    }
    for(let n=0;n<22;n++)tree((n%2?1:-1)*(7.6+n%5*1.73),5-n*.84,.85+(n%4)*.19)
  }
  return {solid,moving:[],clear:stage===2?[.15,.14,.12]:[.17,.24,.225]}
}
