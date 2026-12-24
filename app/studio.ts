import * as T from "three";
import {buildKit,surfaces} from "./house-mesh";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
import type {Kit} from "./config-state";
export type Studio={update:(k:Kit,cut:boolean)=>void;dispose:()=>void};
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v));
export function makeStudio(host:HTMLElement,canvas:HTMLCanvasElement,context:WebGL2RenderingContext):Studio{
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true,powerPreference:"low-power"});
 canvas.tabIndex=0;
 canvas.setAttribute("aria-label","Трёхмерная баня. Стрелки поворачивают, плюс и минус меняют масштаб. Клавиша Home возвращает исходный ракурс.");
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));renderer.setClearColor(0,0);
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;host.appendChild(canvas);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4,-4,.1,80);
 const room=new RoomEnvironment();const bake=new T.PMREMGenerator(renderer);const env=bake.fromScene(room,.05,.1,100,{size:128});room.dispose();bake.dispose();scene.environment=env.texture;scene.environmentIntensity=.46;
 scene.add(new T.HemisphereLight(0xfff4e9,0xac9f8c,2.23));
 const key=new T.DirectionalLight(0xffefdd,2.58);key.position.set(-5.4,10,6);key.castShadow=true;
 const sc=key.shadow.camera;sc.left=-8;sc.right=8;sc.top=8;sc.bottom=-7;sc.near=.1;sc.far=29;key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.0002;key.shadow.normalBias=.025;scene.add(key);
 const fill=new T.DirectionalLight(0xdce9f1,1.14);fill.position.set(6,5,-4);scene.add(fill);
 const plane=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.21}));plane.rotation.x=-Math.PI/2;plane.position.y=-.11;plane.receiveShadow=true;scene.add(plane);
 const shade=document.createElement("canvas");shade.width=shade.height=128;
 const ctx=shade.getContext("2d")!;const grad=ctx.createRadialGradient(64,64,5,64,64,63);grad.addColorStop(0,"rgba(58,43,29,0.42)");grad.addColorStop(.52,"rgba(69,51,35,0.30)");grad.addColorStop(1,"rgba(80,59,40,0)");ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const ao=new T.CanvasTexture(shade);const occlusion=new T.Mesh(new T.PlaneGeometry(10.3,5.7),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false}));occlusion.rotation.x=-Math.PI/2;occlusion.position.y=-.1;scene.add(occlusion);
 let model:T.Group|null=null,disposed=false,raf=0,shown="";
 const initialYaw=.39,initialElev=.60;
 let yaw=initialYaw,elev=initialElev,zoom=1,asp=1;
 const target=new T.Vector3(.65,1.65,.10);
 function render(){raf=0;if(disposed)return;
  camera.position.set(target.x+16*Math.sin(yaw)*Math.cos(elev),target.y+16*Math.sin(elev),target.z+16*Math.cos(yaw)*Math.cos(elev));
  const span=Math.max(6.65,9.65/asp)/zoom;
  camera.left=-span*asp/2;camera.right=span*asp/2;camera.top=span/2;camera.bottom=-span/2;camera.lookAt(target);camera.updateProjectionMatrix();renderer.render(scene,camera);
 }
 function draw(){if(!disposed&&!raf)raf=requestAnimationFrame(render)}
 const palette=surfaces(draw);
 const release=()=>{if(model){scene.remove(model);for(const mesh of model.children as T.Mesh[])mesh.geometry.dispose();model=null}};
 const update=(k:Kit,c:boolean)=>{
  // Sales/service choices are still included in the live draft, but do not
  // invalidate geometry, texture uploads or the existing shadow map.
  const o=k.options;
  const shape=[k.surfaceScope??"",k.wall,k.module,k.rearFlue??false,c,o.stove,o.terrace,o.finish,o.wash,o.exit,o.foundation,o.water,o.power].join("/");
  if(shape===shown)return;
  release();shown=shape;
  if(k.surfaceScope)canvas.setAttribute("aria-label","Учебный образец. Стрелки поворачивают, плюс и минус меняют масштаб. Home возвращает исходный ракурс.");model=buildKit(k,c,palette.mat);scene.add(model);renderer.shadowMap.needsUpdate=true;target.x=k.options.terrace?.70:0;
  plane.position.y=k.options.foundation?-.11:k.module?.055:.12;occlusion.position.y=plane.position.y+.004;occlusion.scale.x=k.options.terrace?1:.81;occlusion.position.x=target.x;draw();
 };
 const size=()=>{const {width,height}=host.getBoundingClientRect();if(width&&height){asp=width/height;renderer.setSize(width,height,false);draw()}};
 const ro=new ResizeObserver(size);ro.observe(host);size();
 const control=new AbortController(),{signal}=control;
 const pointers=new Map<number,{x:number;y:number}>();
 let pinch=0;
 const turn=(d:number)=>{yaw+=d*.28;draw()},reset=()=>{yaw=initialYaw;elev=initialElev;zoom=1;draw()};
 const distance=()=>{const a=[...pointers.values()];return a.length===2?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0};
 canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);pinch=distance()},{signal});
 canvas.addEventListener("pointermove",e=>{
  const last=pointers.get(e.pointerId);if(!last)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const d=distance();if(d&&pinch){zoom=clamp(zoom*d/pinch,.72,1.8);pinch=d}else{yaw-=(e.clientX-last.x)*.011;elev=clamp(elev+(e.clientY-last.y)*.006,.12,1.17)}
  draw();
 },{signal});
 const up=(e:PointerEvent)=>{pointers.delete(e.pointerId);pinch=distance()};canvas.addEventListener("lostpointercapture",up,{signal});canvas.addEventListener("pointerup",up,{signal});canvas.addEventListener("pointercancel",up,{signal});
 canvas.addEventListener("keydown",e=>{switch(e.key){case "ArrowLeft":turn(-1);break;case "ArrowRight":turn(1);break;case "ArrowUp":elev=clamp(elev+.10,.12,1.17);break;case "ArrowDown":elev=clamp(elev-.10,.12,1.17);break;case "+":case "=":zoom=clamp(zoom+.12,.72,1.8);break;case "-":zoom=clamp(zoom-.12,.72,1.8);break;case "Home":reset();break;default:return}e.preventDefault();draw()},{signal});
 return {update,dispose(){disposed=true;control.abort();ro.disconnect();cancelAnimationFrame(raf);release();palette.dispose();plane.geometry.dispose();plane.material.dispose();occlusion.geometry.dispose();occlusion.material.dispose();ao.dispose();key.shadow.dispose();env.dispose();renderer.dispose();canvas.remove()}};
}
