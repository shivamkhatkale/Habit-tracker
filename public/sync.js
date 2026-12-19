;(()=>{
const url='/.netlify/functions/habits'
let owner,version,dirty=false,busy=false,failed=false
async function openTracker(){
 const now=new Date()
 key=now.getFullYear()*12+now.getMonth()
 const response=await fetch(url,{cache:'no-store'})
 if(!response.ok)throw Error()
 const record=await response.json()
 if(!record.user)throw Error()
 owner=record.user;version=record.version
 data=record.data??{[key]:structuredClone(original[24312])}
 $('.export').hidden=false
 $('#account').hidden=false
 $('#account').innerHTML='<div class=row><span>Linked to this browser</span><span id=sync class=push role=status></span><button id=retry hidden>Retry</button><button id=backup>Back up</button><button id=import>Import history</button></div>'
 $('#retry').onclick=()=>failed===409?location.reload():window.persist()
 $('#backup').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
  link.download='Rhythm-'+new Date().toISOString().slice(0,10)+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
 }
 $('#import').onclick=()=>{
  const file=document.createElement('input');file.type='file';file.accept='.json'
  file.onchange=async()=>{
   try{
    const contents=JSON.parse(await file.files[0].text())
    if(!contents||!Object.keys(contents).length||!Object.keys(contents).every(k=>/^\d{5}$/.test(k)&&Array.isArray(contents[k])))throw Error()
    const months=Object.keys(contents).filter(k=>contents[k].length)
    if(!months.length||busy||dirty||!confirm('Replace the matching months with the imported history?'))return
    const merged=structuredClone(data)
    for(const m of months)merged[m]=contents[m]
    $('main').inert=true
    await window.persist(merged)
    $('main').inert=false
    if(!dirty){data=merged;move(+months[0])}
    else{dirty=false;$('#retry').hidden=true;$('#sync').textContent='Import failed. Reload and try again.'}
   }catch{alert('Choose the Rhythm history JSON file.')}
  }
  file.click()
 }
 render()
}
window.persist=async function(imported){
 dirty=true
 if(busy||failed===409)return
 busy=true;failed=false
 const status=$('#sync')
 status.className='';status.textContent='Saving…';$('#retry').hidden=true
 try{
  while(dirty){
   dirty=false
   const res=await fetch(url,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({user:owner,version,data:imported||data}),keepalive:JSON.stringify(imported||data).length<15000})
   if(!res.ok){failed=res.status;throw Error()}
   version=(await res.json()).version
   if(!version)throw Error()
  }
  status.textContent='Saved'
 }catch{
  dirty=true;status.className='bad'
  status.textContent=failed===409?'Unsaved. Another tab edited this tracker. Reload to use its changes.':[401,403].includes(failed)?'Back up your edits, enable cookies and reload.':'Not saved. Check your connection and retry.'
  $('#retry').textContent=failed===409?'Reload':'Retry';$('#retry').hidden=false
 }finally{busy=false}
}
window.addEventListener('beforeunload',e=>{if(busy||dirty){e.preventDefault();e.returnValue=true}})
$('main').textContent='Loading habits…'
openTracker().catch(()=>{
 $('main').innerHTML='<section class=top><h2>Could not load your tracker</h2><p>Check your connection and try again. If this continues, check the Netlify habits function.</p><button class=btn onclick="location.reload()">Reload</button></section>'
})
})()
