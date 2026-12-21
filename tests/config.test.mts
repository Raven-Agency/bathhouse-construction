import test from "node:test";
import assert from "node:assert/strict";
import {preset,pack,specification,toggle,work,type Work} from "../app/config-state.ts";
import * as T from "three";
import {buildKit,type surfaces} from "../app/house-mesh.ts";
import {plan} from "../app/house-plan.ts";
import {draft} from "../app/rules.ts";
test("stove, terrace and conditional secondary exit",()=>{
 const base=preset(false);assert.equal(pack(base),"Коробка");assert.equal(toggle(base,"exit"),base);
 const stove=toggle(base,"stove");assert.equal(stove.options.terrace,false);assert.equal(stove.options.stove,true);
 let full=preset(true);assert.equal(pack(full),"Под ключ");
 full=toggle(full,"terrace");assert.equal(full.options.exit,false);assert.equal(full.options.stove,true);
 full=toggle(full,"terrace");assert.equal(full.options.exit,false);assert.equal(toggle(full,"exit").options.exit,true);
 assert.equal(toggle(preset(true),"wash").options.exit,true);
});
test("form draft carries selected work plus build and supply methods; no price or invented customer sketch",()=>{
 const kit={...toggle(preset(true,"log",true),"stove")};
 const text=draft({mode:"custom",projectId:"",topic:specification(kit)},{rooms:"",question:"",location:""},[])!;
 for(const [id,title] of Object.entries(work))assert.equal(text.includes(title),kit.options[id as Work],id);
 assert.match(text,/Бревно/);assert.match(text,/готовый модуль/);assert.doesNotMatch(text,/₽|Есть свой эскиз/);
});

test("facade keeps its exterior entrance and adds a secondary door only with the terrace",()=>{
 const materials=new Proxy({} as ReturnType<typeof surfaces>["mat"],{get:(dict,key:string)=>dict[key as keyof typeof dict]??(dict[key as keyof typeof dict]=Object.assign(new T.MeshStandardMaterial({side:T.DoubleSide}),{name:key}))});
 const hit=(house:T.Object3D,x:number,y:number,z:number,dx:number,dz:number,far:number)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz),0,far).intersectObject(house,true)[0];
 for(const wall of ["frame","square","log"] as const){
  for(const terrace of [false,true]){
   const full=preset(true,wall),kit=terrace?full:toggle(full,"terrace");
   const facade=buildKit(kit,false,materials);
   const main=hit(facade,plan.entry.x,1.55,2.5,0,-1,.95),secondary=hit(facade,3.47,1.55,plan.deckDoor.z,-1,0,.60);
   assert.equal((main?.object as T.Mesh).material.name,"glass");
   assert.equal((secondary?.object as T.Mesh).material.name==="glass",terrace);
  }
 }
});
test("3D cutaway has pavement at the main opening and clear paths past both interior partitions",()=>{
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide});
 const surfaces=new Proxy({} as ReturnType<typeof surfaces>["mat"],{get:()=>mat});
 for(const terrace of [false,true]){
  const kit=preset(true);if(!terrace)kit.options.terrace=false;
  const house=buildKit(kit,true,surfaces);
  const hits=(x:number,y:number,z:number,dx:number,dz:number,far:number)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz),0,far).intersectObject(house,true);
  assert.equal(hits(plan.entry.x,.52,1.93,0,-1,.46).length,0,"main opening");
  assert.ok(hits(.30,.52,1.93,0,-1,.46).length,"front lip beside entrance");
  for(const x of [plan.washWall,plan.steamWall]){
   assert.equal(hits(x+.35,.83,plan.hall.z,-1,0,.65).length,0,"aligned interior doorway");
   assert.ok(hits(x+.35,.83,-.55,-1,0,.65).length,"real wall beside doorway");
  }
  assert.equal(hits(3.42,.51,plan.deckDoor.z,-1,0,.6).length===0,terrace,"separate deck passage");
 }
});
