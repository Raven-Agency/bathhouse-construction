"use client";
import {useEffect,useRef,type ReactNode} from "react";
export function Masthead({children}:{children:ReactNode}){
 const ref=useRef<HTMLElement>(null);
 useEffect(()=>{
  const sync=()=>ref.current?.toggleAttribute("data-compact",window.scrollY>48);
  sync();window.addEventListener("scroll",sync,{passive:true});window.addEventListener("pageshow",sync);
  return ()=>{window.removeEventListener("scroll",sync);window.removeEventListener("pageshow",sync)};
 },[]);
 return <header id="masthead" ref={ref}>{children}</header>;
}
