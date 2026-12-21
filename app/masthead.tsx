"use client";
import {useEffect,useRef,type ReactNode} from "react";
export function Masthead({children}:{children:ReactNode}){
 const ref=useRef<HTMLElement>(null);
 useEffect(()=>{
  let compact=window.scrollY>48;
  const sync=()=>{
   if(scrollY>54)compact=true;
   else if(scrollY<22)compact=false;
   ref.current?.toggleAttribute("data-compact",compact);
  };
  sync();window.addEventListener("scroll",sync,{passive:true});window.addEventListener("pageshow",sync);
  return ()=>{window.removeEventListener("scroll",sync);window.removeEventListener("pageshow",sync)};
 },[]);
 return <header id="masthead" ref={ref}>{children}</header>;
}
