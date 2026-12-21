"use client";
import {useEffect,useRef,useState} from "react";
import {Request} from "./controls";
import {preset,specification,toggle,walls,work,type Kit,type Wall,type Work} from "./config-state";
import {plan} from "./house-plan";
import type {Studio} from "./studio";

function Plan({kit}:{kit:Kit}){
 const o=kit.options,{halfLength:l,halfDepth:s,entry,deckDoor,hall}=plan;
 const x=(v:number)=>145+v*34,z=(v:number)=>87+v*34;
 const partition=(at:number)=>`M${x(at)} ${z(-s)}V${z(hall.z-hall.width/2)}M${x(at)} ${z(hall.z+hall.width/2)}V${z(s)}`;
 return <svg className="cf-fallback" viewBox="0 0 322 189" role="img" aria-label="Вход с улицы в предбанник. Из предбанника проходят через моечную в парную.">
  <g stroke="#715e48" strokeWidth="2">
   <path d={`M${x(-l)} ${z(-s)}H${x(l)}V${z(s)}H${x(-l)}Z`} fill="#e6d3ad" stroke="none"/>
   <path d={`M${x(plan.steamWall)} ${z(-s)}H${x(plan.washWall)}V${z(s)}H${x(plan.steamWall)}Z`} fill="#d2c8b7" stroke="none"/>
   {o.terrace&&<path d={`M${x(l)} ${z(-s)}H${x(4.79)}V${z(s)}H${x(l)}M${x(3.43)} ${z(-s)}V${z(s)}M${x(3.86)} ${z(-s)}V${z(s)}M${x(4.29)} ${z(-s)}V${z(s)}`} fill="#d0aa7e" strokeWidth="1"/>}
   <path d={`M${x(entry.x-entry.width/2)} ${z(s)}H${x(-l)}V${z(-s)}H${x(l)}V${z(o.terrace&&o.exit?deckDoor.z-deckDoor.width/2:s)}M${x(l)} ${z(o.terrace&&o.exit?deckDoor.z+deckDoor.width/2:s)}V${z(s)}H${x(entry.x+entry.width/2)}`} fill="none" strokeWidth="4"/>
   <path d={partition(plan.steamWall)+(o.wash?partition(plan.washWall):"")} fill="none" strokeWidth="3"/>
   <path d={`M${x(entry.x-.66)} ${z(s)+3}H${x(entry.x+.66)}V${z(s)+14}H${x(entry.x-.66)}Z`} fill="#b99565"/>
   {o.finish&&<path d="M53 41H107V61H53ZM182 43H233V56H182Z" fill="#b99565"/>}
   {o.stove&&<rect x="57" y="106" width="17" height="17" rx="2" fill="#434340"/>}
   <rect x="128" y="43" width="31" height="28" rx="1" fill="#b4bebe"/>
  </g></svg>;
}
function Viewer({kit}:{kit:Kit}){
 const frame=useRef<HTMLDivElement>(null),studio=useRef<Studio|null>(null);
 const [cut,setCut]=useState(true),[status,setStatus]=useState("loading");
 const current=useRef({kit,cut});
 useEffect(()=>{current.current={kit,cut};studio.current?.update(kit,cut)},[kit,cut]);
 useEffect(()=>{
  let dead=false,loading=false;
  const host=frame.current!;
  const boot=async()=>{
   if(loading||dead)return;loading=true;
   let gl:WebGL2RenderingContext|null=null;
   try{
    // Do not download the renderer or build any geometry on a browser that
    // cannot display WebGL. Use this same context for the real model.
    const canvas=document.createElement("canvas");
    gl=canvas.getContext("webgl2",{alpha:true,antialias:true,depth:true,stencil:false,powerPreference:"low-power"});
    if(!gl){setStatus("error");return}
    const m=await import("./studio");if(dead){gl.getExtension("WEBGL_lose_context")?.loseContext();return}
    const instance=m.makeStudio(host,canvas,gl);studio.current=instance;instance.update(current.current.kit,current.current.cut);setStatus("ready");
   }catch{studio.current?.dispose();studio.current=null;gl?.getExtension("WEBGL_lose_context")?.loseContext();if(!dead)setStatus("error")}
  };
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();void boot()}},{rootMargin:"0px",threshold:.025});
  observer.observe(host);
  return ()=>{dead=true;observer.disconnect();studio.current?.dispose();studio.current=null};
 },[]);
 return <div className="cf-view">
  <div className="cf-stage">
   <div ref={frame} className="cf-canvas" role="group" aria-label="Интерактивная модель бани"/>
   {status!=="ready"&&<Plan kit={kit}/>}
   {status==="ready"?<div className="cf-views" role="group" aria-label="Вид модели">{([["Разрез",true],["Фасад",false]] as const).map(([label,value])=><button type="button" key={label} aria-pressed={cut===value} onClick={()=>setCut(value)}>{label}</button>)}</div>:
    <p className="cf-state" role="status">{status==="loading"?"Загружается модель…":"Показан план сверху: 3D недоступно в этом браузере."}</p>}
  </div>
 </div>;
}
export function Configurator(){
 const [kit,set]=useState<Kit>(()=>preset(true));
 const opt=(id:Work)=>{
  const blocked=id==="exit"&&!kit.options.terrace;
  return <label className="cf-option" key={id}><input type="checkbox" checked={kit.options[id]} disabled={blocked} onChange={()=>set(v=>toggle(v,id))}/><span>{work[id]}</span></label>
 };
 return <section id="cutaway" aria-labelledby="cf-title"><div className="width cf-wrap">
  <h2 id="cf-title">Собери свою баню</h2>
  <div className="cf-desk">
   <Viewer kit={kit}/>
   <div className="cf-panel">
    <fieldset><legend>Стены</legend><div className="cf-wall">{(Object.entries(walls) as [Wall,string][]).map(([v,label])=><label key={v}><input type="radio" name="cf-wall" value={v} checked={kit.wall===v} onChange={()=>set(k=>({...k,wall:v}))}/><span>{label}</span></label>)}</div></fieldset>
    <fieldset><legend>Оснащение и планировка</legend><div className="cf-options">{(["stove","terrace","finish","wash","exit"] as const).map(opt)}</div></fieldset>
    <details className="cf-extra"><summary>Поставка и другие работы<i aria-hidden="true"/></summary>
     <label className="cf-supply">Как доставить<select value={kit.module?"module":"kit"} onChange={e=>set(k=>({...k,module:e.target.value==="module"}))}><option value="kit">Комплект деталей</option><option value="module">Готовый модуль</option></select></label>
     <div className="cf-options">{(["design","assembly","foundation","delivery","water","power"] as const).map(opt)}</div>
     <p className="disclosure">Возможность доставки модулем зависит от подъезда.</p>
    </details>
    <Request className="honey cf-cta" mode="custom" topic={specification(kit)}>Обсудить комплектацию<svg className="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55"><path d="M2 12h20m-7-7 7 7-7 7"/></svg></Request>
   </div>
  </div>
  <p className="disclosure cf-note">Демонстрационные варианты. Состав и стоимость работ уточняют по проекту и участку.</p>
 </div></section>;
}
