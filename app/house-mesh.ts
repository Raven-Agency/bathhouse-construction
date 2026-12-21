import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import type {Kit} from "./config-state";

type MaterialName=keyof ReturnType<typeof surfaces>["mat"];
type Axis="x"|"y"|"z";
export function surfaces(render:()=>void){
 const tex=(name:string)=>{const t=new T.TextureLoader().load("/materials/"+name+".webp",render);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
 const wood=tex("larch"),metal=tex("zinc"),stone=tex("mineral");
 const surface=(color:string,map:T.Texture|null=null,roughness=.78,metalness=0)=>new T.MeshStandardMaterial({color,map,roughness,metalness,side:T.DoubleSide});
 const mat={cedar:surface("#b48b60",wood),cedar2:surface("#c6a073",wood),larch:surface("#fff0cf",wood),light:surface("#ffefd2",wood),darkwood:surface("#674b38",wood),end:surface("#be975f",wood),base:surface("#888174",stone),
  seam:surface("#3c4243",metal,.47,.36),flashing:surface("#778183",metal,.44,.47),iron:surface("#353938",metal,.59,.22),stainless:surface("#c5c6bb",metal,.34,.49),
  water:surface("#517b86",null,.5,.18),power:surface("#846c40"),charcoal:surface("#494943",stone),pebble:surface("#797b74",stone),tile:surface("#e0d5c2",stone),glass:surface("#8fa9a7",null,.19,.24),rubber:surface("#292e2c"),ember:surface("#b06536")};
 mat.glass.transparent=true;mat.glass.opacity=.44;mat.glass.depthWrite=false;
 return {mat,dispose:()=>{Object.values(mat).forEach(m=>m.dispose());[wood,metal,stone].forEach(t=>t.dispose())}};
}
export function buildKit(kit:Kit,cut:boolean,mat:ReturnType<typeof surfaces>["mat"]){
 const batches=new Map<MaterialName,T.BufferGeometry[]>(),root=new T.Group();
 const put=(g:T.BufferGeometry,x:number,y:number,z:number,m:MaterialName,rx=0,ry=0,rz=0)=>{
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  if(!batches.has(m))batches.set(m,[]);batches.get(m)!.push(g);
 };
 // Metric UVs use the member's grain direction, not the default stretched unit-square box UV.
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:MaterialName,axis:Axis=w>=h&&w>=d?"x":h>=d?"y":"z",rx=0)=>{
  const g=new T.BoxGeometry(w,h,d);const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  const seed=Math.abs(Math.sin(x*31.7+y*41.9+z*79.2));
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),nx=Math.abs(n.getX(i))>.5,ny=Math.abs(n.getY(i))>.5;
   let a:number,b:number;
   if(axis==="x"){a=nx?Z:X;b=ny?Z:Y}else if(axis==="y"){a=ny?X:Y;b=nx?Z:X;if(ny)b=Z}else{a=!nx&&!ny?X:Z;b=ny?X:Y}
   uv.setXY(i,a/2.5+seed,b/.62+seed*3.1);
  }
  put(g,x,y,z,m,rx);
 };
 const cylinder=(x:number,y:number,z:number,r:number,len:number,m:MaterialName,axis:Axis="y",n=18)=>{
  const g=new T.CylinderGeometry(r,r,len,n);const uv=g.attributes.uv;
  if(axis!=="y"){for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v*len/2.5+Math.abs(Math.sin(y*63)),u*Math.PI*r/.31)}}
  put(g,x,y,z,m,axis==="z"?Math.PI/2:0,0,axis==="x"?Math.PI/2:0);
 };
 const {options:o,wall}=kit;const F=.43,H=2.62,B=F+H,S=1.65,L=3.0,rise=.94;
 const timber=(i:number)=>i%4===0?"cedar":"cedar2";
 // Continuous structural base: foundation is a separate, optional site scope.
 box(0,.27,0,6.08,.24,3.38,"darkwood");
 if(kit.module){for(const x of [-2.9,0,2.9])box(x,.12,0,.14,.12,3.48,"iron");for(const z of [-1.6,1.6])box(0,.13,z,6.2,.15,.12,"iron")}
 if(o.foundation){for(const x of [-2.7,0,2.7])for(const z of [-1.39,1.39]){box(x,.04,z,.53,.27,.54,"base");box(x,.175,z,.42,.045,.43,"rubber")}}
 for(let i=0;i<30;i++)box(-2.9+i*.2,F-.049,0,.195,.095,3.32,o.finish?"light":"cedar","z");
 // A wall segment including its real board joints. front/back run on X, gables on Z.
 function wallRun(axis:"x"|"z",fixed:number,a:number,b:number,low:number,high:number){
  const len=b-a,mid=(a+b)/2;
  const rect=(q:number,y:number,l:number,h:number,th:number,key:MaterialName,grain:Axis)=>axis==="x"?box(q,y,fixed,l,h,th,key,grain):box(fixed,y,q,th,h,l,key,grain);
  if(wall==="frame"){
   rect(mid,(low+high)/2,len,high-low,.102,"darkwood",axis);
   const count=Math.ceil(len/.19);
   for(let i=0;i<count;i++)rect(a+len/count*(i+.5),(low+high)/2,len/count-.012,high-low,.145,timber(i),"y");
  }else{
   const step=H/13,first=Math.floor((low-F)/step+.000001),last=Math.ceil((high-F)/step-.000001);
   for(let i=first;i<last;i++){
    const y0=Math.max(low,F+step*i),y1=Math.min(high,F+step*(i+1)),th=y1-y0,y=(y0+y1)/2;
    if(wall==="log"){const g=new T.CylinderGeometry(step*.571,step*.571,len+.075,14);if(th<step*.99)g.scale(th/step,1,1);const uv=g.attributes.uv;
     for(let k=0;k<uv.count;k++){const a=uv.getX(k),b=uv.getY(k);uv.setXY(k,b*len/2.5+(i*.143)%1,a*.96)}
     put(g,axis==="x"?mid:fixed,y,axis==="x"?fixed:mid,timber(i),axis==="z"?Math.PI/2:0,0,axis==="x"?Math.PI/2:0);
    }else rect(mid,y,len+.026,Math.max(.006,th-.007),.185,timber(i),axis)
   }
  }
 }
 function pane(axis:"x"|"z",fixed:number,c:number,bottom:number,width:number,height:number,door=false){
  const part=(q:number,y:number,w:number,h:number,d:number,m:MaterialName)=>axis==="x"?box(q,y,fixed,w,h,d,m):box(fixed,y,q,d,h,w,m);
  const mid=bottom+height/2;
  part(c,mid,width,height,.047,"glass");
  for(const s of [-1,1])part(c+s*(width-.055)/2,mid,.055,height,.14,"iron");
  for(const s of [-1,1])part(c,mid+s*(height-.06)/2,width,.06,.14,"iron");
  if(door){part(c,mid-.45,width,.045,.09,"iron");part(c+width*.29,mid,.07,.29,.17,"flashing")}else part(c,mid,.045,height,.098,"iron");
 }
 function perforated(axis:"x"|"z",f:number,start:number,end:number,c:number,w:number,bot:number,top:number,door=false){
  wallRun(axis,f,start,c-w/2,F,B);wallRun(axis,f,c+w/2,end,F,B);
  if(bot>F+.01)wallRun(axis,f,c-w/2,c+w/2,F,bot);
  wallRun(axis,f,c-w/2,c+w/2,top,B);pane(axis,f,c,bot,w,top-bot,door);
 }
 perforated("x",-S,-L,L,.65,1.72,F+.88,F+1.98);
 perforated("z",-L,-S,S,-.3,1.08,F+1.04,F+1.95);
 if(!cut){
  // Continuous front wall with a glazed main door and sauna window.
  perforated("x",S,-L,-.9,-1.92,1.14,F+1.12,F+1.98);
  perforated("x",S,-.9,L,.36,.91,F,F+2.14,true);
  if(o.exit)perforated("z",L,-S,S,.23,.91,F,F+2.12,true);
  else perforated("z",L,-S,S,-.18,.97,F+1.06,F+1.98);
 }else{
  wallRun("x",S,-L,L,F,F+.15);
  if(o.exit){wallRun("z",L,-S,-.225,F,F+.7);wallRun("z",L,.685,S,F,F+.34);pane("z",L,.23,F,.91,2.12,true)}
  else{wallRun("z",L,-S,S,F,F+.57)}
 }
 // Triangular gable boarding fits the actual roof profile.
 for(const side of [-1,1]){
  if(cut&&side===1)continue;
  for(let i=0;i<20;i++){const z=-S+(i+.5)*2*S/20,hh=rise*(1-Math.abs(z)/S);
   box(side*L,B+hh/2,z,.135,hh,2*S/20-.008,timber(i),"y")}
 }
 const slope=Math.atan2(rise,S),half=S+.24,slant=half/Math.cos(slope),peak=B+rise+.07;
 for(const side of [-1,1]){
  if(cut&&side===1)continue;
  const z=side*half/2,y=peak-half/2*Math.tan(slope),angle=side*slope;
  box(0,y-.07,z,6.39,.105,slant,"larch","x",angle);
  box(0,y,z,6.48,.065,slant+.05,"seam","z",angle);
  for(let i=0;i<21;i++)box(-3.17+i*.316,y+.05,z,.024,.044,slant,"flashing","z",angle);
  for(const x of [-3.23,3.23])box(x,y,z,.04,.13,slant+.04,"flashing","z",angle);
  box(0,peak-half*Math.tan(slope)-.04,side*half,6.5,.14,.085,"iron");
 }
 box(0,peak+.036,0,6.54,.065,.13,"flashing");
 if(cut){
  // When the front slope is removed, expose the structural ridge and full back rafters.
  box(0,peak-.145,-.015,6.39,.19,.115,"larch");
  for(const x of [-2.96,-1.98,-.95,.26,1.38,2.96])box(x,peak-half/2*Math.tan(slope)-.185,-half/2,.095,.15,slant,"light","z",-slope);
  // A continuous verge trims the sawn gable boards.
  box(-L,B+rise/2-.012,S/2,.18,.09,Math.hypot(S,rise)+.06,"larch","z",slope);
 }
 // Steam-room partition at the far/left end of the lounge, with a doorway.
 function partition(x:number,ht:number,mirror=false){const dir=mirror?-1:1;
  for(let i=0;i<11;i++){const z=(-1.52+i*.161)*dir;box(x,F+ht/2,z,.10,ht,.156,"light","y")}
  box(x,F+Math.min(ht,2.04),.62*dir,.12,.10,.95,"cedar2");
  box(x,F+Math.min(ht,2.04)/2,1.075*dir,.12,Math.min(ht,2.04),.10,"cedar2");
 }
 partition(-.91,cut?1.52:2.22);
 if(o.finish){
  // Two tier sauna benches: spaced boards, supports, rounded timber bucket and bands.
  for(const [z,y,d] of [[-1.10,1.18,.8],[-.50,.80,.42]]){
   for(let i=0;i<Math.round(d/.11);i++)box(-1.9,y,z-d/2+(i+.5)*.11,1.84,.069,.101,"light","x");
   for(const x of [-2.62,-1.18]){box(x,(y+F)/2,z,.08,y-F,.08,"cedar");box(x,y-.064,z,.085,.067,d,"cedar")}
  }
  for(const y of [1.50,1.65,1.80])box(-1.92,y,-1.54,1.82,.095,.07,"light");
  cylinder(-1.28,1.34,-1.12,.15,.26,"cedar2");for(const y of [1.26,1.41])cylinder(-1.28,y,-1.12,.154,.018,"iron");
  // Slatted lounge bench and small timber table under the picture window.
  for(let i=0;i<4;i++)box(.19,.89,-1.15+i*.095,1.82,.07,.09,"larch");
  for(const x of [-.54,.91])box(x,.65,-1.02,.08,.42,.34,"darkwood");
  box(.28,1,-.38,.67,.085,.44,"light");box(.28,.72,-.38,.11,.52,.11,"iron");
 }
 if(o.stove){
  const x=-2.08,z=.64;
  box(x,F+.025,z,.83,.053,.85,"tile");box(x,.90,z,.50,.84,.56,"iron");
  box(x,.88,z+.295,.40,.48,.034,"rubber");box(x,.89,z+.316,.30,.34,.016,"ember");box(x,.635,z+.325,.34,.067,.039,"flashing");
  box(x+.20,.86,z+.34,.033,.20,.044,"stainless");
  for(let i=0;i<14;i++){const g=new T.IcosahedronGeometry(.098+(i%3)*.008,0);g.scale(1,.74,.92);put(g,x+(i%4-1.5)*.108,1.34+(.04*(i>10?1:0)),z+(Math.floor(i/4)-1)*.135,i%3?"charcoal":"pebble",i*.56)}
  const pipeX=x,pipeZ=z-.18,top=4.26;
  cylinder(pipeX,(1.27+top)/2,pipeZ,.116,top-1.27,"iron");
  for(const y of [1.95,2.8,3.65,4.19])cylinder(pipeX,y,pipeZ,.125,.039,"flashing");
  cylinder(pipeX,top+.036,pipeZ,.18,.048,"iron");if(!cut)box(pipeX,peak-pipeZ*Math.tan(slope)+.05,pipeZ,.44,.045,.45,"flashing","z",slope);
 }
 if(o.wash){
  partition(1.46,cut?1.13:2.22);
  box(2.28,F+.045,-.8,1.18,.09,1.25,"tile");cylinder(2.23,F+.10,-.78,.082,.013,"iron");
  cylinder(2.38,1.62,-1.49,.018,1.65,"stainless", "y",10);cylinder(2.38,2.41,-1.33,.02,.30,"stainless","z",10);cylinder(2.38,2.39,-1.18,.147,.05,"iron");
  box(2.38,1.31,-1.48,.3,.06,.08,"flashing");cylinder(2.55,1.35,-1.47,.035,.065,"iron","z");
 }
 if(o.terrace){
  for(const x of [3.15,4.44])for(const z of [-1.38,1.39])box(x,.18,z,.14,.35,.15,"darkwood");
  for(const z of [-1.47,1.48])box(3.84,.31,z,1.78,.14,.125,"darkwood");
  for(let i=0;i<14;i++)box(3.09+i*.122,.405,0,.114,.073,3.36,"cedar2","z");
  for(const x of [3.12,3.87,4.64])box(x,.87,-1.52,.083,.9,.083,"cedar");
  for(const y of [.72,1.24])box(3.88,y,-1.52,1.61,.075,.09,"larch");
  for(let i=0;i<2;i++)box(4.78+i*.16,.31-i*.13,.09,.19,.115,.98,"larch","z");
 }
 if(o.water){cylinder(2.59,.37,1.76,.044,.48,"water","y");cylinder(2.59,.17,1.91,.052,.34,"water","z");box(2.59,.56,1.77,.16,.07,.12,"flashing")}
 if(o.power){box(2.65,1.20,-1.76,.26,.38,.16,"iron");cylinder(2.65,.65,-1.77,.025,.75,"iron");box(2.67,1.23,-1.849,.14,.18,.012,"flashing")}
 for(const [name,list] of batches){
  const normalized=list.map(g=>g.index?g.toNonIndexed():g);const g=mergeGeometries(normalized,false);
  normalized.forEach((v,i)=>{if(v!==list[i])v.dispose();list[i].dispose()});
  if(!g)continue;const mesh=new T.Mesh(g,mat[name]);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 }
 return root;
}
