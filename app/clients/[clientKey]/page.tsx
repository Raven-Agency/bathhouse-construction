import {notFound, permanentRedirect} from "next/navigation";
import {Website} from "../../website";
import {profiles} from "../../client-registry";
import oldKeys from "../../client-legacy-keys.json";
import type {Metadata} from "next";
import "./scope.css";
type Props={params:Promise<{clientKey:string}>};
const aliases=new Map<string,string>(Object.entries(oldKeys));
export const dynamicParams=false;
export function generateStaticParams(){
 return [...profiles.keys(),...aliases.keys()].map(clientKey=>({clientKey}));
}
function resolveProfile(raw:string){
 // Static params and runtime URLs can supply different representations of the
 // same segment. Decode at most once and match only literal allowlisted keys.
 const candidates=[raw];if(raw.includes("%")){try{candidates.push(decodeURIComponent(raw))}catch{notFound()}}
 for(const key of candidates){
  const destination=aliases.get(key);
  if(destination&&profiles.has(destination))permanentRedirect("/clients/"+destination);
  const p=profiles.get(key);if(p)return {key,p};
 }
 return notFound();
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {p}=resolveProfile((await params).clientKey);
 return {title:p.brand+" | "+p.scope,description:p.intro+" Демонстрация. Примеры планировок и цен не являются офертой.",robots:{index:false,follow:false}};
}
export default async function Page({params}:Props){
 const {key,p}=resolveProfile((await params).clientKey);
 return <Website key={key} profile={p}/>;
}
