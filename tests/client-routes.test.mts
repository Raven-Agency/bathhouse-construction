import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const root=new URL('../',import.meta.url),aliases=JSON.parse(readFileSync(new URL('app/client-legacy-keys.json',root),'utf8')) as Record<string,string>;
const keys=readdirSync(new URL('clients/',root),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name);
test('canonical folder and every legacy route have one unambiguous owner',()=>{
 const unique=new Set(keys);assert.equal(unique.size,keys.length);assert.equal(Object.keys(aliases).length,new Set(Object.keys(aliases)).size);
 for(const key of keys)assert.match(key,/^\d+-[a-z0-9]+(-[a-z0-9]+)*$/);
 for(const [a,d] of Object.entries(aliases)){assert.ok(unique.has(d));assert.ok(!unique.has(a));assert.notEqual(a,d);assert.ok(!a.includes('/')&&!a.includes('..'))}
});
