export const task = {
  title:'Re-seeing an Everyday Public Space',
  prompt:'Return to a familiar public space. In 320–520 words, show how one observed detail changed your reading of the place.',
  due:'2026-10-10', rules:[0,1,1,1,2]
}
const str = s => typeof s === 'string'
export function validTask(t){
  return t && str(t.title) && t.title.trim() && str(t.prompt) && str(t.due) &&
    Array.isArray(t.rules) && t.rules.length===5 && t.rules.every(r=>[0,1,2].includes(r))
}
export const words = s => s.match(/[\p{Script=Han}]|[[\p{L}\p{M}\d]&&[^\p{Script=Han}]]+/gv)?.length || 0
export const paragraphs = s => [...s.matchAll(/[^\n]+/g)].filter(m=>m[0].trim())
export function delta(before,after){
  let i=0,j=0,n=Math.min(before.length,after.length)
  while(i<n && before[i]===after[i])i++
  while(j<n-i && before.at(-1-j)===after.at(-1-j))j++
  return {at:i,remove:before.slice(i,before.length-j),insert:after.slice(i,after.length-j)}
}
export function apply(s,e){
  if(e.kind!=='edit')return s
  if(!Number.isSafeInteger(e.at)||e.at<0||e.at>s.length||!str(e.insert)||!str(e.remove)||!s.startsWith(e.remove,e.at))throw Error('Invalid edit')
  return s.slice(0,e.at)+e.insert+s.slice(e.at+e.remove.length)
}
export function paste(events,value){
  if(events.some(e=>e.kind==='copy' && e.text===value))return 'move'
  return events.some(e=>e.kind==='edit' && e.remove===value)?'restore':'external'
}
export const replay = es=>es.reduce(apply,'')
export function timeline(es){
  let active=0
  const starts=[]
  const times=es.map(({time},i)=>{
    const gap=i?time-es[i-1].time:0
    if(!i||gap>=1800000)starts.push(i)
    else active+=gap
    return active
  })
  return {times,starts,active}
}
const encoder=new TextEncoder()
export async function hash(s){
  const a=await crypto.subtle.digest('SHA-256',encoder.encode(s))
  return Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('')
}
export const unpack = p=>p.blocks.flatMap(b=>b.events)
export async function seal(d){
  const {title,task,finalText,synthetic=false}=d
  const blocks=[...(d.prefix||[])]
  let previous=blocks.at(-1)?.hash||'origin'
  const append=async (events,snapshot)=>{
    const data={previous,events,snapshot}
    previous=await hash(JSON.stringify(data))
    blocks.push({...data,hash:previous})
  }
  for(let i=unpack({blocks}).length;i<d.events.length;i+=64)
    await append(d.events.slice(i,i+64),null)
  await append([],{title,task,synthetic,digest:await hash(finalText)})
  return {format:'DraftTrace/1',blocks,title,task,synthetic,finalText}
}
export async function verify(p){
  const {blocks,title,task,synthetic,finalText}=p
  if(p.format!=='DraftTrace/1'||!Array.isArray(blocks)||!blocks.length||!str(title)||!validTask(task)||!str(finalText)||typeof synthetic!=='boolean')throw Error('Invalid package')
  let previous='origin', chain=true, text='',time=0
  const events=[]
  for(const {hash:h,...data} of blocks){
    const {events:es,snapshot}=data
    if(!Array.isArray(es)||!str(h))throw Error('Invalid block')
    if(previous!==data.previous||h!==await hash(JSON.stringify(data)))chain=false
    previous=h
    for(const e of es){
      if(!Number.isSafeInteger(e.time)||e.time<time||e.time>8640000000000000)throw Error('Invalid time')
      time=e.time
      switch(e.kind){
        case 'edit':
          if(!['typed','move','external','restore'].includes(e.source))throw Error('Invalid source')
          if(e.source!=='typed'&&paste(events,e.insert)!==e.source)chain=false
          text=apply(text,e);break
        case 'copy':if(!str(e.text)||!text.includes(e.text))throw Error('Invalid copy');break
        case 'pin':if(!str(e.note)||!(e.paragraph===null||Number.isSafeInteger(e.paragraph)))throw Error('Invalid pin');break
        case 'declare':if(![e.note,e.tool,e.reply].every(str)||![0,1,2,3,4].includes(e.category))throw Error('Invalid declaration');break
        case 'resume':break
        default:throw Error('Invalid event')
      }
      events.push(e)
    }
    if(snapshot && (snapshot.digest!==await hash(text)||!validTask(snapshot.task)))chain=false
  }
  const expected={title,task,synthetic,digest:await hash(finalText)}
  const digest=JSON.stringify(blocks.at(-1).snapshot)===JSON.stringify(expected)
  return {events,text,chain,digest,ok:chain&&digest&&text===finalText}
}
export function resume(p,checked,now=Date.now()){
  if(!checked.ok)throw Error('Mismatch')
  return {title:p.title,task:p.task,synthetic:p.synthetic,prefix:p.blocks,finalText:p.finalText,
    events:[...checked.events,{kind:'resume',time:Math.max(now,checked.events.at(-1)?.time||0)}]}
}

function features(s){
  const tokens=s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\d]+/gu)||[]
  const chars=tokens.join(' '),grams=new Set(),freq=new Map()
  for(let i=0;i<=chars.length-4;i++)grams.add(chars.slice(i,i+4))
  for(const t of tokens)freq.set(t,(freq.get(t)||0)+1)
  return {freq,grams,norm:Math.sqrt([...freq.values()].reduce((n,x)=>n+x*x,0))}
}
export function align(a,b){
  const x=features(a),y=features(b)
  let overlap=0,dot=0
  for(const g of x.grams)if(y.grams.has(g))overlap++
  for(const [k,n] of x.freq)dot+=n*(y.freq.get(k)||0)
  const cosine=dot/(x.norm*y.norm||1),containment=overlap/(Math.min(x.grams.size,y.grams.size)||1)
  const jaccard=overlap/(x.grams.size+y.grams.size-overlap||1)
  const score=.4*cosine+.4*containment+.2*jaccard
  const level=overlap<12?0:score>=.78||containment>=.94?2:score>=.42?1:0
  return {level,cosine,containment,jaccard,score}
}
export const policy=(t,decl)=>Math.max(0,...decl.map(e=>t.rules[e.category]))
// Carry insertion IDs for surviving characters. A deletion leaves a left-biased
// marker that follows subsequent splices, even when one paste spans many lines.
export function analyze(text,events,task){
  const origins=[], edits=[], pins=[],decl=[],external=[],counts={typed:0,external:0,move:0,restore:0}
  events.forEach((e,i)=>{
    const entry={...e,i}
    if(e.kind==='declare')decl.push(entry)
    if(e.kind==='pin')pins.push(entry)
    if(e.kind!=='edit')return
    counts[e.source]+=e.insert.length
    if(e.source==='external')external.push(entry)
    const end=e.at+e.remove.length
    for(const marker of edits){
      if(marker.pos>e.at)marker.pos=marker.pos<=end?e.at:marker.pos+e.insert.length-e.remove.length
    }
    if(e.remove.length)edits.push({pos:e.at,i})
    origins.splice(e.at,e.remove.length)
    for(let j=0;j<e.insert.length;j+=8192)
      origins.splice(e.at+j,0,...Array(Math.min(8192,e.insert.length-j)).fill(i))
  })
  const rows=paragraphs(text).map(m=>{
    const chars=origins.slice(m.index,m.index+m[0].length),ids=new Set(chars)
    const sources=[...ids].map(i=>({...events[i],i})).sort((a,b)=>a.i-b.i)
    const pasted=sources.find(e=>e.source==='external')||sources.find(e=>e.source!=='typed')
    const revisions=edits.filter(e=>ids.has(e.i)||(e.pos>=m.index&&e.pos<=m.index+m[0].length))
    const later=pasted?chars.filter(i=>i>pasted.i).length:0
    const matches=decl.flatMap((e,k)=>e.reply.trim()?[{k,...align(m[0],e.reply)}]:[]).sort((a,b)=>b.score-a.score)
    const linked=[...new Set([...ids,...revisions.map(e=>e.i)])].sort((a,b)=>a-b)
    const first=linked[0],last=linked.at(-1)
    return {text:m[0],pasted,later,matches,revisions:revisions.length,first:{...events[first],i:first},last:{...events[last],i:last},n:linked.length}
  })
  return {...timeline(events),rows,pins,decl,counts,external:external.sort((a,b)=>b.insert.length-a.insert.length),
    status:policy(task,decl),wc:words(text),revised:rows.filter(r=>r.revisions).length,
    ratio:counts.external/(counts.external+counts.typed||1)}
}
