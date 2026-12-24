import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {preset,specification,toggle} from "../app/config-state.ts";
import {buildKit,type surfaces} from "../app/house-mesh.ts";
const materials=new Proxy({} as ReturnType<typeof surfaces>["mat"],{get:(dict,key:string)=>dict[key as keyof typeof dict]??(dict[key as keyof typeof dict]=Object.assign(new T.MeshStandardMaterial({side:T.DoubleSide}),{name:key}))});
function signature(g:T.Group){return Object.fromEntries(g.children.map(obj=>{const m=obj as T.Mesh;return [m.material.name,m.geometry.getAttribute("position").count]}))}
test("mortar and staggered facing appear only in masonry scope; real door is not bricked over",()=>{
 const house=buildKit(preset(true,"brick"),false,materials),walls=signature(house);
 assert.ok(walls.brickA>10000&&walls.brickB>1000);
 assert.equal(signature(buildKit(preset(true),false,materials)).brickA,undefined);
 const entry=new T.Raycaster(new T.Vector3(1.94,1.55,2.50),new T.Vector3(0,0,-1),0,.95).intersectObject(house,true)[0];
 assert.equal((entry.object as T.Mesh).material.name,"glass");
 assert.match(specification(preset(true,"brick")),/кладка на участке/);
 assert.doesNotMatch(specification(preset(true,"brick")),/Готовый модуль|комплект деталей/i);
});
test("barrel exterior, open section, end door, separate supports and optional stove are real meshes",()=>{
 const k=preset(true,"barrel"),ex=buildKit(k,false,materials),f=signature(ex),cut=signature(buildKit(k,true,materials));
 assert.ok(f.cedar>0&&f.glass>0&&f.iron>0&&cut.cedar<f.cedar);assert.equal(cut.glass,undefined);
 assert.ok(signature(buildKit(toggle(k,"foundation"),false,materials)).base>0);assert.equal(f.base,undefined);
 assert.equal(signature(buildKit(toggle(k,"stove"),true,materials)).ember,undefined);
 assert.equal(k.options.exit,false);assert.doesNotMatch(specification(k),/Дополнительный выход|комплект деталей|готовый модуль/);
 const aft=buildKit({...k,rearFlue:true},false,materials),pos=(g:T.Group)=>{const a=g.children.find(c=>(c as T.Mesh).material.name==="flashing") as T.Mesh;a.geometry.computeBoundingBox();return a.geometry.boundingBox!.min.x};
 assert.ok(pos(aft)<pos(ex)-.7);
});
test("specialist models change geometry for each selection and never leak into a standard house",()=>{
 for(const scope of ["mosaic","timber","heaters","foundation","pavilion"] as const){
  const k={...preset(true),surfaceScope:scope};
  const snapshot=(q:typeof k,cut=true)=>JSON.stringify(signature(buildKit(q,cut,materials)));
  const base=snapshot(k);for(const option of ["stove","finish","wash"] as const){assert.notEqual(snapshot({...toggle(k,option),surfaceScope:scope}),base,scope+" "+option)}
  assert.notEqual(snapshot(k,false),base,scope+" open section");
 }
});
