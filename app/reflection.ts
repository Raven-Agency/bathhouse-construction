import {gsap} from "gsap";

// The cap, window mask and cast shadow stay registered to the cabin. Only
// the air leaving the cap and the sky caught in the glass evolve at rest.
export function reflection(hero:HTMLElement,signal:AbortSignal){
 const glass=hero.querySelector<HTMLElement>(".sky-echo");
 const sky=hero.querySelector<HTMLImageElement>(".sky img");
 const puffs=Array.from(hero.querySelectorAll<HTMLElement>(".flue i"));
 if(!glass||!sky||!puffs.length)return;
 let nearby=false;
 const ctx=gsap.context(()=>{},hero);
 const master=gsap.timeline({paused:true,smoothChildTiming:true});
 ctx.add(()=>{
  // Each portion of the plume starts narrow at the same fixed flue lip.
  // Its shoulder rolls in a crosswind as the previous portion dissipates.
  puffs.forEach((p,i)=>{
   const sway=[0,13,-8,6][i%4];
   const puff=gsap.timeline({repeat:-1,defaults:{ease:"none"}})
   .fromTo(p,{xPercent:-32,yPercent:-50,scaleX:.21,scaleY:.48,rotation:-14,opacity:0},{
    duration:.73,xPercent:-26,yPercent:-77,scaleX:.36,scaleY:.72,rotation:-9,opacity:.66,ease:"sine.inOut"})
   .to(p,{duration:1.55,xPercent:-6+sway,yPercent:-119,scaleX:.75,scaleY:1.05,rotation:-25,opacity:.47,ease:"sine.inOut"})
   .to(p,{duration:2.08,xPercent:39+sway,yPercent:-162,scaleX:1.26,scaleY:1.2,rotation:-17,opacity:.24})
   .to(p,{duration:2.5,xPercent:115+sway,yPercent:-217,scaleX:2.05,scaleY:1.32,rotation:-7,opacity:0,ease:"sine.out"});
   master.add(puff,0);puff.totalTime(i*1.72);
  });
  const skyCycle=gsap.timeline({repeat:-1,yoyo:true});
  skyCycle.fromTo(glass,{xPercent:-20,yPercent:2,opacity:.19},{duration:12.8,xPercent:13,yPercent:-2,opacity:.49,ease:"sine.inOut"});
  master.add(skyCycle,0);
  const deck=hero.querySelector(".bounce picture");
  if(deck)master.add(gsap.fromTo(deck,{opacity:.78},{opacity:1,duration:13.6,repeat:-1,yoyo:true,ease:"sine.inOut"}),0);
 });
 function check(){
  const active=nearby&&!document.hidden&&!document.querySelector("dialog[open]");
  hero.dataset.light=active?"run":"pause";master.paused(!active);
 }
 function source(){
  if(!sky!.complete||!sky!.naturalWidth)return;
  const path=sky!.currentSrc;
  if(path&&new URL(path,location.href).origin===location.origin)glass!.style.backgroundImage='url("'+path+'")';
 }
 const observer=new IntersectionObserver(([entry])=>{nearby=entry.isIntersecting;check()});
 observer.observe(hero);source();check();
 sky.addEventListener("load",source,{signal});
 document.addEventListener("visibilitychange",check,{signal});
 document.addEventListener("toggle",check,{signal,capture:true});
 window.addEventListener("pageshow",check,{signal});
 signal.addEventListener("abort",()=>{observer.disconnect();master.kill();ctx.revert();delete hero.dataset.light;glass.style.removeProperty("background-image")},{once:true});
}
