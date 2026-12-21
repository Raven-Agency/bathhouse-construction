"use client";
import {useEffect,useRef,useState} from "react";
import {Request} from "./controls";
import {components,pack,preset,specification,toggle,walls,work,type Kit,type Wall,type Work} from "./config-state";
import type {Studio} from "./studio";

function Plan({kit}:{kit:Kit}){
 const o=kit.options;
 return <svg className="cf-fallback" viewBox="0 0 360 210" role="img" aria-label="Схема выбранных помещений и оборудования сверху">
  <g stroke="#715e48" strokeWidth="2"><path d="M25 42H262V176H25Z" fill="#c8a479"/><path d="M31 49H256V169H31Z" fill="#e6d3ad"/>
   <path d="M106 48V116M106 145V169" fill="none" strokeWidth="4"/>
   {o.wash&&<path d="M200 48V119M200 145V169" fill="none" strokeWidth="4"/>}
   {o.terrace&&<path d="M262 42H330V176H262ZM278 42V176M295 42V176M312 42V176" fill="#d9b685"/>}
   {o.finish&&<path d="M38 57H96V83H38ZM38 70H96" fill="#b99565"/>}
   {o.stove&&<rect x="55" y="130" width="23" height="23" rx="3" fill="#4a4941"/>}
   {o.wash&&<path d="M212 56H248V88H212Z" fill="#bfc9c1"/>}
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
   try{const m=await import("./studio");if(dead)return;
    const instance=m.makeStudio(host);studio.current=instance;instance.update(current.current.kit,current.current.cut);setStatus("ready");
   }catch{if(!dead)setStatus("error")}
  };
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();void boot()}},{rootMargin:"400px"});
  observer.observe(host);
  return ()=>{dead=true;observer.disconnect();studio.current?.dispose();studio.current=null};
 },[]);
 return <div className="cf-view" id="cf-viewer">
  <div className="cf-stage">
   <div ref={frame} className="cf-canvas" role="group" aria-label="Интерактивная модель бани"/>
   {status==="error"&&<Plan kit={kit}/>}
   <span className="cf-plate">МАКЕТ <i/> 01</span>
   {status!=="error"&&<div className="cf-views" aria-label="Вид модели">{[[true,"Разрез"],[false,"Фасад"]].map(([value,label])=><button type="button" key={String(label)} aria-pressed={cut===value} onClick={()=>setCut(value===true)}>{label}</button>)}</div>}
   {status==="ready"?<div className="cf-pad">
    <button aria-label="Повернуть влево" type="button" onClick={()=>studio.current?.turn(-1)}>↶</button>
    <button aria-label="Вернуть исходный ракурс" type="button" onClick={()=>studio.current?.reset()}>⌂</button>
    <button aria-label="Повернуть вправо" type="button" onClick={()=>studio.current?.turn(1)}>↷</button>
   </div>:<div className="cf-state">{status==="loading"?"Готовим макет…":"Показан план сверху: 3D недоступно в этом браузере."}</div>}
   <span className="cf-axes" aria-hidden="true">⌖ &nbsp; {status==="error"?"План":"3D"}</span>
  </div>
  <div className="cf-caption"><span>{status==="ready"?"Потяните макет, чтобы повернуть":"Наглядная схема комплектации"}</span><span>Не рабочий чертёж</span></div>
  <a className="cf-jump" href="#cf-choices">К настройкам ↓</a>
 </div>;
}
export function Configurator(){
 const [kit,set]=useState<Kit>(()=>preset(true));
 const active=pack(kit),lots=components(kit);
 const opt=(id:Work)=>{
  const blocked=id==="exit"&&(!kit.options.wash||!kit.options.terrace);
  return <label className="cf-option" key={id}><input type="checkbox" checked={kit.options[id]} disabled={blocked} onChange={()=>set(v=>toggle(v,id))}/><span>{work[id]}</span></label>
 };
 return <section id="cutaway" aria-labelledby="cf-title"><div className="width cf-wrap">
  <div className="cf-edition"><span>02 / Конфигуратор</span><i/><span>Мастерская проекта</span></div>
  <div className="cf-intro"><h2 id="cf-title">Соберите свою баню</h2><p>Выберите стены и работы. Печь, полки и террасу можно сразу рассмотреть на макете.</p></div>
  <div className="cf-desk">
   <Viewer kit={kit}/>
   <div className="cf-panel" id="cf-choices">
    <fieldset><legend>С чего начать</legend><div className="cf-preset">{[[false,"Коробка"],[true,"Под ключ"]].map(([full,label])=><button type="button" key={String(label)} aria-pressed={active===label} onClick={()=>set(v=>preset(full===true,v.wall,v.module))}>{label}</button>)}</div></fieldset>
    <fieldset><legend>Стены</legend><div className="cf-wall">{(Object.entries(walls) as [Wall,string][]).map(([v,label])=><label key={v}><input type="radio" name="cf-wall" value={v} checked={kit.wall===v} onChange={()=>set(k=>({...k,wall:v}))}/><span>{label}</span></label>)}</div></fieldset>
    <fieldset><legend>Оснащение и планировка</legend><div className="cf-options">{(["stove","terrace","finish","wash"] as const).map(opt)}</div></fieldset>
    <details className="cf-extra"><summary>Поставка и другие работы<i aria-hidden="true"/></summary>
     <label className="cf-supply">Как доставить<select value={kit.module?"module":"kit"} onChange={e=>set(k=>({...k,module:e.target.value==="module"}))}><option value="kit">Комплект деталей</option><option value="module">Готовый модуль</option></select></label>
     <div className="cf-options">{(["exit","design","assembly","foundation","delivery","water","power"] as const).map(opt)}</div>
     <p>Прямой выход доступен с моечной и террасой. Возможность доставки модулем зависит от подъезда.</p>
    </details>
    <div className="cf-summary"><span className="cf-kicker">Ваш выбор</span><strong>{active} · {walls[kit.wall]}</strong><p aria-live="polite">{kit.module?"Готовый модуль":"Комплект деталей"}. {lots.join(", ")}.</p>
     <a className="cf-jump cf-review" href="#cf-viewer">Посмотреть выбранное на макете ↑</a>
     <Request className="honey cf-cta" mode="custom" topic={specification(kit)}>Обсудить комплектацию <b aria-hidden="true">↗</b></Request>
    </div>
   </div>
  </div><p className="cf-note">Демонстрационные варианты. Состав работ, совместимость и стоимость уточняют по проекту и участку.</p>
 </div></section>;
}
