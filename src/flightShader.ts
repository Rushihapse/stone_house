export const fragment = `precision highp float;
uniform vec2 resolution;
uniform float time, travel, reduced, earthReady;
uniform sampler2D earthMap, signMap, cityMap;
uniform vec3 atlasCenter;
uniform vec2 atlasOffset;
uniform vec4 cityBounds;
uniform float cityReady;
#define PI 3.14159265
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return .56*noise(p)+.27*noise(p*2.07)+.11*noise(p*4.31)+.06*noise(p*9.1);}
vec3 orbit(vec2 uv,float t){
  float descent=smoothstep(.23,1.,t);
  float radius=mix(.42,1.10,descent);
  vec2 p=(uv-vec2(mix(.36,.24,descent),mix(.015,-.13,descent)))/radius;
  float r=length(p);
  vec2 stars=uv*430.;
  float star=hash(floor(stars));
  float point=1.-smoothstep(.025,.26,length(fract(stars)-.5));
  vec3 color=vec3(.004,.008,.018)+vec3(.017,.023,.06)*fbm(uv*4.);
  color+=step(.992,star)*point*vec3(.65,.78,1.)*(.7+.3*sin(time*.62+star*319.));
  if(r>1.){
    color+=exp(-(r-1.)*112.)*vec3(.035,.26,.65)*.83;
    color+=exp(-(r-1.)*27.)*vec3(.017,.075,.20)*.45;
    return color;
  }
  vec3 normal=vec3(p,sqrt(max(0.,1.-r*r)));
  float tilt=.22;
  mat2 rotation=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
  vec2 tilted=rotation*p;
  float latitude=asin(clamp(tilted.y,-1.,1.));
  float longitude=atan(tilted.x,normal.z)+mix(.73,1.289,descent)+.14*sin(time*.18)*(1.-descent);
  vec2 geo=vec2(fract(.5+longitude/(2.*PI)),.5-latitude/PI);
  vec3 terrain=texture2D(earthMap,geo).rgb;
  if(earthReady<.5){
    float coast=smoothstep(.48,.54,fbm(vec2(longitude,latitude)*8.));
    terrain=mix(vec3(.025,.09,.23),vec3(.31,.33,.15),coast);
  }
  vec3 sun=normalize(vec3(-.57,.42,.78));
  float day=max(0.,dot(normal,sun));
  float horizon=pow(1.-normal.z,4.);
  float sea=smoothstep(.02,.16,terrain.b-min(terrain.r,terrain.g));
  float spec=pow(max(0.,dot(normal,normalize(sun+vec3(0,0,1)))),37.)*sea;
  vec2 wind=vec2(longitude*11.+time*.018,latitude*20.);
  float warp=fbm(wind*.42);
  float cloud=smoothstep(.57,.78,fbm(wind+vec2(warp*3.4,warp*1.2)));
  float shadow=cloud*.11;
  color=terrain*(.10+.86*pow(day,.69))*(1.-shadow);
  color=mix(color,vec3(.69,.81,.96)*(.24+.76*day),cloud*.76);
  color+=vec3(.15,.24,.38)*spec*.43;
  color+=horizon*vec3(.09,.35,.72)*(.26+.74*day);
  vec2 delta=vec2((longitude-1.289)*cos(.326),latitude-.326);
  float beacon=length(delta);
  float ring=.016+.009*(.5+.5*sin(time*2.1));
  color+=vec3(1.,.59,.18)*(exp(-beacon*270.)*1.5+exp(-abs(beacon-ring)*265.)*.55);
  return color;
}
vec3 atlas(vec2 uv){
  vec2 geo=atlasCenter.xy+(uv-atlasOffset)*atlasCenter.z;
  vec2 worldUV=vec2(fract((geo.x+180.)/360.),clamp((90.-geo.y)/180.,0.,1.));
  vec3 terrain=texture2D(earthMap,worldUV).rgb;
  vec2 cityUV=(geo-cityBounds.xy)/(cityBounds.zw-cityBounds.xy);
  float cityMask=smoothstep(0.,.14,cityUV.x)*smoothstep(0.,.14,cityUV.y)
      *(1.-smoothstep(.86,1.,cityUV.x))*(1.-smoothstep(.86,1.,cityUV.y));
  vec3 city=texture2D(cityMap,vec2(cityUV.x,1.-cityUV.y)).rgb;
  city=mix(city,vec3(dot(city,vec3(.28,.57,.15))),.29)*vec3(.94,1.04,1.02);
  float cityMix=cityReady*cityMask*(1.-smoothstep(.55,2.2,atlasCenter.z));
  terrain=mix(terrain,city,cityMix);
  float gridScale=atlasCenter.z>5.?0.2:5.;
  vec2 grid=abs(fract(geo*gridScale+.5)-.5);
  float line=1.-smoothstep(0.,atlasCenter.z*gridScale/resolution.y*1.6,min(grid.x,grid.y));
  vec3 color=mix(terrain*vec3(.65,.78,.84),vec3(.11,.22,.29),.17);
  color+=vec3(.045,.085,.10)*line*(1.-cityMix*.59);
  return color;
}

float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sphere(vec3 p,float r){return length(p)-r;}
float pipe(vec3 p,float r,float h){return max(length(p.xz)-r,abs(p.y)-h);}
vec2 answer;
bool passGlass=false;
void add(float d,float i){if(d<answer.x && !(passGlass && i==12.))answer=vec2(d,i);}
vec2 world(vec3 p,int stage,float t){
  answer=vec2(100.,0.);
  add(p.y,1.);
  if(stage==1 || stage==5){
    float base=max(abs(p.x)-9.,abs(p.z+5.9)-5.5);
    add(max(base,abs(p.y-.16)-.16),10.);
    vec3 portal=p-vec3(0,1.95,-3.65);
    float arch=length(vec2(portal.x,max(0.,portal.y)*.94))-1.53;
    float outer=box(p-vec3(0,2.50,-3.85),vec3(2.58,2.50,.47));
    add(max(outer,-arch),2.);
    add(max(abs(arch-.15)-.15,abs(portal.z-.22)-.13),10.);
    add(max(abs(arch+.026)-.022,abs(portal.z-.23)-.025),4.);
    add(box(p-vec3(0,4.29,-3.37),vec3(1.82,.30,.035)),11.);
    vec3 wing=p;wing.x=abs(wing.x);
    add(box(wing-vec3(5.78,1.84,-7.78),vec3(3.29,1.84,.20)),2.);
    add(box(wing-vec3(9.0,1.85,-5.61),vec3(.19,1.85,2.28)),2.);
    add(box(wing-vec3(5.62,3.63,-5.95),vec3(3.55,.23,3.50)),3.);
    vec3 canopy=p-vec3(0,5.13,-5.56);
    float pitch=(canopy.y+.28*abs(canopy.x))*.96;
    add(box(vec3(canopy.x,pitch,canopy.z),vec3(3.9,.14,4.09)),3.);
    add(box(vec3(canopy.x,pitch+.19,canopy.z),vec3(4.02,.035,4.14)),10.);
    add(box(wing-vec3(5.72,3.37,-2.43),vec3(3.30,.03,.037)),4.);
    float bay=floor((wing.x-2.66)/1.68);
    vec3 glass=wing; glass.x=mod(wing.x-2.66,1.68)-.84; glass.z+=3.41;
    if(wing.x>2.66 && wing.x<9.38){
      add(box(glass-vec3(0,1.81,0),vec3(.80,1.51,.025)),12.);
      add(box(glass-vec3(.82,1.84,.02),vec3(.048,1.55,.07)),3.);
      add(box(glass-vec3(0,2.15,.025),vec3(.84,.033,.061)),3.);
      add(sphere((glass-vec3(.35*sin(bay),2.71,-.61))*vec3(1.,1.47,1.),.26),4.);
      add(pipe(glass-vec3(0,.88,-1.10),.47,.056),3.);
      add(pipe(glass-vec3(0,.48,-1.10),.09,.42),3.);
      add(box(glass-vec3(.48,.57,-1.08),vec3(.19,.055,.21)),8.);
      add(box(glass-vec3(.66,.82,-1.08),vec3(.043,.28,.21)),8.);
      add(box(glass-vec3(-.48,.57,-1.08),vec3(.19,.055,.21)),8.);
      add(box(glass-vec3(-.66,.82,-1.08),vec3(.043,.28,.21)),8.);
      add(pipe(glass-vec3(.08,1.01,-1.12),.054,.085),4.);
      add(box(glass-vec3(-.69,1.96,-.50),vec3(.083,1.42,.035)),10.);
    }
    add(box(p-vec3(0,2.1,-8.50),vec3(3.1,2.1,.20)),2.);
    add(box(p-vec3(0,3.69,-7.32),vec3(3.1,.19,3.36)),3.);
    float door=smoothstep(.55,.86,t)*step(float(stage),1.5);
    vec3 panel=portal;panel.x=abs(panel.x)-(.72+door*1.07);
    add(max(box(panel-vec3(0,-.21,-.13),vec3(.70,1.65,.026)),arch),12.);
    add(box(panel-vec3(.67,-.22,-.09),vec3(.024,1.64,.038)),3.);
    add(box(panel-vec3(.57,-.41,-.042),vec3(.019,.29,.028)),4.);
    for(int k=0;k<3;k++){
      float h=float(k);
      add(box(p-vec3(0,.055+h*.045,-.86-h*.23),vec3(2.76,.055+h*.045,.60)),10.);
      add(box(p-vec3(0,.098+h*.09,-.251-h*.23),vec3(2.64,.012,.022)),4.);
    }
    vec3 lantern=wing-vec3(2.29,1.95,-3.11);
    add(box(lantern,vec3(.096,.20,.074)),4.);
    add(box(lantern-vec3(0,.21,0),vec3(.127,.027,.11)),3.);
    add(box(lantern+vec3(0,.21,0),vec3(.127,.027,.11)),3.);
    vec3 plants=p;plants.x=abs(plants.x)-3.30;plants.z=mod(plants.z+1.75,3.50)-1.75;
    if(p.z>-2.8 && p.z<6.5){
      add(pipe(plants-vec3(0,.27,0),.34,.25),10.);
      vec3 leaf=plants-vec3(.09*sin(time*.69+floor(p.z/3.5)),.88,0);
      add(sphere(leaf*vec3(1.,.66,1.2),.43),5.);
      add(sphere((leaf-vec3(.27,.25,.0))*vec3(.84,.94,1.34),.30),5.);
      add(sphere((leaf-vec3(-.23,.21,.2))*vec3(.9,.91,1.25),.30),5.);
    }
    vec3 palm=wing-vec3(7.62,0,-1.78);
    palm.x-=.12*palm.y;
    add(pipe(palm-vec3(0,2.2,0),.11,2.20),3.);
    for(int k=0;k<7;k++){
      float a=float(k)*.898+sin(time*.43)*.045;
      vec3 frond=palm-vec3(0,4.42+sin(a+time*.62)*.11,0);
      frond.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*frond.xz;
      frond.y+=.22*(frond.x-.3)*(frond.x-.3);
      add(sphere((frond-vec3(.79,0,0))*vec3(.67,6.5,4.1),.64),5.);
    }
    vec3 edge=p;edge.x=abs(edge.x)-2.17;edge.z=mod(edge.z+1.3,2.6)-1.3;
    if(p.z>.5 && p.z<11.){
      add(box(edge-vec3(0,.20,0),vec3(.11,.20,.11)),3.);
      add(box(edge-vec3(0,.33,.02),vec3(.085,.046,.09)),4.);
    }
    vec3 pool=p-vec3(-5.92,.13,1.67);
    add(max(abs(pool.y)-.13,abs(length(pool.xz)-1.33)-.11),10.);
    add(pipe(pool-vec3(0,.08,0),1.21,.016),13.);
  }else{
    add(box(p-vec3(0,4.5,-2.),vec3(7.,.17,13.)),3.);
    add(box(p-vec3(0,2.2,-11.),vec3(7.,2.2,.19)),14.);
        add(box(p-vec3(6.8,.65,-3.),vec3(.2,.65,10.)),14.);
    vec3 rail=p-vec3(6.76,1.31,-3.);
    add(box(rail,vec3(.11,.05,10.)),3.);
    vec3 foliage=rail;foliage.z=mod(foliage.z+.6,1.2)-.6;
    add(sphere((foliage-vec3(.05,.23,0))*vec3(1.3,.79,1.1),.30),5.);
    vec3 bulbs=p;bulbs.x=mod(p.x+.19,.38)-.19;bulbs.z=mod(p.z+1.8,3.6)-1.8;
    if(abs(p.x)<6.4)add(sphere(bulbs-vec3(0,3.84+.12*cos(p.x*.35),0),.022),4.);
    vec3 col=p; col.x=abs(col.x)-5.;col.z=mod(col.z+2.,4.)-2.;
    add(pipe(col-vec3(0,2.2,0),.21,2.2),2.);
    vec3 rib=p;rib.x=mod(rib.x+.22,.44)-.22;
    add(box(rib-vec3(0,4.25,-2.),vec3(.06,.12,10.)),3.);
    vec3 lamp=p;lamp.z=mod(lamp.z+2.,4.)-2.;
    lamp.x=abs(lamp.x)-2.7;
    add(pipe(lamp-vec3(0,3.53,0),.027,.66),3.);
    add(sphere((lamp-vec3(0,2.94,0))*vec3(1.,1.55,1.),.36),4.);
    if(stage==3){
      add(box(p-vec3(0,.83,-6.1),vec3(2.65,.78,.92)),15.);
      add(box(p-vec3(0,1.66,-6.1),vec3(2.65,.075,.92)),3.);
      vec3 bars=p-vec3(0,2.6,-10.72);
      float bar=sin(floor((bars.x+.15)/.30)*1.8+floor(time*3.)*.94);
      bars.x=mod(bars.x+.15,.30)-.15;
      if(abs(p.x)<4.5)add(box(bars,vec3(.077,.25+.54*(bar*.5+.5),.052)),7.);
      for(int i=0;i<2;i++){
        float side=float(i)*2.-1.;
        add(pipe(p-vec3(side*1.23,1.77,-6.),.36,.043),6.);
        add(box(p-vec3(side*3.,1.59,-8.4),vec3(.43,.91,.38)),8.);
      }
    }else{
      vec3 table=p;table.x=abs(table.x)-(stage==4?2.65:3.4);table.z=mod(table.z+1.9,3.8)-1.9;
      add(pipe(table-vec3(0,.84,0),stage==4?1.05:.84,.08),3.);
      add(pipe(table-vec3(0,.40,0),.11,.40),2.);
      add(pipe(table-vec3(0,.94,0),.24,.025),4.);
      vec3 seats=table;seats.z=abs(seats.z)-1.24;
      add(box(seats-vec3(0,.45,0),vec3(.38,.10,.30)),8.);
      add(box(seats-vec3(0,.71,sign(table.z)*.26),vec3(.37,.36,.06)),8.);
      if(stage==4){
        add(box(p-vec3(0,.15,-6.5),vec3(4.4,.16,2.1)),3.);
        vec3 arch=p-vec3(0,2.05,-7.2);
        float archDistance=max(abs(length(arch.xy)-1.5)-.12,abs(arch.z)-.125);
        if(arch.y>0.) add(archDistance,4.);
        add(box(vec3(abs(arch.x)-1.5,arch.y+1.,arch.z),vec3(.115,1.,.125)),4.);
      }
    }
  }
  return answer;
}
vec3 stoneBlock(vec2 face) {
  vec2 cell=floor(face);
  float closest=8.,second=8.;
  vec2 rock=cell;
  for(int j=-1;j<=1;j++){
    for(int i=-1;i<=1;i++){
      vec2 id=cell+vec2(float(i),float(j));
      vec2 center=id+vec2(hash(id),hash(id+17.6))*.67+.16;
      vec2 d=face-center;
      float distance2=dot(d,d);
      if(distance2<closest){second=closest;closest=distance2;rock=id;}
      else second=min(second,distance2);
    }
  }
  float mortar=smoothstep(.020,.087,second-closest);
  float grain=fbm(face*8.)*.72+noise(face*37.)*.28;
  vec3 sandstone=mix(vec3(.33,.256,.176),vec3(.54,.453,.316),hash(rock+8.));
  return mix(vec3(.29,.244,.181),sandstone*(.67+.68*grain),mortar);
}
vec3 material(float m,vec3 p,vec3 n){
  if(m==1.){
    vec2 tile=p.xz*vec2(1.62,1.13);tile.x+=mod(floor(tile.y),2.)*.5;
    vec2 seam=step(vec2(.020),fract(tile));
    float dirt=fbm(p.xz*2.5);
    return vec3(.21,.165,.128)*(.69+.39*hash(floor(tile))+dirt*.22)*mix(.41,1.,seam.x*seam.y);
  }
  if(m==2.){
    vec2 face=abs(n.z)>.49?p.xy:p.zy;
        float uneven=fbm(face*1.5);
    vec2 erosion=vec2(noise(face*10.),noise(face.yx*12.))*.24;
    return stoneBlock(face*vec2(3.35,5.)+erosion)*(.89+.22*uneven);
  }
    if(m==3.){
    vec2 plank=abs(n.y)>.55?p.xz:p.zy;
    float grain=noise(vec2(plank.x*36.,plank.y*2.9+sin(plank.x*8.)*.22));
    float pores=noise(plank*115.);
    return vec3(.195,.115,.064)*(.55+.62*grain+.22*pores);
  }
  if(m==4.)return vec3(1.,.61,.22);
  if(m==5.)return vec3(.076,.14,.062)*(.64+.52*noise(p.xz*21.+p.y));
  if(m==6.)return vec3(.32,.41,.43);
  if(m==7.)return vec3(.67,.14,.39);
  if(m==8.)return vec3(.14,.085,.073);
  if(m==10.)return vec3(.47,.36,.26)*(.69+fbm(p.xz*9.+p.xy*5.)*.42);
  if(m==11.)return stoneBlock(p.xy*vec2(2.75,4.0));
  if(m==12.)return vec3(.071,.096,.102);
  if(m==13.)return vec3(.039,.067,.065);
  if(m==14.){
    float pores=fbm(p.xy*12.+p.zy*8.);
    return mix(vec3(.24,.204,.154),vec3(.43,.36,.26),pores);
  }
  if(m==15.){
    float slat=smoothstep(.10,.27,fract(p.x*20.));
    float fiber=.74+.26*noise(vec2(p.x*70.,p.y*7.));
    return mix(vec3(.043,.027,.018),vec3(.24,.135,.069)*fiber,slat);
  }
  return vec3(.51,.29,.19);
}
vec3 cat(vec3 a,vec3 b,vec3 c,vec3 d,float t){
 return .5*((2.*b)+(-a+c)*t+(2.*a-5.*b+4.*c-d)*t*t+(-a+3.*b-3.*c+d)*t*t*t);
}
float floatingLight(vec2 frame,float speed){
  vec2 field=(frame+vec2(time*.007,-time*speed))*34.;
  vec2 cell=floor(field);
  vec2 origin=vec2(hash(cell),hash(cell+37.))*.72+.14;
  float core=1.-smoothstep(.026,.079,length(fract(field)-origin));
  return core*step(.83,hash(cell+91.))*(.45+.55*max(0.,sin(time*1.4+hash(cell)*23.)));
}
vec3 venue(vec2 uv,int stage,float t){
  vec3 eye;vec3 target;
  if(stage==1){eye=cat(vec3(-9.,8.2,28.),vec3(5.2,4.4,16.8),vec3(0.,1.79,-5.10),vec3(0.,1.65,-8.2),t);target=vec3(mix(.5,0.,t),mix(2.95,1.92,t),-6.5);}
  else if(stage==2){eye=cat(vec3(-1.,2,10),vec3(-.45,1.67,4.1),vec3(.56,1.53,-2.1),vec3(.9,1.55,-3.9),t);target=vec3(1.05,1.37,-3.);}
  else if(stage==3){eye=cat(vec3(-4,2.3,10),vec3(-3.1,1.58,3.4),vec3(1.9,2.15,-2.6),vec3(3.3,2.,-4),t);target=vec3(.28,1.8,-6.1);}
  else if(stage==4){eye=cat(vec3(-4,4,9),vec3(-2.15,2.35,5.6),vec3(1.1,2.2,-2.7),vec3(1.5,2.1,-4),t);target=vec3(.3,1.72,-6.3);}
  else{eye=cat(vec3(-5,3,7),vec3(-2,2.5,9.7),vec3(5.8,6.1,15.5),vec3(8,7.5,20),t);target=vec3(0.,1.65,-4.);}
  vec3 front=normalize(target-eye),right=normalize(cross(front,vec3(0,1,0))),up=cross(right,front);
  float bank=reduced>.5?0.:.013*sin(t*PI)*sin(t*4.+time*.45);
  vec2 frame=mat2(cos(bank),sin(bank),-sin(bank),cos(bank))*uv;
  vec3 dir=normalize(front+right*(frame.x-.24)*1.29+up*(frame.y+.025)*1.23);
  vec3 dusk=mix(vec3(.17,.099,.113),vec3(.063,.118,.239),smoothstep(-.03,.57,dir.y));
  dusk+=vec3(.16,.067,.036)*exp(-abs(dir.y)*4.);
  dusk+=vec3(.17,.10,.12)*smoothstep(.48,.77,fbm(vec2(uv.x*3.6+time*.012,uv.y*12.)))*.42;
  vec2 hit=vec2(0.);float ray=.045;
  for(int i=0;i<92;i++){hit=world(eye+dir*ray,stage,t);if(hit.x<.003||ray>61.)break;ray+=hit.x*.85;}
  if(ray>61. || hit.x>=.003)return dusk;
  vec3 p=eye+dir*ray;vec2 e=vec2(.006,0.);
  vec3 n=normalize(vec3(world(p+e.xyy,stage,t).x-world(p-e.xyy,stage,t).x,world(p+e.yxy,stage,t).x-world(p-e.yxy,stage,t).x,world(p+e.yyx,stage,t).x-world(p-e.yyx,stage,t).x));
  float lighting=.24+.58*max(dot(n,normalize(vec3(-.35,.74,.52))),0.);
  vec3 gold=vec3(1.,.57,.25);
  float lamp=1./(.52+.48*length(vec3(mod(p.x+2.7,5.4)-2.7,p.y-2.9,mod(p.z+2.,4.)-2.)));
  float glossy=pow(max(dot(reflect(dir,n),normalize(vec3(-.2,.87,.3))),0.),18.);
  vec3 color=material(hit.y,p,n)*(lighting+gold*lamp*.53)+glossy*.075;
  if(hit.y==4.) color+=gold*.62;
  if(hit.y==6.)color+=dusk*.37+gold*glossy*.25;
  if(stage==1 || stage==5){
    float uplight=exp(-length(vec2((abs(p.x)-2.26)*1.17,(p.z+3.32)*1.48))*.99)*exp(-p.y*.35);
    float shimmer=.87+.13*sin(time*.92+floor(abs(p.x)*1.1));
    color+=gold*uplight*shimmer*.53;
    if(hit.y==1.||hit.y==10.){
      float bounce=exp(-abs(p.z+1.9)*.23)*exp(-abs(abs(p.x)-2.15)*.82);
      color+=gold*bounce*(.078+glossy*.17);
    }
    if(hit.y==11.){
      vec2 letters=vec2(.5+p.x/3.64,.5-(p.y-4.29)/.60);
      float lettering=texture2D(signMap,letters).r;
      color=mix(color,vec3(1.,.72,.35),lettering*.94);
    }
    if(hit.y==12.){
      float fresnel=pow(1.-abs(dot(dir,n)),2.8);
      vec2 frame=vec2(fract(abs(p.x)*2.55)-.5,p.y-2.43);
      float pendant=exp(-length(frame*vec2(2.7,1.8))*5.6);
      float room=fbm(vec2(p.x*2.2,p.y*2.5));
      passGlass=true;
      float insideRay=.11;
      vec2 behind=vec2(0.);
      for(int i=0;i<34;i++){
        behind=world(p+dir*insideRay,stage,t);
        if(behind.x<.003 || insideRay>7.)break;
        insideRay+=behind.x*.84;
      }
      passGlass=false;
      vec3 inside=p+dir*insideRay;
      vec3 interior=material(behind.y,inside,vec3(0,0,1))*(gold*.79+.15);
      if(behind.y==4.)interior+=gold*.82;
      if(insideRay>7. || behind.x>=.003)interior=vec3(.12,.068,.037);
      color=mix(interior+gold*(.04+pendant*.22),dusk+.10*gold,fresnel*.72);
      color*=.86+.14*room;
    }
    if(hit.y==13.){
      float radius=length(p.xz-vec2(-5.92,1.67));
      float ripple=sin(radius*28.-time*2.5+sin(p.x*8.)*.38);
      color+=dusk*.32+gold*(.14+max(ripple,0.)*.14)*exp(-radius*.72);
    }
  }
  if(stage==3){
    float beat=.6+.4*cos(time*11.73);
    color+=vec3(.26,.09,.19)*lamp*.25*beat;
    if(hit.y==7.)color+=vec3(.44,.19,.18)*beat;
    float beam=exp(-abs(p.x+sin(time*.5)*p.z)*1.5)*.09;
    color+=beam*vec3(.8,.3,.54);
  }
  if(reduced<.5 && stage<=4){
    float dust=floatingLight(frame,.019);
    float focus=exp(-length(frame-vec2(.22,.14))*3.);
    color+=dust*focus*(stage==3?vec3(.36,.15,.48):vec3(.53,.31,.11))*.18;
    if(stage==3){
      float sweep=sin(time*.42)*.54;
      float shaft=exp(-abs(frame.x-sweep-(frame.y+.25)*.64)*15.);
      color+=vec3(.21,.047,.18)*shaft*smoothstep(-.35,.27,frame.y)*.24;
    }
  }
  return mix(color,dusk,1.-exp(-ray*(stage==1||stage==5?.013:.012)));
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*resolution)/resolution.y;
  vec2 screen=uv;
  float mobile=(1.-smoothstep(.75,1.45,resolution.x/resolution.y));
  uv.x+=.18*mobile;
  float f=clamp(travel,0.,5.);
  int stage=int(floor(f+.5));
  float local=clamp(f-float(stage)+.5,0.,1.);
  vec3 color;
  if(f<.224){
    vec3 globe=orbit(uv,smoothstep(.012,.25,f));
    color=mix(globe,atlas(screen),smoothstep(.095,.224,f)*earthReady);
  }else if(f<=.535) color=atlas(screen);
  else {
    color=venue(uv,stage,local);
    if(f<.615)color=mix(atlas(screen),color,smoothstep(.535,.615,f));
  }
  if(reduced<.5){
    float veil=f<1.?exp(-pow((f-.586)*25.,2.))*.82:exp(-pow((fract(f)-.5)*14.,2.));
    float vapor=fbm(uv*5.+vec2(time*.035,f*5.));
    if(f<.76){
      float cloudCover=smoothstep(.20,.62,vapor+fbm(uv*9.+vec2(-f,time*.025))*.22);
      color=mix(color,mix(vec3(.14,.23,.35),vec3(.65,.73,.85),vapor),veil*cloudCover);
      veil*=.48;
    }
    color=mix(color,mix(vec3(.31,.25,.21),vec3(.76,.63,.50),vapor),veil*(.7+.3*vapor));
  }
  color=pow(max(color,0.),vec3(.79));
  color*=1.-.35*smoothstep(.12,1.22,length(uv-vec2(.2,0.)));
  color+=(hash(gl_FragCoord.xy)-.5)*.009;
  gl_FragColor=vec4(color,1.);
}`
