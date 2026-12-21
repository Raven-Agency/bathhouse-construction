import test from "node:test";
import assert from "node:assert/strict";
import {preset,pack,specification,toggle,work,type Work} from "../app/config-state.ts";
import {draft} from "../app/rules.ts";
test("separate stove, terrace and conditional wash exit",()=>{
 const base=preset(false);assert.equal(pack(base),"Коробка");assert.equal(toggle(base,"exit"),base);
 const stove=toggle(base,"stove");assert.equal(stove.options.terrace,false);assert.equal(stove.options.stove,true);
 let full=preset(true);assert.equal(pack(full),"Под ключ");
 full=toggle(full,"terrace");assert.equal(full.options.exit,false);assert.equal(full.options.stove,true);
 full=toggle(full,"terrace");assert.equal(full.options.exit,false);assert.equal(toggle(full,"exit").options.exit,true);
 assert.equal(toggle(preset(true),"wash").options.exit,false);
});
test("form draft carries selected work plus build and supply methods; no price or invented customer sketch",()=>{
 const kit={...toggle(preset(true,"log",true),"stove")};
 const text=draft({mode:"custom",projectId:"",topic:specification(kit)},{rooms:"",question:"",location:""},[])!;
 for(const [id,title] of Object.entries(work))assert.equal(text.includes(title),kit.options[id as Work],id);
 assert.match(text,/Бревно/);assert.match(text,/готовый модуль/);assert.doesNotMatch(text,/₽|Есть свой эскиз/);
});
