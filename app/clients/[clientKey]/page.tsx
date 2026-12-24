import {notFound} from "next/navigation";
import {Website} from "../../website";
import {profiles} from "../../client-registry";
import type {Metadata} from "next";
import "./scope.css";
type Props={params:Promise<{clientKey:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return [...profiles.keys()].map(clientKey=>({clientKey}))}
function profileFor(key:string){const exact=profiles.get(key);if(exact)return exact;
 // Next may pass an escaped dynamic segment during prerender. Resolve a single codec round-trip, never use a request as a path.
 try { const decoded=decodeURIComponent(key);if(decoded!==key){const p=profiles.get(decoded);if(p)return p} } catch {}
 notFound()}
export async function generateMetadata({params}:Props):Promise<Metadata>{const p=profileFor((await params).clientKey);return {title:p.brand+" | "+p.scope,description:p.intro+" Демонстрация. Примеры планировок и цен не являются офертой.",robots:{index:false,follow:false}}}
export default async function Page({params}:Props){const {clientKey}=await params;return <Website key={clientKey} profile={profileFor(clientKey)}/>}
