"use client";
import {useEffect,useRef,useState} from "react";
import {surfaces,type SurfaceScope} from "./surface-offers";
import {SurfaceDrawing} from "./surface-drawing";
import {Request} from "./controls";
import {preset,specification,toggle,walls,work,type Kit,type Wall,type Work} from "./config-state";
import {plan} from "./house-plan";
import type {Studio} from "./studio";

function Plan({kit}:{kit:Kit}){
 if(kit.surfaceScope)return <SurfaceDrawing flags={[kit.options.stove,kit.options.finish,kit.options.wash]} kind={kit.surfaceScope} index={(kit.options.stove?1:0)+(kit.options.finish?2:0)+(kit.options.wash?4:0)}/>;
 const o=kit.options,{halfLength:l,halfDepth:s,entry,deckDoor,hall}=plan;
 const x=(v:number)=>145+v*34,z=(v:number)=>87+v*34;
 const partition=(at:number)=>`M${x(at)} ${z(-s)}V${z(hall.z-hall.width/2)}M${x(at)} ${z(hall.z+hall.width/2)}V${z(s)}`;
 if(kit.wall==="barrel")return <svg className="cf-fallback" viewBox="0 0 322 189" role="img" aria-label="Учебный вид сверху на баню-бочку. Вход в правом торце.">
  <g stroke="#725640" strokeWidth="3" fill="#e7d4b8"><path d="M259 77V36H34v114h225v-42" /><path d="M259 108h32a32 32 0 0 0-32-31" fill="none" strokeWidth="1.5"/>
  {o.wash&&<path d="M152 36v45m0 29v40" fill="none"/>}{o.finish&&<g fill="#c7a375"><rect x="45" y="46" width="72" height="17"/><rect x="45" y="120" width="72" height="17"/></g>}
  {o.stove&&<rect x="55" y="81" width="21" height="23" rx="3" fill="#424240"/>}
  {o.terrace&&<path d="M263 39h45v108h-45m12-108v108m12-108v108m12-108v108" fill="none" strokeWidth="1.3"/>}</g><text x="34" y="173" fontSize="10" fill="#6c513d">Условный план цилиндрического корпуса · вход с торца</text></svg>;
 return <svg className="cf-fallback" viewBox="0 0 322 189" role="img" aria-label="Вход с улицы в предбанник. Из предбанника проходят через моечную в парную.">
  <g stroke={kit.wall==="brick"?"#873e32":"#715e48"} strokeWidth="2">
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
   <div ref={frame} className="cf-canvas" role="group" aria-label={kit.surfaceScope?"Интерактивный учебный образец":"Интерактивная модель бани"}/>
   {status!=="ready"&&<Plan kit={kit}/>}
   {status==="ready"?<div className="cf-views" role="group" aria-label="Вид модели">{([["Разрез",true],["Фасад",false]] as const).map(([label,value])=><button type="button" key={label} aria-pressed={cut===value} onClick={()=>setCut(value)}>{kit.surfaceScope?(value?"Образец":"Основа"):label}</button>)}</div>:
    <p className="cf-state" role="status">{status==="loading"?"Загружается модель…":"Показан план сверху: 3D недоступно в этом браузере."}</p>}
  </div>
 </div>;
}
export function Configurator({surfaceScope,wall="frame",modular=false,direction,rearFlue=false,interior=false}:{wall?:Wall;modular?:boolean;direction?:string;rearFlue?:boolean;interior?:boolean;surfaceScope?:SurfaceScope}={}){
 const [kit,set]=useState<Kit>(()=>{const v={...preset(true,wall,modular),rearFlue,surfaceScope};if(interior){v.options.terrace=false;v.options.exit=false;v.options.foundation=false;v.options.assembly=false}return v});
 if(surfaceScope){
  const copy=surfaces[surfaceScope];const ids=["stove","finish","wash"] as const;
  const selected=ids.map((k,i)=>kit.options[k]?copy.opts[i]:null).filter(Boolean);
  return <section id="cutaway" aria-labelledby="cf-title"><div className="width cf-wrap">
   <h2 id="cf-title">{copy.title}</h2><div className="cf-desk"><Viewer kit={kit}/><div className="cf-panel">
    <fieldset><legend>Что показать на образце</legend><div className="cf-options">{ids.map((k,i)=><label className="cf-option" key={k}><input type="checkbox" checked={kit.options[k]} onChange={()=>set(v=>toggle(v,k))}/><span>{copy.opts[i]}</span></label>)}</div></fieldset>
    <details className="cf-extra"><summary>Как читать образец<i aria-hidden="true"/></summary>{copy.notes.map(n=><p className="cf-supply" key={n}>{n}</p>)}</details>
    <Request className="honey cf-cta" mode="custom" topic={"Хочу обсудить "+copy.subject+". Выбор на учебной схеме: "+(selected.join("; ")||"без отмеченных опций")+". Уточните совместимость, состав и цену."}>Обсудить выбор</Request>
   </div></div><p className="disclosure cf-note">Учебный образец, не чертёж товара, не схема монтажа и не предложение строительства.</p></div></section>;
 }
 const interiorLabels:Partial<Record<Work,string>>={finish:"Отделка и полки",stove:"Печь и подключение",wash:"Моечная рядом с парной",design:"Проект парной",delivery:"Доставка оборудования",water:"Точки воды и слива",power:"Подключение оборудования"};
 const opt=(id:Work)=>{
  const blocked=id==="exit"&&!kit.options.terrace;
  return <label className="cf-option" key={id}><input type="checkbox" checked={kit.options[id]} disabled={blocked} onChange={()=>set(v=>toggle(v,id))}/><span>{interior?interiorLabels[id]||work[id]:work[id]}</span></label>
 };
 return <section id="cutaway" aria-labelledby="cf-title"><div className="width cf-wrap">
  <h2 id="cf-title">{interior?"Подберите оснащение парной":"Собери свою баню"}</h2>
  <div className="cf-desk">
   <Viewer kit={kit}/>
   <div className="cf-panel">
    {interior?<fieldset><legend>Помещение</legend><p className="disclosure">Показан условный разрез существующей бани. Корпус здания в заказ не входит.</p></fieldset>:<fieldset><legend>Стены</legend><div className="cf-wall">{(Object.entries(walls) as [Wall,string][]).filter(([v])=>wall==="brick"?v==="brick":wall==="barrel"?v==="barrel":v!=="brick"&&v!=="barrel").map(([v,label])=><label key={v}><input type="radio" name="cf-wall" value={v} checked={kit.wall===v} onChange={()=>set(k=>({...k,wall:v}))}/><span>{label}</span></label>)}</div></fieldset>}
    <fieldset><legend>Оснащение и планировка</legend><div className="cf-options">{(interior?(["stove","finish","wash"] as const):wall==="barrel"?(["stove","terrace","finish","wash"] as const):(["stove","terrace","finish","wash","exit"] as const)).map(opt)}</div></fieldset>
    <details className="cf-extra"><summary>Поставка и другие работы<i aria-hidden="true"/></summary>
     {interior?<p className="cf-supply">Печь, обшивку и полки подбирают к размеру готового помещения.</p>:wall==="barrel"?<p className="cf-supply">Доставка бани-бочки и установка на опоры обсуждаются по участку.</p>:wall==="brick"?<p className="cf-supply">Кладка выполняется на участке. Доставку материалов обсуждают отдельно.</p>:<label className="cf-supply">Как доставить<select value={kit.module?"module":"kit"} onChange={e=>set(k=>({...k,module:e.target.value==="module"}))}><option value="kit">Комплект деталей</option><option value="module">Готовый модуль</option></select></label>}
     <div className="cf-options">{(interior?(["design","delivery","water","power"] as const):(["design","assembly","foundation","delivery","water","power"] as const)).map(opt)}</div>
     <p className="disclosure">{interior?"Монтаж оборудования и подготовку помещения следует согласовать отдельно.":wall==="brick"?"Уточните место для разгрузки кирпича, подъезд и состав основания.":wall==="barrel"?"Подготовьте размеры проезда и место для выгрузки корпуса.":"Возможность доставки модулем зависит от подъезда."}</p>
    </details>
    <Request className="honey cf-cta" mode="custom" topic={(direction?"Учебный пример, не готовая комплектация подрядчика. Направление: "+direction+".\n":"")+(interior?"Нужна консультация по помещению и оснащению: "+(Object.keys(interiorLabels) as Work[]).filter(k=>kit.options[k]).map(k=>interiorLabels[k]).join("; ")+". Здание и фундамент не заказываю.":specification(kit))}>Обсудить комплектацию<svg className="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55"><path d="M2 12h20m-7-7 7 7-7 7"/></svg></Request>
   </div>
  </div>
  <p className="disclosure cf-note">Демонстрационные варианты. Состав и стоимость работ уточняют по проекту и участку.</p>
 </div></section>;
}
