// Four panes are cut to the original 1553×904 silhouette. Reuse the decoded sky;
// a change to the roof, pane geometry or art role requires a new clipping path.
export function reflection(hero:HTMLElement,signal:AbortSignal){
 const glass=hero.querySelector<HTMLElement>(".sky-echo");
 const sky=hero.querySelector<HTMLImageElement>(".sky img");
 if(!glass||!sky||!CSS.supports("mask-image","url(a)"))return;
 let nearby=false;
 function source(){
  if(!sky!.complete||!sky!.naturalWidth)return;
  // No fetch to an external origin, sizing guess, or extra responsive request.
  const path=sky!.currentSrc;
  if(!path||new URL(path,location.href).origin!==location.origin)return;
  glass!.style.backgroundImage='url("'+path+'")';
  check();
 }
 function check(){
  const active=nearby&&!document.hidden&&!document.querySelector("dialog[open]");
  const key=active?"run":"pause";
  if(hero.dataset.light!==key)hero.dataset.light=key;
 }
 const visibility=new IntersectionObserver(([entry])=>{nearby=entry.isIntersecting;check()});
 visibility.observe(hero);
 sky.addEventListener("load",source,{signal});
 document.addEventListener("visibilitychange",check,{signal});
 document.addEventListener("toggle",check,{signal,capture:true});
 window.addEventListener("pageshow",check,{signal});
 signal.addEventListener("abort",()=>{
  visibility.disconnect();delete hero.dataset.light;
  glass.style.removeProperty("background-image");
 },{once:true});
 source();
}
