import test from 'node:test'
import assert from 'node:assert/strict'
import {handle} from '../lib/storage.mjs'
import fn from '../netlify/functions/habits.mjs'
const records=new Map()
let sequence=0
const store={
 async getWithMetadata(key){return records.get(key)},
 async setJSON(key,data,opts){
  if(opts.onlyIfNew?records.has(key):records.get(key)?.etag!==opts.onlyIfMatch)return {modified:false}
  const etag=String(++sequence)
  records.set(key,{data,etag})
  return {modified:true,etag}
 }
}
const data={24312:[['Read',[1,3]]]}
function call(id,body,origin='https://example.org'){
 const req=new Request('https://example.org/.netlify/functions/habits',{method:body?'PUT':'GET',body:JSON.stringify(body),headers:{origin,'Content-Type':'application/json'}})
 return handle(req,{id},store)
}
test('Function export and access control',async()=>{
 assert.equal(typeof fn,'function')
 assert.equal((await call(null)).status,401)
 assert.equal((await call('a',{user:'b',version:null,data})).status,403)
 assert.equal((await call('a',{user:'a',version:null,data},'https://other.org')).status,403)
})
test('Save, reload, account isolation, stale edits and unchecking',async()=>{
 const first={user:'a',data,version:null}
 const {version}=await (await call('a',first)).json()
 assert.ok(version)
 assert.deepEqual((await (await call('a')).json()).data,data)
 assert.equal((await (await call('b')).json()).data,null)
 assert.equal((await call('a',first)).status,409)
 const next={24312:[['Read',[1]]]}
 assert.equal((await call('a',{...first,version,data:next})).status,200)
 assert.equal((await call('a',{...first,version})).status,409)
 assert.deepEqual((await (await call('a')).json()).data,next)
})
test('Reject invalid calendar dates',async()=>{
 assert.equal((await call('b',{user:'b',version:null,data:{24313:[['Read',[29]]]}})).status,400)
})

import {tracker} from '../lib/browser.mjs'
test('Anonymous browser saves and reloads without exposing other trackers',async()=>{
 const origin='https://example.org'
 const request=(cookie='',body)=>tracker(new Request(origin+'/.netlify/functions/habits',{
  method:body?'PUT':'GET',body:JSON.stringify(body),headers:{cookie,origin,'Content-Type':'application/json'}
 }),store)
 const first=await request()
 const session=first.headers.get('set-cookie')
 assert.match(session,/HttpOnly/)
 const cookie=session.split(';')[0]
 const row=await first.json()
 assert.equal(row.data,null)
 assert.equal((await request(cookie,{...row,data})).status,200)
 assert.deepEqual((await (await request(cookie)).json()).data,data)
 const other=await request()
 assert.equal((await other.json()).data,null)
 assert.equal((await request(other.headers.get('set-cookie').split(';')[0],{...row,data})).status,403)
 assert.equal((await request('',{...row,data})).status,401)
})
