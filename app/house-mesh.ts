import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {plan} from "./house-plan.ts";
import type {Kit} from "./config-state";

type MaterialName=keyof ReturnType<typeof surfaces>["mat"];
type Axis="x"|"y"|"z";
export function surfaces(render:()=>void){
 const tex=(name:string,color=true)=>{const t=new T.TextureLoader().load("/materials/"+name+".webp",render);if(color)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
 const wood=tex("larch"),grain=tex("larch-grain",false),metal=tex("zinc"),stone=tex("mineral");
 const surface=(color:string,map:T.Texture|null=null,roughness=.78,metalness=0)=>new T.MeshStandardMaterial({color,map,roughness,metalness,side:T.DoubleSide});
 const mat={cedar:surface("#987e63",wood,.84),cedar2:surface("#a3886e",wood,.83),larch:surface("#d7c6ae",wood,.76),light:surface("#eee0c7",wood,.78),darkwood:surface("#665748",wood,.87),end:surface("#af9273",wood,.87),base:surface("#817d75",stone,.96),
  brickA:surface("#985f48",stone,.96),brickB:surface("#81523e",stone,.96),seam:surface("#444b4c",metal,.65,.25),flashing:surface("#5e676a",metal,.54,.32),iron:surface("#2f3334",metal,.57,.29),stainless:surface("#bbc0bc",metal,.39,.45),
  water:surface("#517b86",null,.5,.18),charcoal:surface("#494943",stone,.99),pebble:surface("#727068",stone,.91),tile:surface("#c5bdb0",stone,.82),grout:surface("#938b7f",stone,.92),glass:surface("#97a6a6",null,.31,.16),rubber:surface("#292e2c"),ember:surface("#895233")};
 for(const m of [mat.cedar,mat.cedar2,mat.larch,mat.light,mat.darkwood,mat.end]){m.bumpMap=grain;m.bumpScale=.007;m.roughnessMap=grain}
 mat.glass.transparent=true;mat.glass.opacity=.35;mat.glass.depthWrite=false;
 return {mat,dispose:()=>{Object.values(mat).forEach(m=>m.dispose());[wood,grain,metal,stone].forEach(t=>t.dispose())}};
}
export function buildKit(kit:Kit,cut:boolean,mat:ReturnType<typeof surfaces>["mat"]){
 const batches=new Map<MaterialName,T.BufferGeometry[]>(),root=new T.Group();
 const put=(g:T.BufferGeometry,x:number,y:number,z:number,m:MaterialName,rx=0,ry=0,rz=0)=>{
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  if(!batches.has(m))batches.set(m,[]);batches.get(m)!.push(g);
 };
 // Use metric UVs in the member's coordinate system; longitudinal fibres
 // never rotate when the model, camera, or door leaf rotates.
 const box=(x:number,y:number,z:number,w:number,h:number,d:number,m:MaterialName,axis:Axis=w>=h&&w>=d?"x":h>=d?"y":"z",rx=0,ry=0)=>{
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  const seed=Math.abs(Math.sin(x*31.7+z*79.2));
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),nx=Math.abs(n.getX(i))>.5,ny=Math.abs(n.getY(i))>.5;
   let a:number,b:number;
   if(axis==="x"){a=nx?Z:X+x;b=ny?Z:Y+y}else if(axis==="y"){a=ny?X:Y+y;b=nx?Z:ny?Z:X}else{a=!nx&&!ny?X:Z+z;b=ny?X:Y+y}
   uv.setXY(i,a/1.72+(axis==="y"?seed:0),b/.44+seed*.8);
  }
  put(g,x,y,z,m,rx,ry);
 };
 const cylinder=(x:number,y:number,z:number,r:number,len:number,m:MaterialName,axis:Axis="y",n=18)=>{
  const g=new T.CylinderGeometry(r,r,len,n);const uv=g.attributes.uv;
  if(axis!=="y"){for(let i=0;i<uv.count;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v*len/2.5+Math.abs(Math.sin(y*63)),u*Math.PI*r/.31)}}
  put(g,x,y,z,m,axis==="z"?Math.PI/2:0,0,axis==="x"?Math.PI/2:0);
 };
 if(kit.surfaceScope){
  // A new tenant opts into a room-sample model, not an outer building. Reuse
  // the existing batched materials, orbit, section switch and query controller.
  const scope=kit.surfaceScope,o=kit.options;
  if(scope!=="foundation"){box(0,.27,0,5.3,.24,2.85,"base");if(scope!=="pavilion")box(0,1.88,-1.27,5.1,3.0,.13,scope==="timber"?"darkwood":"grout")}
  if(scope==="foundation"){
   box(0,.23,0,5.5,.20,3.22,"darkwood");
   if(o.stove)box(0,.58,0,4.76,.50,2.59,"base");else{for(const z of [-1.12,1.12])box(0,.61,z,4.8,.56,.34,"base");for(const x of [-2.22,0,2.22])box(x,.61,0,.32,.56,2.28,"base")}
   if(o.finish){for(const z of [-1.12,1.12])for(let n=0;n<11;n++)box(-2.10+n*.415,.98,z,.402,.20,.235,"brickA");for(const x of [-2.21,2.21])for(let n=0;n<5;n++)box(x,.98,-.84+n*.42,.235,.20,.405,"brickB")}
   if(o.wash)for(const x of [-1.38,1.38])cylinder(x,.79,.53,.108,.96,"water");
  }else if(scope==="pavilion"){
   for(const x of [-2.30,2.30])for(const z of [-1.11,1.11])box(x,1.71,z,.14,2.64,.15,"cedar2");
   for(const z of [-1.12,1.12])box(0,3.02,z,4.96,.14,.15,"cedar");
   if(!cut){for(const sign of [-1,1])box(0,3.36,.71*sign,5.34,.09,1.62,"seam","x",sign*.40)}else for(const x of [-2.3,0,2.3])for(const sign of [-1,1])box(x,3.35,.67*sign,.105,.105,1.54,"larch","z",sign*.40);
   if(o.stove){box(-1.59,.78,-.31,1.08,.75,.73,"brickA");box(-1.59,1.22,-.31,1.15,.095,.79,"iron");box(-1.59,1.51,-.65,1.08,.50,.15,"brickB");for(let j=0;j<7;j++)box(-2.01+j*.147,1.295,-.29,.033,.026,.55,"stainless")}
   if(o.finish){box(.87,1.12,.05,1.60,.09,.75,"light");for(const z of [-.61,.71]){box(.87,.75,z,1.6,.09,.23,"larch");for(const x of [.25,1.5])box(x,.55,z,.08,.32,.16,"cedar")}for(const x of [.26,1.48])for(const z of [-.23,.33])box(x,.74,z,.09,.72,.10,"cedar")}
   if(o.wash)for(let q=0;q<8;q++)box(2.31,.68+q*.244,0,.09,.102,2.31,"cedar2");
  }else
  if(scope==="mosaic"){
   if(o.stove)for(let y=0;y<14;y++)for(let x=0;x<24;x++)box(-2.39+x*.207,.53+y*.205,-1.18,.198,.196,.035,o.wash&&y===9?"brickA":Math.abs(y-6-Math.sin(x*.45)*2.8)<.92?"water":(x+y)%5===0?"light":"tile");
   if(o.finish){for(let y=0;y<6;y++)for(let x=0;x<22;x++)box(-2.20+x*.206,.48+y*.133,.21,.198,.128,.10,o.wash&&y===4?"brickA":"tile");for(let x=0;x<22;x++)for(let z=0;z<6;z++)box(-2.20+x*.206,1.235,.19-z*.205,.198,.10,.197,z===1&&o.wash?"brickA":"tile")}
  }else if(scope==="timber"){
   if(o.stove)for(let x=0;x<32;x++)box(-2.42+x*.156,1.89,-1.166,.149,2.90,.075,x%4?"larch":"light","y");
   for(const [enabled,y,z] of [[o.finish,1.40,-.48],[o.wash,.85,.39]] as const)if(enabled){for(let n=0;n<6;n++)box(0,y,z+n*.096,4.52,.095,.089,"light","x");for(const a of [-1.85,0,1.85])box(a,(y+.40)/2,z+.24,.105,y-.40,.36,"cedar")}
  }else{
   if(o.wash)for(let n=0;n<13;n++)for(let y=0;y<7;y++)box(-1.36+n*.215,.56+y*.28,-1.14,.20,.267,.11,(n+y)%3?"tile":"pebble");
   box(0,1.04,-.10,1.44,1.28,1.12,"iron");box(0,1.07,.465,.94,.71,.036,o.stove?"glass":"flashing");
   if(o.stove){cylinder(.19,2.53,-.42,.119,1.72,"iron");box(.44,1.03,.51,.06,.26,.067,"stainless")}else for(let i=0;i<10;i++)box(-.59+i*.13,1.05,.51,.039,.93,.062,"stainless");
   if(o.finish){for(let x=0;x<5;x++)for(let z=0;z<3;z++)put(new T.DodecahedronGeometry(.15,0),-.53+x*.25,1.72+(x%2)*.032,-.45+z*.32,(x+z)%2?"pebble":"charcoal")}
  }
  if(!cut&&scope!=="pavilion"&&scope!=="foundation"){box(-2.48,1.85,-.14,.20,3.1,2.63,"base");box(0,1.85,-1.45,5.21,3.1,.20,"base")}
  if(scope==="foundation"&&!cut)box(0,.54,1.55,5.5,.47,.21,"darkwood");
  for(const [name,list] of batches){const norms=list.map(g=>g.index?g.toNonIndexed():g);const g=mergeGeometries(norms,false);norms.forEach((v,i)=>{if(v!==list[i])v.dispose();list[i].dispose()});if(g){const mesh=new T.Mesh(g,mat[name]);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh)}}
  return root;
 }
 if(kit.wall==="barrel"){
  const o=kit.options,R=1.56,cy=1.83,L=5.75,N=56;
  // Cylindrical staves retain separate thickness and running grain. The
  // cutaway removes the facing segment only; cameras and event flow are shared.
  for(let n=0;n<N;n++){
   const a=2*Math.PI*n/N, cs=Math.cos(a),sn=Math.sin(a);
   if(cut && sn>-.13 && cs>-.65)continue;
   box(0,cy+R*cs,R*sn,L,.086,R*2*Math.PI/N+.004,n%4?"cedar":"cedar2","x",a);
  }
  for(const x of [-2.46,-1.05,1.05,2.46]){
   const arc=(cut?Math.PI*.98:Math.PI*2);
   const g=new T.TorusGeometry(R+.054,.027,6,56,arc);
   g.rotateX(Math.PI*.5);g.rotateZ(Math.PI*.5);put(g,x,cy,0,"iron",0,0,0);
  }
  for(const x of [-2.82,2.82]){
    // Vertical end boards trimmed to the circular shell, with a true cutout
    // for the entrance in the front end and no board covering the glass.
    const door=x>0;
    for(let n=0;n<26;n++){
      const z=-R+(n+.5)*2*R/26,ch=Math.sqrt(Math.max(0,R*R-z*z)),lo=cy-ch,hi=cy+ch;
      const seg=(b:number,t:number)=>{if(t>b+.01)box(x,(b+t)/2,z,.085,t-b,(2*R/26)-.005,"cedar2","y")};
      if(door&&Math.abs(z)<.43){seg(lo,.62);seg(2.46,hi)}else if(cut&&x>0){seg(lo,Math.min(hi,.81))}else seg(lo,hi);
    }
    if(door&&!cut){box(x+.054,1.53,0,.048,1.82,.81,"glass");for(const z of [-.435,.435])box(x+.056,1.55,z,.10,1.87,.053,"larch");for(const y of [.64,2.46])box(x+.055,y,0,.10,.062,.91,"larch");box(x+.1,1.45,.31,.06,.23,.022,"iron")}
  }
  for(const x of [-2.0,1.88]){box(x,.17,0,.42,.32,2.55,"darkwood");for(const z of [-.85,.85])box(x,.34,z,.42,.37,.45,"cedar2")}
  for(let n=0;n<13;n++)box(0,.70,-.83+n*.14,L-.22,.075,.133,"light","x");
  if(o.wash){for(const z of [-.68,.64])box(-.48,1.44,z,.096,1.45,.45,"larch");box(-.48,2.36,0,.096,.28,1.75,"larch")}
  if(o.finish){for(const z of [-.84,.85])for(let n=0;n<3;n++)box(-1.51,1.12,z+(n-1)*.095,2.0,.078,.09,"light");for(const x of [-2.27,-.82])for(const z of [-.8,.8])box(x,.91,z,.08,.42,.10,"darkwood")}
  if(o.stove){box(-2.20,1.06,0,.45,.67,.45,"iron");box(-2.20,.95,.235,.30,.29,.02,"ember");if(kit.rearFlue){cylinder(-2.65,1.58,0,.075,.94,"iron","x");cylinder(-3.12,2.44,0,.075,1.78,"iron");cylinder(-3.12,3.35,0,.115,.045,"flashing")}else{cylinder(-2.20,2.34,0,.075,2.0,"iron");cylinder(-2.20,3.37,0,.115,.045,"flashing")}}
  if(o.terrace){for(let n=0;n<8;n++)box(3.0+n*.12,.58,0,.112,.075,2.04,"larch");for(const z of [-.75,.75])box(3.64,.32,z,.17,.48,.17,"darkwood")}
  if(o.exit&&o.terrace)box(3.99,.32,0,.40,.19,.88,"larch");
  if(o.foundation){for(const x of [-2,1.88])for(const z of [-.91,.91])box(x,.02,z,.60,.16,.60,"base")}
  if(o.water)cylinder(-.02,.58,-.58,.052,.5,"water");if(o.power)box(-1.08,.96,-1.28,.21,.25,.10,"iron");
  for(const [name,list] of batches){const norms=list.map(g=>g.index?g.toNonIndexed():g);const g=mergeGeometries(norms,false);norms.forEach((v,i)=>{if(v!==list[i])v.dispose();list[i].dispose()});if(g){const mesh=new T.Mesh(g,mat[name]);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh)}}
  return root;
 }
 const {options:o,wall}=kit;const F=.43,H=2.62,B=F+H,S=plan.halfDepth,L=plan.halfLength,rise=.94;
 const {steamWall,washWall,hall,entry,deckDoor}=plan;const secondary=o.terrace&&o.exit;
 const timber=(i:number)=>Math.sin(i*12.7)>.18?"cedar":"cedar2";
 // Continuous structural base: foundation is a separate, optional site scope.
 box(0,.27,0,6.08,.24,3.38,wall==="brick"?"base":"darkwood");
 if(kit.module){for(const x of [-2.9,0,2.9])box(x,.12,0,.14,.12,3.48,"iron");for(const z of [-1.6,1.6])box(0,.13,z,6.2,.15,.12,"iron")}
 if(o.foundation){for(const x of [-2.7,0,2.7])for(const z of [-1.39,1.39]){box(x,.04,z,.53,.27,.54,"base");box(x,.175,z,.42,.045,.43,"rubber")}}
 // Lay tighter boards with separate mineral flooring reserved for the wet zone.
 const floor=(a:number,b:number,m:MaterialName)=>{
  const count=Math.ceil((b-a)/.15),step=(b-a)/count;
  for(let i=0;i<count;i++)box(a+(i+.5)*step,F-.05,0,step-.002,.1,3.32,m,"z");
 };
 floor(-L,steamWall,o.finish?"light":"cedar2");floor(washWall,L,o.finish?"larch":"cedar2");
 const tileW=(washWall-steamWall)/5,tileD=3.3/10;
 box((washWall+steamWall)/2,F-.061,0,washWall-steamWall,.116,3.3,"grout");
 for(let i=0;i<5;i++)for(let j=0;j<10;j++)box(steamWall+(i+.5)*tileW,F-.013,-S+(j+.5)*tileD,tileW-.008,.026,tileD-.008,"tile","z");
 // A splash-safe wall lining visually ties the shower to the tiled middle floor.
 box((steamWall+washWall)/2,F+.91,-S+.09,washWall-steamWall-.045,1.82,.031,"grout");
 for(let i=0;i<5;i++)for(let j=0;j<6;j++)box(steamWall+(i+.5)*tileW,F+(j+.5)*.303,-S+.11,tileW-.008,.295,.018,"tile","y");
 // The front entry always has its own landing and treads, independent of the terrace.
 box(entry.x,.343,1.97,1.16,.145,.51,"darkwood");
 for(let i=0;i<4;i++)box(entry.x,.43-.023,1.75+i*.133,1.23,.046,.128,"larch","x");
 box(entry.x,.23,2.38,1.24,.17,.28,"cedar2");
 box(entry.x,.17,2.59,1.31,.10,.17,"cedar");
 // A wall segment including its real board joints. front/back run on X, gables on Z.
 function wallRun(axis:"x"|"z",fixed:number,a:number,b:number,low:number,high:number){
  const len=b-a,mid=(a+b)/2,aStart=a;
  const rect=(q:number,y:number,l:number,h:number,th:number,key:MaterialName,grain:Axis)=>axis==="x"?box(q,y,fixed,l,h,th,key,grain):box(fixed,y,q,th,h,l,key,grain);
  if(wall==="brick"){
   // Thin, staggered face units on continuous cores. Cut/window/door boundaries
   // use the same clipping as the existing scene; units are strictly illustrative.
   rect(mid,(low+high)/2,len,high-low,.181,"grout",axis);
   const sh=.155,sw=.34;
   for(let row=Math.floor((low-F)/sh);F+row*sh<high-.001;row++){
    const by=Math.max(low,F+row*sh+.005),ty=Math.min(high,F+(row+1)*sh-.005);if(ty-by<.003)continue;
    const off=(row%2)*sw/2;
    for(let n=Math.floor((a-off)/sw);n*sw+off<b-.001;n++){
     const x1=Math.max(a,n*sw+off+.007),x2=Math.min(b,(n+1)*sw+off-.007);
     if(x2-x1>.003)rect((x1+x2)/2,(by+ty)/2,x2-x1,ty-by,.2,(n+row*3)%4===0?"brickB":"brickA",axis);
    }
   }
  }else if(wall==="frame"){
   rect(mid,(low+high)/2,len,high-low,.127,"cedar",axis);
   const count=Math.ceil(len/.19);
   for(let i=0;i<count;i++)rect(a+len/count*(i+.5),(low+high)/2,len/count-.005,high-low,.145,timber(i),"y");
  }else{
   const step=H/13,first=Math.floor((low-F)/step+.000001),last=Math.ceil((high-F)/step-.000001);
   for(let i=first;i<last;i++){
    const y0=Math.max(low,F+step*i),y1=Math.min(high,F+step*(i+1)),th=y1-y0,y=(y0+y1)/2;
    if(wall==="log"){const g=new T.CylinderGeometry(step*.571,step*.571,len+.024,24);if(th<step*.99)g.scale(th/step,1,1);const uv=g.attributes.uv;
     for(let k=0;k<uv.count;k++){const a=uv.getX(k),b=uv.getY(k);uv.setXY(k,(b*len+(axis==="x"?aStart:0))/1.72+(i*.23)%1,a*1.52)}
     put(g,axis==="x"?mid:fixed,y,axis==="x"?fixed:mid,timber(i),axis==="z"?Math.PI/2:0,0,axis==="x"?Math.PI/2:0);
    }else rect(mid,y,len+.007,Math.max(.004,th-.0035),.185,timber(i),axis)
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
 perforated("x",-S,-L,steamWall,-1.96,.81,F+1.12,F+1.76);
 wallRun("x",-S,steamWall,washWall,F,B);
 perforated("x",-S,washWall,L,1.76,1.39,F+1.00,F+2.11);
 perforated("z",-L,-S,S,-.52,.62,F+1.24,F+1.88);
 const frontLow=entry.x-entry.width/2,frontHigh=entry.x+entry.width/2;
 const deckLow=deckDoor.z-deckDoor.width/2,deckHigh=deckDoor.z+deckDoor.width/2;
 // Build both closed façade openings and cut edges around the very same door centres.
 if(!cut){
  perforated("x",S,-L,L,entry.x,entry.width,F,F+2.10,true);
  if(secondary)perforated("z",L,-S,S,deckDoor.z,deckDoor.width,F,F+2.03,true);
  else perforated("z",L,-S,S,-.38,1.04,F+1.01,F+1.95);
 }else{
  wallRun("x",S,-L,frontLow,F,F+.12);wallRun("x",S,frontHigh,L,F,F+.12);
  for(const x of [frontLow,frontHigh])box(x,F+.31,S,.068,.62,.20,"iron","y");
  box(entry.x,F-.009,S,entry.width,.022,.23,"flashing","x");
  if(secondary){
   wallRun("z",L,-S,deckLow,F,F+.33);wallRun("z",L,deckHigh,S,F,F+.12);
   for(const z of [deckLow,deckHigh])box(L,F+.239,z,.19,.478,.065,"iron","y");
   box(L,F-.009,deckDoor.z,.21,.022,deckDoor.width,"flashing","z");
  }else wallRun("z",L,-S,S,F,F+.25);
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
  for(let i=0;i<21;i++)box(-3.17+i*.316,y+.044,z,.018,.024,slant,"seam","z",angle);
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
 // A full-height interior wall in facade mode and a clipped wall in cutaway.
 // Real clear doorways line up between the entry, wet zone and steam room.
 function partition(x:number,ht:number){
  const lo=hall.z-hall.width/2,hi=hall.z+hall.width/2,head=2.06;
  const segment=(a:number,b:number,low:number,high:number)=>{
   const count=Math.ceil((b-a)/.17),step=(b-a)/count;
   for(let i=0;i<count;i++)box(x,F+(high+low)/2,a+(i+.5)*step,.12,high-low,step-.0024,"light","y");
  };
  segment(-S+.075,lo,0,ht);segment(hi,S-.077,0,ht);if(ht>head)segment(lo,hi,head,ht);
  for(const z of [lo,hi])box(x,F+Math.min(ht,head)/2,z,.165,Math.min(ht,head),.055,"larch","y");
  if(!cut)box(x,F+head, hall.z,.16,.07,hall.width+.054,"larch","z");
  // A cut door leaf parked open beside the frame, leaving the central passage clear.
  if(cut){
   const angle=-1.38,leaf=.82,centerX=x+Math.sin(angle)*leaf/2,centerZ=lo+.025+Math.cos(angle)*leaf/2,ht=.81;
   box(centerX,F+ht/2,centerZ,.045,ht,leaf,"glass","y",0,angle);
   for(const sign of [-1,1])box(centerX+sign*Math.sin(angle)*(leaf-.036)/2,F+ht/2,centerZ+sign*Math.cos(angle)*(leaf-.036)/2,.057,ht,.038,"larch","y",0,angle);
   for(const y of [F+.026,F+ht-.025])box(centerX,y,centerZ,.055,.05,leaf,"larch","z",0,angle);
  }else pane("z",x,hall.z,F,hall.width-.05,head,true);
 }
 partition(steamWall,cut?1.07:H);
 if(o.wash)partition(washWall,cut?.96:H);
 if(o.finish){
  // Two tier sauna benches: spaced boards, supports, rounded timber bucket and bands.
  for(const [z,y,d] of [[-1.10,1.18,.8],[-.50,.80,.42]]){
   for(let i=0;i<Math.round(d/.11);i++)box(-1.9,y,z-d/2+(i+.5)*.11,1.84,.069,.101,"light","x");
   for(const x of [-2.62,-1.18]){box(x,(y+F)/2,z,.08,y-F,.08,"cedar");box(x,y-.064,z,.085,.067,d,"cedar")}
  }
  for(const y of [1.50,1.65,1.80])box(-1.92,y,-1.54,1.82,.095,.07,"light");
  cylinder(-1.28,1.34,-1.12,.15,.26,"cedar2");for(const y of [1.26,1.41])cylinder(-1.28,y,-1.12,.154,.018,"iron");
  // Entry bench and coat pegs signal the changing/relaxation room.
  for(let i=0;i<5;i++)box(1.86,.89,-1.48+i*.087,1.48,.06,.085,"larch","x");
  for(const x of [1.25,2.46])box(x,.644,-1.31,.08,.43,.33,"darkwood");
  box(2.71,1.64,-1.55,.31,.52,.06,"larch","y");
  for(const [x,y] of [[2.64,1.81],[2.78,1.81],[2.71,1.51]])cylinder(x,y,-1.48,.027,.12,"iron","z",12);
  box(2.30,.98,-.66,.72,.066,.45,"larch","x");box(2.30,.70,-.66,.10,.54,.095,"iron");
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
 // The shower remains in the middle even without the optional partition.
 box(-.04,F+.037,-.97,1.16,.074,1.16,"tile");cylinder(-.03,F+.081,-.89,.063,.016,"stainless");
 cylinder(.03,1.62,-1.49,.018,1.65,"stainless","y",10);cylinder(.03,2.41,-1.29,.02,.39,"stainless","z",10);
 cylinder(.03,2.39,-1.10,.131,.045,"iron");box(.03,1.27,-1.49,.23,.055,.08,"flashing");cylinder(.15,1.28,-1.44,.029,.065,"stainless","z");
 if(o.terrace){
  for(const x of [3.15,4.44])for(const z of [-1.38,1.39])box(x,.18,z,.14,.35,.15,"darkwood");
  for(const z of [-1.47,1.48])box(3.84,.31,z,1.78,.14,.125,"darkwood");
  for(let i=0;i<14;i++)box(3.09+i*.122,.405,0,.118,.056,3.36,"cedar2","z");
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
