function valid(data){
  if(!data||typeof data!=='object'||Array.isArray(data))return false
  return Object.entries(data).every(([k,rows])=>{
    if(!/^\d{5}$/.test(k)||!Array.isArray(rows)||rows.length>100)return false
    const days=new Date(Math.floor(k/12),k%12+1,0).getDate()
    return rows.every(r=>Array.isArray(r)&&r.length===2&&typeof r[0]==='string'&&r[0].trim()&&r[0].length<=36&&Array.isArray(r[1])&&r[1].length<=days&&new Set(r[1]).size===r[1].length&&r[1].every(d=>Number.isInteger(d)&&d>=1&&d<=days))
  })
}
export async function handle(req,user,store){
  const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private, no-store'}})
  if(!user?.id)return reply({},401)
  const key='browsers/'+user.id
  if(req.method==='GET'){
    const item=await store.getWithMetadata(key,{type:'json'})
    return reply({user:user.id,data:item?.data??null,version:item?.etag??null})
  }
  if(req.method!=='PUT')return reply({},405)
  if(req.headers.get('origin')!==new URL(req.url).origin)return reply({},403)
  if(req.headers.get('content-type')!=='application/json')return reply({},415)
  const raw=await req.text()
  if(raw.length>1000000)return reply({},413)
  let body
  try{body=JSON.parse(raw)}catch{return reply({},400)}
  if(body?.user!==user.id)return reply({},403)
  const {data,version}=body
  if(!valid(data)||(version!==null&&(!version||typeof version!=='string')))return reply({},400)
  const result=await store.setJSON(key,data,version===null?{onlyIfNew:true}:{onlyIfMatch:version})
  return result.modified?reply({version:result.etag}):reply({},409)
}
