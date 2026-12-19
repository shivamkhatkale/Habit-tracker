import {randomBytes,createHash} from 'node:crypto'
import {handle} from './storage.mjs'
export async function tracker(req,store){
 const cookie=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-rhythm=([a-f0-9]{64})(?:;|$)/)?.[1]
 if(!cookie && req.method!=='GET')return new Response(null,{status:401})
 const token=cookie||randomBytes(32).toString('hex')
 const id=createHash('sha256').update(token).digest('hex')
 const response=await handle(req,{id},store)
 if(req.method==='GET'&&response.ok){
  response.headers.set('Set-Cookie','__Host-rhythm='+token+'; Max-Age=31536000; Path=/; HttpOnly; SameSite=Lax; Secure')
  response.headers.set('Vary','Cookie')
 }
 return response
}
