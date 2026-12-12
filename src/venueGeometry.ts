type Point = [number, number, number]
type RGB = [number, number, number]
enum Finish { Plain, Stone, Timber, Wicker, Fabric, Plaster, Leather, Lacquer, Glass, Metal }
type Prop = { at: Point; size: Point; tint: RGB; glow: number; angle: number; shape: 'box' | 'round' | 'soft'; tilt?: number; finish?: Finish }
export type World = { solid: Prop[]; moving: Prop[]; clear: RGB }
const stone: RGB = [.53,.42,.30]
const dark: RGB = [.15,.105,.077]
const gold: RGB = [1,.69,.32]
const leaf: RGB = [.21,.33,.22]
const cloth: RGB = [.56,.28,.17]
const glass: RGB = [.12,.29,.30]
const signGlyphs: Record<string,string[]> = {
  S:['111','100','111','001','111'], T:['111','010','010','010','010'],
  O:['111','101','101','101','111'], N:['101','111','111','111','101'],
  E:['111','100','110','100','111'], H:['101','101','111','101','101'],
  U:['101','101','101','101','111'], B:['110','101','110','101','110'],
  A:['010','101','111','101','101'], Q:['111','101','101','111','001'],
}

export function stageWorld(stage: number): World {
  const solid: Prop[] = [], moving: Prop[] = []
  const add = (at: Point,size: Point,tint: RGB,glow=0,angle=0,shape: Prop['shape']='box',list=solid) => list.push({at,size,tint,glow,angle,shape})
  const box = add
  const finishes=new Map<RGB,Finish>([[stone,Finish.Stone],[glass,Finish.Glass],[gold,Finish.Metal]])
  const finishLast=(finish:Finish)=>{solid[solid.length-1].finish=finish}
  function world(clear:RGB):World{
    for(const parts of [solid,moving])for(const part of parts){
      part.finish ??= finishes.get(part.tint)
    }
    return {solid,moving,clear}
  }
  const round = (at:Point,size:Point,tint:RGB,glow=0,list=solid)=>add(at,size,tint,glow,0,'round',list)
  const soft = (at:Point,size:Point,tint:RGB,angle=0,glow=0)=>add(at,size,tint,glow,angle,'soft')
  const seat: RGB = [.63,.43,.25]
  const ivory: RGB = [.84,.73,.58]
  const brass: RGB = [.68,.44,.19]
  const exterior = stage === 1 || stage === 5 || stage === 7
  box([0,-.15,0],[32,.3,33],exterior?[.14,.17,.16]:[.22,.17,.12])
  const tree = (x:number,z:number) => {
    round([x,.28,z],[.68,.55,.68],cloth)
    round([x,.54,z],[.72,.075,.72],stone)
    round([x,1.35,z],[.12,2.15,.12],stone)
    for(let n=0;n<7;n++){
      const a=n*.9
      soft([x+Math.sin(a)*.49,2.37+(n%2)*.12,z+Math.cos(a)*.49],[.27,.13,1.28],leaf,a)
      soft([x+Math.sin(a)*.94,2.27,z+Math.cos(a)*.94],[.19,.19,.64],[.24,.36,.19],a)
    }
  }
  const table = (x:number,z:number,large=false) => {
    const width=large?1.65:1.13
    round([x,.78,z],[width,.115,width],large?ivory:dark)
    round([x,.76,z],[width+.032,.028,width+.032],brass)
    if(large){
      for(let pleat=0;pleat<36;pleat++){
        const a=pleat*Math.PI/18, radius=width*.49
        const tint:RGB=pleat%3===0?[.69,.59,.43]:ivory
        box([x+Math.cos(a)*radius,.435,z+Math.sin(a)*radius],[.055,.66,.152],tint,0,a)
      }
      round([x,.87,z],[.18,.15,.18],brass)
      for(let stem=0;stem<7;stem++){
        const a=stem*2.39
        const xx=x+Math.sin(a)*.102,zz=z+Math.cos(a)*.102
        round([xx,1.03,zz],[.012,.25,.012],leaf)
        soft([xx,1.17+(stem%3)*.033,zz],[.086,.077,.089],stem%2?ivory:[.72,.47,.41])
      }
    }
    round([x,.36,z],[.17,.72,.17],dark)
    round([x,.04,z],[.51,.058,.51],dark)
    round([x,.90,z],[.09,.15,.09],brass)
    soft([x,1.01,z],[.27,.15,.27],gold,0,.52)
    for(let i=0;i<(large?6:4);i++){
      const a=i*Math.PI/(large?3:2),r=width*.7
      const xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r
      box([xx,.39,zz],[.48,.075,.43],dark,0,a)
      soft([xx,.46,zz],[.51,.18,.46],large?ivory:seat,a)
      const bx=xx+Math.sin(a)*.2,bz=zz+Math.cos(a)*.2
      soft([bx,.66,bz],[.52,.47,.17],large?ivory:seat,a)
      for(const b of [-.15,.15])for(const c of [-.16,.16]){
        round([xx+b*Math.cos(a)+c*Math.sin(a),.19,zz-b*Math.sin(a)+c*Math.cos(a)],[.047,.38,.047],dark)
      }
      const px=x+Math.sin(a)*width*.31,pz=z+Math.cos(a)*width*.31
      round([px,.846,pz],[.225,.022,.225],ivory)
      round([px,.859,pz],[.175,.012,.175],stone)
      const gx=px+Math.cos(a)*.13,gz=pz-Math.sin(a)*.13
      round([gx,.891,gz],[.024,.075,.024],brass,.16)
      soft([gx,.951,gz],[.082,.093,.082],glass,0,.14)
    }
  }
  if(exterior){
    const entrance=-2.52, facade=-1.25
    const basalt:RGB=[.23,.25,.23], ochre:RGB=[.66,.47,.21]
    finishes.set(basalt,Finish.Stone)
    finishes.set(ochre,Finish.Metal)
    box([1.1,.016,3.05],[18,.03,8.2],[.39,.37,.31])
    for(let i=0;i<13;i++)box([(i-6)*1.13,.033,3.05],[.014,.016,8.2],[.25,.25,.22])
    box([-5.30,2.29,facade-.18],[3.56,4.58,.32],basalt)
    for(let row=0;row<9;row++)for(let i=0;i<8;i++){
      const x=-6.9+i*.43+(row%2)*.083
      solid.push({at:[x,.26+row*.49,facade+.009],size:[.41,.45,.08],tint:(row+i)%3===0?[.35,.34,.28]:basalt,glow:0,angle:0,shape:'box',finish:Finish.Stone,tilt:Math.sin(row*2+i*4)*.11})
    }
    // Sculpted stone face relief seen to the left of the entrance.
    for(const [x,y,r] of [[-5.18,3.16,1.03],[-4.71,1.94,.72],[-5.80,1.56,.58]]){
      soft([x,y,facade+.11],[r,1.24*r,.27],basalt)
      soft([x,y-.06*r,facade+.235],[.81*r,1.08*r,.23],[.40,.37,.30])
      for(const sign of [-1,1]){
        soft([x+sign*.205*r,y+.13*r,facade+.34],[.27*r,.07*r,.08],dark)
        soft([x+sign*.205*r,y+.22*r,facade+.34],[.31*r,.085*r,.09],stone)
      }
      soft([x,y-.025*r,facade+.37],[.145*r,.29*r,.15],stone)
      soft([x,y-.28*r,facade+.34],[.31*r,.065*r,.07],dark)
    }
    box([.97,3.40,facade-.23],[9.15,2.55,.33],[.27,.19,.084])
    for(let panel=0;panel<7;panel++){
      const x=-2.93+panel*1.30
      for(let n=0;n<13;n++)box([x-.60+n*.10,3.40,facade],[.026,2.38,.07],ochre,.065)
      for(let n=0;n<23;n++)box([x,2.25+n*.103,facade+.018],[1.24,.026,.055],ochre,.065)
      box([x-.64,3.4,facade+.058],[.038,2.45,.08],gold,.66)
      box([x,4.62,facade+.058],[1.29,.038,.08],gold,.54)
    }
    box([.98,2.07,facade],[9.25,.25,.36],basalt)
    for(let i=0;i<4;i++){
      const x=-.70+i*1.62
      box([x,1.06,facade-.13],[1.31,1.75,.07],[.36,.28,.159],.10)
      box([x+.76,1.05,facade],[.25,2.04,.26],basalt)
    }
    box([1.46,.17,facade+.30],[7.42,.34,.61],basalt)
    for(let n=0;n<20;n++){
      const x=-1.98+n*.37
      soft([x,.39+Math.sin(n)*.034,facade+.36],[.51,.43,.52],leaf,n)
    }
    for(const side of [-1,1]){
      const x=entrance+side*1.02
      box([x,.99,facade+.02],[.23,1.97,.34],basalt)
      box([x,.68,facade+1.08],[.42,.98,.42],dark)
      soft([x,1.31,facade+1.08],[.57,.59,.63],leaf)
      box([entrance+side*.49,1.01,facade-.07],[.92,1.94,.063],glass,.22,0,'box',moving)
      box([entrance+side*.115,1.01,facade+.005],[.04,.36,.055],gold,.48,0,'box',moving)
    }
    box([entrance,2.25,facade+.31],[2.67,.23,.79],basalt)
    box([entrance,2.51,facade+.55],[2.60,.57,.13],dark)
    box([entrance,2.51,facade+.621],[2.48,.52,.028],[.10,.067,.065])
    box([entrance,.054,facade+.47],[2.35,.105,1.58],stone)
    const banquet=6.66
    const trim:RGB=[.34,.27,.17], mortar:RGB=[.25,.245,.22], frame:RGB=[.12,.11,.09]
    const landing=facade+.50, doors=facade-.34
    // Set the right-hand entry back from the facade so the opening has visible depth.
    box([banquet,3.86,facade-.45],[2.79,1.45,.83],mortar)
    box([banquet,2.83,facade+.02],[2.79,.63,.58],basalt)
    box([banquet,2.48,facade+.52],[2.79,.12,1.50],trim)
    box([banquet,2.40,facade+.57],[2.39,.023,1.33],frame)
    for(const side of [-1,1]){
      box([banquet+side*1.29,1.28,facade-.16],[.23,2.56,1.17],basalt)
      for(let row=0;row<8;row++){
        const tint:RGB=row%3===1?[.37,.35,.31]:mortar
        box([banquet+side*1.29,.17+row*.306,facade+.426],[.226,.293,.025],tint)
      }
      box([banquet+side*.917,1.28,doors],[.045,2.42,.069],frame)
      box([banquet+side*.87,1.3,facade+.59],[.105,.39,.088],trim)
      box([banquet+side*.87,1.3,facade+.646],[.035,.29,.018],gold,.70)
      box([banquet+side*1.105,1.26,facade-.94],[.23,2.41,1.25],trim)
      for(let slat=0;slat<9;slat++)box([banquet+side*(.79+slat*.033),1.16,facade-1.49],[.015,2.09,.035],ochre,.11)
      const x=banquet+side*.45
      box([x,1.24,doors],[.883,2.06,.037],[.16,.24,.23],.05,0,'box',moving)
      for(const edge of [-.425,.425])box([x+edge,1.24,doors+.029],[.027,2.09,.038],frame,0,0,'box',moving)
      for(const y of [.23,2.25])box([x,y,doors+.029],[.883,.043,.038],frame,0,0,'box',moving)
      box([banquet+side*.09,1.22,doors+.082],[.022,.36,.05],brass,.17,0,'box',moving)
      box([x+side*.13,1.28,doors+.024],[.065,1.91,.004],[.29,.36,.33],.04,0,'box',moving)
    }
    box([banquet,2.29,doors],[1.86,.09,.082],frame)
    box([banquet,2.27,facade-.94],[2.17,.13,1.24],trim)
    for(const x of [banquet-.55,banquet+.55]) round([x,2.19,facade-.62],[.12,.019,.12],gold,.86)
    for(let step=0;step<3;step++){
      const height=.068*(3-step)
      box([banquet,height/2,landing+step*.175],[2.48,height,1.49+step*.25],mortar)
      box([banquet,height+.002,landing+.70+step*.30],[2.40,.008,.020],trim)
    }
    box([banquet,.07,facade-1.6],[2.1,.14,2.1],stone)
    box([banquet,1.17,facade-2.13],[2.2,2.2,.085],[.39,.28,.16],.19)
    box([banquet,2.81,facade+.326],[1.76,.255,.035],frame)
    for(const [letter,char] of [...'BANQUET'].entries()){
      for(const [row,pattern] of signGlyphs[char].entries())for(const [col,pixel] of [...pattern].entries()){
        if(pixel==='1')box([banquet+(letter*4+col-13)*.043,2.889-row*.04,facade+.349],[.041,.038,.013],gold,.68)
      }
    }
    for(const x of [-6.5,-5.6,-4.58])tree(x,facade+.93)
    return world([.059,.072,.088])
  }

  if(stage===4){
    const teak:RGB=[.31,.21,.11], wicker:RGB=[.24,.15,.087], amber:RGB=[.71,.47,.20]
    finishes.set(teak,Finish.Timber)
    finishes.set(wicker,Finish.Wicker)
    finishes.set(amber,Finish.Fabric)
    box([0,.025,-1.8],[11.6,.05,13.6],stone)
    box([0,.37,-8.15],[11.5,.72,.76],teak)
    box([0,.80,-8.36],[11.3,.05,.12],gold,.64)
    for(let i=0;i<30;i++){
      const x=(i-14.5)*.365
      soft([x,.9+Math.sin(i*2.73)*.14,-8.13],[.55,.82+Math.sin(i)*.18,.63],i%3?[.30,.40,.18]:leaf,i)
    }
    for(const x of [-4.65,4.65]){
      soft([x,.49,1.1],[.76,.98,.76],cloth)
      round([x,.92,1.1],[.44,.09,.44],stone)
      for(let j=0;j<8;j++){
        const a=j*.79
        soft([x+Math.sin(a)*.20,1.26+(j%3)*.15,1.1+Math.cos(a)*.23],[.24,.85,.32],leaf,a)
      }
    }
    for(const side of [-1,1]){
      box([side*5.7,.45,-2.4],[.42,.87,12.4],teak)
      for(let row=0;row<14;row++){
        const z=3.7-row*.91
        round([side*5.51,.36,z],[.5,.66,.53],cloth)
        soft([side*5.54,.94,z],[.63,.96,.72],leaf,row*.61)
        if(row%2===0)box([side*5.42,.11,z],[.19,.10,.19],gold,.80)
      }
    }
    for(const z of [3.9,.45,-3.0,-6.45]){
      for(const side of [-1,1]){
        box([side*5.14,1.70,z],[.16,3.40,.16],teak)
        for(let i=0;i<9;i++){
          const t=i/8
          soft([side*5.14+Math.sin(i*2)*.16,.82+t*2.39,z+.08*Math.cos(i)],[.34,.30,.35],leaf,i)
        }
      }
      box([0,3.36,z],[10.45,.13,.23],teak)
      for(const side of [-1,1]){
        box([side*5.14,.055,z],[.31,.11,.31],stone)
        box([side*5.14,3.16,z],[.28,.23,.29],teak)
        round([side*4.92,2.79,z],[.070,.14,.076],gold,.52)
        for(let n=0;n<5;n++){
          const fall=n*.13
          soft([side*(5.14-fall*.45),3.24-fall,z+Math.sin(n*2.4)*.11],[.19,.105,.26],leaf,n*.45)
        }
      }
    }
    for(let j=0;j<11;j++){
      const x=(j-5)*.96
      box([x,3.43,-1.27],[.085,.13,10.6],teak)
      for(let k=0;k<17;k++)box([x,3.30-.082*Math.sin(k*.53),3.87-k*.63],[.034,.037,.034],gold,.94)
    }
    for(const x of [-3.15,3.15])for(const z of [2.75,-.18,-3.1,-6.04]){
      box([x,.76,z],[1.40,.10,.85],teak)
      for(const side of [-1,1]){
        box([x+side*.52,.37,z],[.072,.73,.075],teak)
        const zz=z+side*.77
        soft([x,.42,zz],[.69,.16,.64],wicker)
        soft([x,.51,zz],[.59,.14,.52],seat)
        for(let i=0;i<11;i++){
          const a=i*Math.PI/10
          const dx=Math.cos(a)*.34,dz=Math.sin(a)*.28*side
          round([x+dx,.61,zz+dz],[.032,.48,.035],wicker)
        }
        soft([x,.80,zz+side*.18],[.47,.29,.14],amber)
        for(const dx of [-.24,.24])for(const dz of [-.22,.22])round([x+dx,.19,zz+dz],[.045,.36,.045],dark)
        round([x,.825,z+side*.23],[.22,.024,.22],ivory)
      }
      round([x,.87,z],[.054,.18,.054],brass,.12)
      soft([x,.99,z],[.25,.14,.25],gold,0,.8)
    }
    return world([.037,.066,.054])
  }
  for(const side of [-1,1]){
    for(const z of [-8,-5,-2,1,4]) {
      box([side*5.4,1.66,z],[.22,3.32,.22],dark)
      if(z % 2===0)tree(side*4.95,z+.45)
    }
    box([side*5.4,3.35,-2],[.21,.23,14],dark)
    box([side*5.5,.65,-2],[.11,1.30,14],glass,.05)
  }
  for(let j=0;j<10;j++){
    const z=4.3-j*1.47
    box([0,3.46,z],[11.05,.16,.15],dark)
    for(let i=0;i<13;i++) {
      const x=(i-6)*.83
      box([x,3.31-Math.cos(x*.19)*.10,z],[.035,.04,.035],gold,.95)
    }
  }
  if(stage===2){
    for(const x of [-4.5,-1.75,1.75,4.5])for(const z of [-6.5,-2.8,1.1]){
      box([x,1.66,z],[.145,3.32,.147],stone)
      for(const side of [-1,1])for(let i=0;i<10;i++){
        const t=(i+.5)/10
        const curve=side*(.07+t*t*.87)
        solid.push({at:[x+curve,1.32+t*1.96,z],size:[.067,.222,.086],tint:[.65,.54,.36],glow:.028,angle:0,shape:'box',tilt:-side*Math.atan(t*.9)})
      }
      soft([x+.70,2.88,z],[.29,.34,.29],ivory,0,.72)
    }
    for(const side of [-1,1])for(let i=0;i<52;i++){
      const z=3.95-i*.225
      box([side*4.20,.965,z],[.097,.59,.065],cloth)
      if(i%2===0)box([side*4.20,.869,z],[.094,.051,.445],cloth)
    }
  }
  if(stage===6)for(let i=0;i<24;i++){
    const x=(i%8-3.5)*.68,z=-7.7+Math.floor(i/8)*.66
    round([x,2.91,z],[.035,.92,.035],brass,.2)
    for(let n=0;n<4;n++)soft([x,2.50+n*.185,z],[.112,.112,.112],n%2?ivory:gold,0,.18)
  }
  box([0,1.68,-9.04],[11.12,3.36,.23],[.41,.34,.26])
  finishLast(Finish.Plaster)
  if(stage===2 || stage===3){
    for(const side of [-1,1]){
      box([side*5.65,2.04,-2.5],[.22,2.56,13.3],[.43,.36,.29])
      finishLast(Finish.Plaster)
      box([side*5.51,.025,-2.5],[.12,.05,13.3],stone)
      box([side*5.50,3.18,-2.5],[.036,.023,13.1],gold,.36)
    }
  }
  for(const x of [-4.4,-2.2,0,2.2,4.4]){
    box([x,1.6,-8.895],[1.86,2.72,.065],[.19,.16,.117])
    box([x,2.91,-8.84],[1.90,.052,.085],brass,.47)
    box([x,.67,-8.71],[1.92,.08,.46],stone)
    for(let i=0;i<4;i++){
      const xx=x+(i-1.5)*.43
      round([xx,.84,-8.72],[.16,.28,.16],cloth)
      soft([xx,1.04,-8.72],[.27,.31,.22],leaf)
    }
  }
  if(stage===3){
    const olive:RGB=[.26,.35,.123]
    finishes.set(olive,Finish.Lacquer)
    const back=-8.58
    box([0,.63,-5.93],[8.4,1.20,1.0],olive)
    box([0,1.24,-5.93],[8.53,.155,1.13],dark)
    for(let i=0;i<73;i++){
      const x=(i-36)*.113
      round([x,.64,-5.41],[.107,1.17,.092],i%3?olive:[.26,.31,.105])
    }
    box([0,1.151,-5.345],[8.43,.047,.037],gold,.89)
    box([0,.89,-5.33],[1.07,.50,.042],dark)
    round([0,.22,-5.18],[8.24,.044,.055],brass,.08)
    for(let n=0;n<7;n++){
      const x=-3.6+n*1.2
      round([x,.32,-5.18],[.037,.27,.045],brass)
      round([x,.72,-4.64],[.056,1.43,.056],brass)
      round([x,.045,-4.64],[.38,.072,.38],dark)
      soft([x,1.37,-4.64],[.47,.16,.44],cloth)
      round([x,.51,-4.64],[.26,.036,.26],brass)
    }
    for(const x of [-2.40,0,2.40]){
      round([x,3.16,-5.85],[.021,.66,.021],brass)
      soft([x,2.83,-5.85],[.37,.16,.37],ivory,0,.67)
    }
    for(const [ind,x] of [-2.51,0,2.51].entries()){
      const y=ind===1?2.64:2.40,r=ind===1?.84:.73
      box([x,1.87,back],[r*2,1.29,.11],[.25,.18,.10])
      for(let n=0;n<=24;n++){
        const a=n*Math.PI/24
        solid.push({at:[x+Math.cos(a)*r,y+Math.sin(a)*r,back+.10],size:[.10,.157,.07],tint:gold,glow:.77,shape:'box',angle:0,tilt:a})
      }
      for(const side of [-1,1])box([x+side*r,(1.21+y)/2,back+.1],[.045,y-1.21,.068],gold,.74)
      for(let j=0;j<3;j++){
        const y=1.30+j*.43
        box([x,y,back+.10],[r*1.83,.055,.33],brass,.25)
        for(let k=0;k<8;k++){
          const xx=x+(k-3.5)*r*.224,h=.17+((j*3+k)%5)*.021
          const tint:RGB=k%3===0?[.72,.50,.20]:k%2===0?[.44,.44,.21]:[.68,.56,.31]
          round([xx,y+h*.5,back+.19],[.088,h,.084],tint,.13)
          round([xx,y+h+.038,back+.19],[.043,.076,.044],tint,.14)
        }
      }
    }
    box([0,3.04,-6.7],[1.92,.037,.055],brass)
    for(let i=-2;i<=2;i++)soft([i*.43,3.034,-6.68],[.26,.31,.26],ivory,0,.68)
    for(const x of [-2.78,2.78])for(const z of [-3.0,.20])table(x,z)
  }else{
    for(const x of [-3.1,3.1])for(const z of [-6,-3,0,3]){
      if(stage!==2){table(x,z,true);continue}
      const terracotta:RGB=[.56,.274,.157]
      finishes.set(terracotta,Finish.Leather)
      for(const side of [-1,1]){
        box([x,.26,z+side*.61],[1.56,.49,.52],terracotta)
        soft([x,.49,z+side*.59],[1.53,.19,.51],terracotta)
        box([x,.073,z+side*.63],[1.43,.143,.42],dark)
      }
      for(const side of [-1,1]){
        const zz=z+side*.78
        box([x,.73,zz],[1.56,.69,.175],terracotta)
        soft([x,1.064,zz],[1.55,.12,.19],terracotta)
        box([x,.367,zz-side*.105],[1.44,.022,.025],dark)
        for(let i=0;i<14;i++)round([x+(i-6.5)*.102,.74,zz-side*.087],[.089,.67,.10],terracotta)
        for(const dx of [-.75,.75])box([x+dx,.52,z+side*.58],[.13,.35,.57],terracotta)
      }
      box([x,.77,z],[1.38,.085,.73],ivory)
      for(const dx of [-.50,.50])box([x+dx,.36,z],[.054,.70,.054],brass)
      for(const dx of [-.36,.36])for(const dz of [-.17,.17]){
        round([x+dx,.828,z+dz],[.20,.024,.20],ivory)
        round([x+dx+.11,.886,z+dz],[.074,.11,.074],glass,.16)
      }
      soft([x,.932,z],[.15,.17,.15],gold,0,.46)
      round([x-.15,.855,z-.08],[.074,.13,.074],glass,.10)
      round([x+.15,.855,z+.08],[.074,.13,.074],glass,.10)
      for(const side of [-1,1]){
        box([x+.18,.824,z+side*.14],[.23,.016,.12],cloth,0,side*.16)
        box([x-.22,.819,z+side*.19],[.019,.014,.20],brass,0,side*.13)
      }
    }
    if(stage===6){
      box([0,.12,-6.7],[4.7,.24,2.1],stone)
      box([0,.011,-.6],[1.72,.018,10.1],[.35,.17,.13])
      for(const side of [-1,1]){
        box([side*.83,.025,-.6],[.022,.013,10.1],brass,.09)
        for(let fold=0;fold<26;fold++){
          const x=side*(2.14+fold*.117)
          soft([x,1.78,-8.43],[.23,3.36,.27],fold%2?ivory:[.66,.53,.38])
        }
      }
      for(let i=0;i<27;i++){
        const a=i*Math.PI/26
        const x=Math.cos(a)*1.72
        soft([x,1.62+Math.sin(a)*1.71,-7.52],[.20,.17,.19],i%3?ivory:[.59,.37,.32])
      }
      for(let i=0;i<18;i++){
        const a=Math.PI*i/17
        box([Math.cos(a)*1.69,1.63+Math.sin(a)*1.69,-7.55],[.14,.14,.15],gold,.76)
      }
    }
  }

  return world(stage===3?[.078,.060,.037]:[.058,.072,.057])
}

function addVertex(out:number[],part:Prop,x:number,y:number,z:number,light:number){
  const c=Math.cos(part.angle),s=Math.sin(part.angle), [sx,sy,sz]=part.size
  const tilt=part.tilt??0, px=x*sx*Math.cos(tilt)-y*sy*Math.sin(tilt), py=x*sx*Math.sin(tilt)+y*sy*Math.cos(tilt)
  out.push(part.at[0]+c*px+s*z*sz,part.at[1]+py,part.at[2]-s*px+c*z*sz,
    ...part.tint.map(channel=>channel*light),(part.finish??Finish.Plain)*2+part.glow)
}
// Round exposed edges in geometry so they catch light as the camera moves.
function bevelBox(out:number[],part:Prop,radius:number){
  const half=part.size.map(value=>value*.5)
  const core=half.map(value=>value-radius)
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
    const u=(axis+1)%3,v=(axis+2)%3
    const divisions=(i:number)=>[-half[i],-core[i]-radius*.48,-core[i],core[i],core[i]+radius*.48,half[i]]
    const horizontal=divisions(u),vertical=divisions(v)
    function vertex(i:number,j:number){
      const xyz=[0,0,0]
      xyz[axis]=sign*half[axis];xyz[u]=horizontal[i];xyz[v]=vertical[j]
      const nearest=xyz.map((value,k)=>Math.max(-core[k],Math.min(core[k],value)))
      const delta=xyz.map((value,k)=>value-nearest[k])
      const ratio=radius/Math.hypot(...delta)
      const [x,y,z]=xyz.map((_,k)=>(nearest[k]+delta[k]*ratio)/part.size[k])
      addVertex(out,part,x,y,z,.94)
    }
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){
      vertex(i,j);vertex(i+1,j);vertex(i,j+1)
      vertex(i+1,j);vertex(i+1,j+1);vertex(i,j+1)
    }
  }
}

export function mesh(parts: Prop[]) {
  const data:number[]=[]
  for(const part of parts){
    if(part.shape==='soft'){
      const detailed=Math.max(...part.size)>.28
      const rings=detailed?9:5, segments=detailed?20:12
      const vertex=(row:number,col:number)=>{
        const a=Math.PI*row/rings,b=2*Math.PI*col/segments
        const x=Math.sin(a)*Math.cos(b),y=Math.cos(a),z=Math.sin(a)*Math.sin(b)
        addVertex(data,part,x*.5,y*.5,z*.5,.55+.45*Math.max(0,-x*.38+y*.76+z*.52))
      }
      for(let row=0;row<rings;row++)for(let col=0;col<segments;col++){
        vertex(row,col);vertex(row+1,col);vertex(row+1,col+1)
        vertex(row,col);vertex(row+1,col+1);vertex(row,col+1)
      }
    }else if(part.shape==='round'){
      const segments=Math.max(part.size[0],part.size[2])>.18?24:12
      for(let i=0;i<segments;i++){
        const a=2*Math.PI*i/segments,b=2*Math.PI*(i+1)/segments
        const x=.5*Math.cos(a),z=.5*Math.sin(a),xx=.5*Math.cos(b),zz=.5*Math.sin(b)
        for(const [px,py,pz] of [[x,-.5,z],[xx,-.5,zz],[xx,.5,zz],[x,-.5,z],[xx,.5,zz],[x,.5,z]])addVertex(data,part,px,py,pz,.77+.14*(pz-px))
        for(const [px,pz] of [[0,0],[x,z],[xx,zz]])addVertex(data,part,px,.5,pz,1)
      }
    }else{
      const finish=part.finish
      const edge=Math.min(...part.size)
      if(edge>.075&&part.glow<.12&&(finish===Finish.Timber||finish===Finish.Leather||finish===Finish.Lacquer)){
        bevelBox(data,part,Math.min(edge*.19,finish===Finish.Leather?.049:.021))
        continue
      }
      const faces=[[0,1,2,3,.82],[5,4,7,6,.62],[1,5,6,2,.69],[4,0,3,7,.76],[3,2,6,7,1],[4,5,1,0,.55]]
      const corners=[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5]]
      for(const [a,b,c,d,l] of faces)for(const i of [a,b,c,a,c,d]){
        const [x,y,z]=corners[i]
        addVertex(data,part,x,y,z,l)
      }
    }
  }
  return new Float32Array(data)
}

export function floorOcclusion(parts: Prop[], resolution: number) {
  const map = new Uint8Array(resolution * resolution)
  const scale = resolution / 16
  for (const {at, size, angle, glow} of parts) {
    const [x,y,z] = at
    const [width,height,depth] = size
    const clearance = Math.max(0, y - height / 2)
    if (clearance > .85 || width > 14 || depth > 15 || y <= .04 || glow > .4) continue
    const blur = .10 + clearance * .36
    const radius = Math.hypot(width, depth) / 2 + blur
    const opacity = 1 - clearance * .79
    const centerX = (x + 8) * scale, centerZ = (z + 10) * scale
    const cos = Math.cos(angle), sin = Math.sin(angle)
    for (let j = Math.max(0, Math.floor(centerZ - radius * scale)); j < Math.min(resolution, Math.ceil(centerZ + radius * scale)); j++) {
      for (let i = Math.max(0, Math.floor(centerX - radius * scale)); i < Math.min(resolution, Math.ceil(centerX + radius * scale)); i++) {
        const dx = (i + .5 - centerX) / scale, dz = (j + .5 - centerZ) / scale
        const edgeX = Math.max(0, Math.abs(cos * dx - sin * dz) - width / 2)
        const edgeZ = Math.max(0, Math.abs(sin * dx + cos * dz) - depth / 2)
        const fade = Math.max(0, 1 - Math.hypot(edgeX, edgeZ) / blur)
        const index = j * resolution + i
        map[index] = Math.max(map[index], Math.round(170 * opacity * fade * fade))
      }
    }
  }
  return map
}
