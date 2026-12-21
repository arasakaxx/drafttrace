import {task,validTask,words,paragraphs,paste,delta,apply,seal,resume,verify,timeline,analyze} from './core.js'
import {reading} from './guide.js'
import samples from './samples.js'
import metrics from './metrics.js'
const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog'),files=$('#files')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const lang=new URLSearchParams(location.search).get('lang')
let zh=(['en','zh'].includes(lang)?lang:localStorage.lang)==='zh',dark=localStorage.theme==='dark'
const t=(a,b)=>zh?b:a
const paths={
 pen:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4M12 21h9',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 chart:'M4 20V4m0 16h17M9 16v-5m5 5V6m5 10V9',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 shield:'M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6',
 pin:'M7 3h10l-1 8 4 4H4l4-4zM12 15v7',
 file:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h4',
 upload:'M12 16V3m-6 6 6-6 6 6M4 15v5h16v-5',download:'M12 3v12m-6-6 6 6 6-6M4 16v5h16v-5',
 add:'M12 4v16M4 12h16',close:'M5 5l14 14M5 19 19 5',check:'M4 12l5 5L20 6',
 chat:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',play:'M6 3l14 9-14 9z',pause:'M8 4v16m8 0V4',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z',
 eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sort:'M8 4v16m-4-4 4 4 4-4M16 20V4l-4 4m4-4 4 4',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 alert:'M12 3L2 21h20zM12 9v4m0 3v1',next:'M6 5l8 7-8 7M18 5v14',prev:'M18 5l-8 7 8 7M6 5v14'
}
const icon=k=>k?`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`:''
const btn=(id,label,k='',cls='',attr='')=>`<button type="button" data-do="${id}" class="${cls}" ${attr}>${icon(k)}${label}</button>`
const small=(id,k,name)=>btn(id,'',k,'square',`aria-label="${name}" title="${name}"`)
const tag=(name,style='',k)=>`<span class="tag ${style}">${icon(k)}${name}</span>`
const opt=(list,v)=>list.map((x,i)=>`<option value="${i}" ${i===v?'selected':''}>${esc(x)}</option>`).join('')
const cats=()=>t(['Background Research','Outlining & Brainstorming','Grammar & Clarity Polish','Translation / ESL Phrasing','Draft Generation'],['背景研究','大綱與腦力激盪','文法與表達潤飾','翻譯／第二語言措辭','草稿生成'])
const rules=()=>t(['Allowed','Allowed with Disclosure','Not Allowed'],['允許','須揭露','不允許'])
const rating=n=>tag(t(['Within Policy','Declared as Required','Outside Policy — Discuss'],['符合規範','已依規範揭露','超出規範，請討論'])[n],n===2?'rust':'green')
const source=k=>({typed:t('Typed','輸入'),move:t('Internal Move','內部移動'),restore:t('Restored Deleted Text','還原刪除文字'),external:t('External Paste','外部貼上'),copy:t('Copied','複製'),declare:t('AI declaration','AI 揭露'),pin:t('Reflection pin','反思標記'),resume:t('Resumed','續寫')})[k]
const format=n=>String(n).padStart(2,'0')
const duration=ms=>[Math.floor(ms/3600000)||'',format(Math.floor(ms/60000)%60),format(Math.floor(ms/1000)%60)].filter(Boolean).join(':')
const stamp=e=>new Date(e.time).toISOString().slice(5,19).replace('T',' ')+' UTC'
const demo=()=>tag(t('Synthetic Demo Data','合成示範資料 · Synthetic Demo Data'),'gold')
const excerpt=s=>s.length<=64?s:s.slice(0,64).replace(/\s+\S*$/u,'')+'…'
const heading=(a,b)=>`<div class="eyebrow">${a}</div><h1>${b}</h1>`
const intro=()=>t('Load Sample Seminar Class (12 Essays)','載入示範班級（12 篇）')
const studio=()=>t('Student Studio','學生寫作室'),teacher=()=>t('Teacher Review','教師審閱'),evaluation=()=>t('Evaluation & Limits','評估與限制')
const pinTitle=()=>t('Revision Reflections','修改反思')
const scope=()=>t('Only replies the student chose to attach are compared. Overlap cannot identify undeclared AI use.','僅比對學生自願附上的回覆。文字重疊無法辨識未揭露的 AI 使用。')
const limits=()=>`<section class="limits"><h3>${t('What This Record Proves and Cannot Prove','這份紀錄能證明與無法證明的事')}</h3>${t('A match confirms that the exported blocks, replay and final text agree. Anyone with the file could rebuild an unsigned chain. Identity, actual time spent, transcription and work outside this editor cannot be verified. A paste may be the writer’s own notes.','驗證成功表示匯出區塊、回放與定稿一致。任何人都可重建未簽章的鏈，無法證明身分、實際投入時間、轉錄或編輯器外的活動。貼上內容也可能是自己的筆記。')}</section>`
let view='home',tab='guide',list=[],current,preview=false,sortKey='id',dir=1
let drafts=[],d,db,persisted=false,composing=false,noticeTimer,fileAction,ready=false
function notify(s){$('#notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',3500)}
function openDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('drafttrace',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('drafts',{keyPath:'id'})
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      db=req.result
      const all=db.transaction('drafts').objectStore('drafts').getAll()
      all.onsuccess=()=>{drafts=all.result.sort((a,b)=>b.saved-a.saved);d=drafts[0];resolve()}
      all.onerror=()=>reject(all.error)
    }
  })
}
function save(){
  if(!db)return notify(t('Storage unavailable. Export a backup.','無法儲存，請匯出備份。'))
  d.saved=Date.now()
  const tx=db.transaction('drafts','readwrite')
  tx.objectStore('drafts').put(d)
  if($('#save'))$('#save').textContent=t('Saving…','儲存中…')
  tx.oncomplete=()=>{if($('#save'))$('#save').textContent=t('Saved locally','已儲存於本機')}
  tx.onabort=()=>notify(t('Save failed. Export a backup.','儲存失敗，請匯出備份。'))
}
function create(data={}){
  d={title:'',events:[],finalText:'',task,...data,id:crypto.randomUUID()}
  drafts.unshift(d);save();go('studio')
}
function go(next){view=next;render();window.scrollTo(0,0)}
function render(){
  stop()
  localStorage.lang=document.documentElement.lang=zh?'zh':'en'
  document.documentElement.dataset.theme=localStorage.theme=dark?'dark':'light'
  $('header').innerHTML=`<div class="wrap bar"><button data-do="home" class="brand"><img alt="" src="./mark.svg">DraftTrace</button>
    <nav>${[['studio',studio(),'pen'],['teacher',teacher(),'book'],['eval',evaluation(),'chart']].map(([id,label,k])=>btn(id,label,k,(view==='detail'?preview?'studio':'teacher':view)===id?'selected':'')).join('')}</nav>
    <div class="tools"><div class="seg">${['EN','繁中'].map((v,i)=>btn('lang'+i,v,'',zh===!!i?'on':'')).join('')}</div>${small('theme',dark?'sun':'moon',t('Switch theme','切換主題'))}</div></div>`
  $('footer').innerHTML=`<div class="wrap spread"><span>${icon('lock')} ${t('On this device only','僅存於此裝置')} · ${ready?t('Offline ready','可離線使用'):t('Private by design','隱私優先')}</span><span>DraftTrace &nbsp; / &nbsp; ConstructEd 2026</span></div>`
  main.innerHTML=({home,studio:editor,teacher:overview,detail,eval:evaluate})[view]()
  if(view==='studio')wireEditor()
  if(view==='detail')wireReplay()
}
function home(){
  return `<section class="hero"><div><div class="eyebrow">ConstructEd 2026 &nbsp; / &nbsp; ${t('Writing portfolio','寫作歷程')}</div>
  <h1>${t('See the thinking<br><em>behind the writing.</em>','從字裡行間<br><em>看見思考歷程。</em>')}</h1>
  <p>${t('A finished essay leaves out the choices that shaped it. DraftTrace lets students share revisions, reflections and AI use on their own terms.','定稿很難呈現背後的取捨。DraftTrace 讓學生自主分享修改歷程、反思與 AI 使用紀錄。')}</p>
  <div class="actions">${btn('sample',intro()+' '+icon('arrow'),'','primary')}${btn('studio',t('Open Student Studio','開啟學生寫作室'),'pen')}</div>
  ${btn('eval',evaluation()+' '+icon('arrow'),'','link')}</div>
  <img src="./illustration.svg" alt=""></section>
  <div class="principles">${[[t('Student-owned','學生自主'),t('Write offline. Choose when to share.','離線寫作，自行選擇何時分享。'),'lock'],[t('Replayable','可回放'),t('Follow each edit in a sealed record.','逐步查看封存紀錄中的修改。'),'play'],[t('Conversation first','對話優先'),t('Ask about choices without scoring authorship.','理解取捨，不評分作者身分。'),'chat']].map(([k,v,i])=>`<div><i>${icon(i)}</i><div><h3>${k}</h3>${v}</div></div>`).join('')}</div>`
}
function card(task){
  return `<section class="box"><h3>${icon('shield')}${t('Assignment AI Policy','作業 AI 規範')}</h3><h4>${esc(task.title)}</h4>
    <p>${esc(task.prompt)}</p><small>${t('Due','截止')} · ${esc(task.due||'—')}</small>
    ${cats().map((x,i)=>`<div class="rule"><span>${x}</span>${tag(rules()[task.rules[i]],['green','gold','rust'][task.rules[i]])}</div>`).join('')}</section>`
}
function editor(){
  const pins=d.events.filter(e=>e.kind==='pin'),decl=d.events.filter(e=>e.kind==='declare')
  return `<div class="spread top"><div>${heading(t('Student / Write','學生／寫作'),studio())}${d.synthetic?demo():''}</div>
  <div class="actions">${btn('policyin',t('Start from policy','依規範開稿'),'file')}${btn('resume',t('Resume from export','從匯出檔續寫'),'upload')}${btn('new',t('New draft','新草稿'),'add')}</div></div>
  <div class="grid"><div class="stack"><section class="sheet">
    <div class="spread strip"><select id="draft" aria-label="${t('Drafts','草稿')}">${opt(drafts.map((x,i)=>(x.title||t('Untitled','未命名'))+' · '+(drafts.length-i)),drafts.indexOf(d))}</select>
    <small>${icon('check')} <span id="save">${db?t('Local draft','本機草稿'):t('Storage unavailable','無法儲存')}</span></small></div>
    <div class="writing"><input id="title" aria-label="${t('Essay title','文章標題')}" placeholder="${t('Essay title','文章標題')}" value="${esc(d.title)}">
    <textarea id="essay" aria-label="${t('Essay body','文章內容')}" placeholder="${t('Begin with something you noticed…','從你留意到的一件事開始…')}"></textarea></div>
    <div class="strip spread" id="stats"></div></section>
    <div class="actions">${btn('preview',t('Preview Teacher View','預覽教師畫面'),'eye')}${btn('txt',t('Plain text','純文字'),'file')}${btn('export',t('Export .drafttrace.json','匯出 .drafttrace.json'),'download','primary')}</div>
    <small>${persisted?t('Persistent storage granted.','已獲持久儲存權限。'):t('Browser storage can be cleared. Keep an exported backup.','瀏覽器資料可能被清除，請匯出備份。')} ${t('Exports include deleted text, reflections and attached replies.','匯出包含刪除的內容、反思與附上的回覆。')}</small></div>
    <aside class="stack"><section class="box peach"><h3>${icon('pin')}${pinTitle()}</h3>
    ${pins.length?pins.map(pinCard).join(''):`<p>${t('How has your thinking changed? Pin a choice to this moment.','想法如何改變？在此刻標記你的選擇。')}</p>`}
    ${btn('pin',t('Add reflection pin','新增反思標記'),'add','wide')}</section>
    <section class="box"><h3>${icon('chat')}${t('AI declarations','AI 使用揭露')}</h3>
    ${decl.map(e=>`<p><b>${esc(e.tool)}</b> · ${cats()[e.category]}<br>${esc(e.note)}</p>`).join('')}
    ${btn('declare',t('Declare AI use','揭露 AI 使用'),'add','wide')}</section>${card(d.task)}</aside></div>`
}
function pinCard(e){
  return `<blockquote><small>${e.paragraph?t('Paragraph ','段落 ')+e.paragraph+' · ':''}${stamp(e)}</small><div>“${esc(e.note)}”</div>${e.i!=null?jump(e.i):''}</blockquote>`
}
function record(e){
  d.events.push({...e,time:Math.max(Date.now(),d.events.at(-1)?.time||0)})
  d.finalText=apply(d.finalText,e);save()
  if(view==='studio')stats()
}
function stats(){
  const last=d.events.findLast(e=>e.kind==='edit'&&e.source!=='typed')
  $('#stats').innerHTML=`<span>${words(d.finalText)} ${t('words','字詞')} · ${[...d.finalText].length} ${t('characters','字元')}</span>${last?tag(source(last.source),'gold'):''}<span>${icon('clock')} ${duration(timeline(d.events).active)} ${t('active','活躍')}</span>`
}
function wireEditor(){
  const el=$('#essay')
  el.value=d.finalText;composing=false;stats()
  $('#draft').onchange=e=>{d=drafts[e.target.value];save();render()}
  $('#title').oninput=e=>{d.title=e.target.value;$('#draft').selectedOptions[0].textContent=d.title||t('Untitled','未命名');save()}
  const commit=()=>{if(el.value!==d.finalText)record({kind:'edit',source:'typed',...delta(d.finalText,el.value)})}
  el.oncompositionstart=()=>{composing=true}
  el.oncompositionend=()=>{composing=false;commit()}
  el.oninput=e=>{if(!composing&&!e.isComposing)commit()}
  el.oncopy=el.oncut=e=>{
    const text=el.value.slice(el.selectionStart,el.selectionEnd)
    if(text&&!composing)record({kind:'copy',text})
  }
  el.onpaste=e=>{
    if(composing)return
    e.preventDefault()
    const insert=e.clipboardData.getData('text/plain').replace(/\r\n?/g,'\n')
    if(!insert)return
    const at=el.selectionStart,remove=el.value.slice(at,el.selectionEnd)
    el.setRangeText(insert,at,el.selectionEnd,'end')
    record({kind:'edit',source:paste(d.events,insert),at,remove,insert})
  }
}
async function inspect(p,id){
  const check=await verify(p)
  return {p,id,...check,...analyze(check.text,check.events,p.task)}
}
function integrity(ok){
  return ok?tag(t('Verified','驗證成功'),'green','check'):tag(t('Mismatch','不一致'),'rust','alert')
}
const overviewTitle=()=>t('Class overview','班級總覽')
function overview(){
  const cols={id:'#',title:t('Essay','文章'),ok:t('Integrity','完整性'),wc:t('Words','字詞'),active:t('Active','活躍'),starts:t('Sessions','時段'),ratio:t('Typed / Ext.','輸入／外貼'),revised:t('Revised ¶','修改段落'),decl:t('AI declarations','AI 揭露'),pins:t('Pins','反思')}
  const val=(a,k)=>k==='title'?a.p.title:Array.isArray(a[k])?a[k].length:a[k]
  const rows=[...list].sort((a,b)=>dir*(sortKey==='title'?val(a,'title').localeCompare(val(b,'title')):val(a,sortKey)-val(b,sortKey)))
  return `<div class="spread top"><div>${heading(t('Teacher / Review','教師／審閱'),overviewTitle())}</div><div class="actions">
    ${btn('builder',t('Build assignment policy','建立作業規範'),'file')}${btn('import',t('Import essays','匯入文章'),'upload','primary')}</div></div>
    ${!list.length?`<div class="drop"><i>${icon('upload')}</i><h2>${t('Drop .drafttrace.json files here','拖放 .drafttrace.json 檔案至此')}</h2><p>${t('Files stay in this tab. Or explore a freshman writing seminar.','檔案僅留在此分頁。也可以探索大一寫作示範班。')}</p>${btn('sample',intro(),'book','primary')}</div>`:
    `<div class="summary">${[[list.length,t('Essays','篇文章'),'book'],[list.filter(a=>a.ok).length,t('Records verified','份驗證成功'),'shield'],[list.reduce((n,a)=>n+a.decl.length,0),t('AI declarations','筆 AI 揭露'),'chat'],[list.reduce((n,a)=>n+a.pins.length,0),t('Reflection pins','個反思標記'),'pin']].map(([n,v,k])=>`<div><i>${icon(k)}</i><strong>${n}</strong> ${v}</div>`).join('')}</div>
    <div class="spread sub"><div class="actions">${list.every(a=>a.p.synthetic)?demo():btn('sample',intro(),'book','link')} ${list.every(a=>a.p.task.title===list[0].p.task.title)?esc(list[0].p.task.title):''}</div>
    <small>${t('Select an essay to review · Drop files to add','選擇文章審閱 · 拖放檔案以新增')}</small></div>
    <div class="tablebox"><table><thead><tr>${Object.entries(cols).map(([k,v])=>`<th aria-sort="${k===sortKey?dir>0?'ascending':'descending':'none'}">${btn('sort:'+k,v+icon('sort'),'','link')}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(a=>{
      const ext=Math.round(a.ratio*100)
      const cells=[format(a.id),btn('row:'+a.id,esc(a.p.title)+(a.p.synthetic&&!list.every(x=>x.p.synthetic)?demo():''),'','link essayname'),integrity(a.ok),a.wc,duration(a.active),a.starts.length,`<div class="meter"><b style="width:${100-ext}%"></b></div>${100-ext} / ${ext}%`,a.revised+' / '+a.rows.length,a.decl.length+' '+(a.decl.length?rating(a.status):''),a.pins.length]
      return `<tr data-do="row:${a.id}">${cells.map((c,i)=>`<td data-label="${Object.values(cols)[i]}">${c}</td>`).join('')}</tr>`
    }).join('')}</tbody></table></div>
    <p class="caption">${t('Active time excludes gaps of 30 minutes or longer. Ratios count typed and externally pasted characters, including later deletions. Revised ¶ counts paragraphs linked to deletions or replacements.','活躍時間排除 30 分鐘以上間隔。比例採輸入與外貼字元，含後續刪除內容。修改段落計入與刪除或替換相關的段落。')}</p>`}
  ${limits()}`
}
const jump=i=>btn('jump:'+i,t('Jump to replay','跳至回放'),'play','link')
const levels=()=>t(['Below threshold','Moderate overlap','Close lexical match'],['低於門檻','部分措辭重疊','文字高度吻合'])
const scores=m=>`${t('Word cosine','詞頻餘弦')} ${m.cosine.toFixed(3)} · ${t('4-gram containment','四字元涵蓋率')} ${m.containment.toFixed(3)} · Jaccard ${m.jaccard.toFixed(3)}`
function guide(a){
  const {notes,questions}=reading(a,t)
  return `<div class="grid panel" id="guide"><div class="stack">
    <section class="box"><h2>${t("Colleague’s Reading Guide","同儕閱讀指南")}</h2>
    ${!a.revised&&a.wc?t('A linear record can include transcription from another source.','線性輸入也可能是從其他來源轉錄。'):''}
    ${notes.map((line,i)=>{
      const r=a.rows[i],m=r.pasted||r.last
      return `<article><b class="number">${format(i+1)}</b><div><div>${line}</div><div class="excerpt">“${esc(excerpt(r.text))}”</div>
        <details><summary>${t('Show exact evidence','顯示具體紀錄')}</summary>
        ${words(r.text)} ${t('words','字詞')} · ${r.text.length} ${t('characters','字元')} · ${r.n} ${t('linked edits','相關編輯')} · ${r.revisions} ${t('revisions','修改')}<br>
        ${stamp(r.first)} – ${stamp(r.last)}<br>${r.matches.map(x=>'#'+(x.k+1)+' '+scores(x)).join('<br>')}
        <p>${esc(r.text)}</p>${jump(m.i)}</details></div></article>`
    }).join('')||t('No paragraphs yet.','尚無段落。')}</section>
    <section class="box mint"><h2>${t('Questions for a 2-Minute Check-In','兩分鐘交流提問')}</h2><ol>${questions.map(q=>'<li>'+q+'</li>').join('')}</ol></section>
    </div><aside class="stack">
    <section class="box peach"><h3>${icon('pin')}${pinTitle()} · ${a.pins.length}</h3>${a.pins.map(pinCard).join('')||t('No pins recorded.','尚無標記。')}</section>
    <section class="box"><h3>${icon('chat')}${t('Disclosure Alignment','揭露內容比對')}</h3>
    ${a.decl.length?rating(a.status):t('No declarations recorded.','沒有揭露紀錄。')}
    ${a.decl.map((e,k)=>`<h4>#${k+1} · ${esc(e.tool)}</h4>${cats()[e.category]} · ${rules()[a.p.task.rules[e.category]]}
    <p>${esc(e.note)}</p>${e.reply?`<details><summary>${t('Attached reply','附加回覆')}</summary>${esc(e.reply)}</details>`+(
    a.rows.flatMap((r,i)=>r.matches.filter(x=>x.k===k&&x.level).map(x=>`<div class="match">${t('Paragraph','段落')} ${i+1} · ${levels()[x.level]}<small>${scores(x)}</small></div>`)).join('')||`<p>${levels()[0]}</p>`):''}${jump(e.i)}`).join('')}
    <p class="caption">${scope()}</p></section>
    <section class="box"><h3>${icon('file')}${t('Largest External Pastes','外部貼上（由大到小）')}</h3>
    ${a.external.map(e=>`<details><summary>${words(e.insert)} ${t('words','字詞')} · ${stamp(e)}</summary>${esc(e.insert)}<br>${jump(e.i)}</details>`).join('')||t('None recorded.','沒有紀錄。')}
    <p class="caption">${source('move')} · ${a.counts.move} &nbsp; ${source('restore')} · ${a.counts.restore} ${t('characters','字元')}</p></section></aside></div>`
}
function detail(){
  const a=current
  const mismatch=delta(a.text,a.p.finalText)
  while(!a.ok&&mismatch.at>0&&/\p{L}/u.test(a.text[mismatch.at-1])){
    const ch=a.text[--mismatch.at]
    mismatch.insert=ch+mismatch.insert
    mismatch.remove=ch+mismatch.remove
  }
  while(/\p{L}/u.test(a.text[mismatch.at+mismatch.remove.length]||'')){
    const ch=a.text[mismatch.at+mismatch.remove.length]
    mismatch.insert+=ch
    mismatch.remove+=ch
  }
  const context=esc(a.text.slice(Math.max(0,mismatch.at-35),mismatch.at))
  const tail=esc(a.text.slice(mismatch.at+mismatch.remove.length,mismatch.at+mismatch.remove.length+35))
  return `<div class="spread sub">${btn(preview?'studio':'teacher',preview?studio():overviewTitle(),'back','link')}${btn('print',t('Print / Save PDF','列印／儲存 PDF'),'print')}</div>
    <div class="actions">${a.p.synthetic?demo():''}${integrity(a.ok)}<small>SHA-256 + ${t('exact replay','精確回放')}</small></div>
    <h1 class="title">${esc(a.p.title||t('Untitled','未命名'))}</h1>
    <div class="facts">${a.wc} ${t('words','字詞')} <span>·</span> ${duration(a.active)} ${t('active','活躍')} <span>·</span> ${a.starts.length} ${t('sessions','時段')} <span>·</span> ${a.events.length} ${t('events','事件')} <span>·</span> ${esc(a.p.task.title)}</div>
    ${a.ok?'':`<section class="box peach"><h3>${t('Integrity Check Mismatch','完整性驗證不一致')}</h3>${t('Guide based on replay. Chain','指南依據回放。雜湊鏈')} ${integrity(a.chain)} · ${t('Final snapshot','定稿快照')} ${integrity(a.digest)}
    ${a.text!==a.p.finalText?`<p>${t('Replayed','回放')} · …${context}<del>${esc(mismatch.remove)}</del>${tail}…</p><p>${t('Submitted','提交')} · …${context}<ins>${esc(mismatch.insert)}</ins>${tail}…</p>`:''}</section>`}
    ${preview?`<div class="actions">${btn('pin',t('Pin a reflection to the current draft','在目前草稿新增反思'),'pin','previewpin')}${btn('sendteacher',t('Add to Teacher Review','加入教師審閱清單'),'book','primary')}</div>`:''}
    <nav class="tabs">${[['guide',t('Reading guide','閱讀指南'),'book'],['replay',t('Timeline & replay','時間軸與回放'),'play'],['final',t('Essay & policy','文章與規範'),'file']].map(([k,v,i])=>btn('tab:'+k,v,i,tab===k?'active':'')).join('')}</nav>
    ${guide(a)}${replayPanel(a)}
    <div class="grid panel" id="final"><section class="box prose">${esc(a.p.finalText)}</section>${card(a.p.task)}</div>${limits()}`
}
let cursor=0,wall=false,speed=16,playing=0,position=0,frames=[]
function stop(){cancelAnimationFrame(playing);playing=0}
function replayPanel(a){
  if(!a.events.length)return `<div class="panel" id="replay">${t('Write to start recording.','開始寫作即可記錄。')}</div>`
  const kinds=['typed','external','move','restore','declare','pin']
  return `<section class="box panel" id="replay">
    <div class="spread"><h2>${t('Writing timeline','寫作時間軸')}</h2><div class="seg">${btn('active',t('Active Writing Time','活躍寫作時間'),'',wall?'':'on')}${btn('wall',t('Wall-Clock Time','實際時間'),'',wall?'on':'')}</div></div>
    <div class="legend">${kinds.map(k=>`<span><b class="${k}"></b>${source(k)}</span>`).join('')}<span>┊ ${t('Session start','時段開始')}</span></div>
    <div id="chart"></div><input type="range" min="0" max="100000" id="scrub" aria-label="${t('Replay position','回放位置')}">
    <div class="spread controls"><div class="actions">${btn('play',t('Play','播放'),'play','primary')}<select aria-label="${t('Speed','速度')}" id="speed">${[1,4,16,64].map(n=>`<option value="${n}" ${n===speed?'selected':''}>${n}×</option>`).join('')}</select><small id="progress"></small></div>
    <div class="actions">${small('prev','prev',t('Previous','上一個'))}<select aria-label="${t('Jump by','跳轉依據')}" id="kind">${opt(t(['Paste','Declaration','Reflection pin','Session start','Edit'],['貼上','揭露','反思標記','時段開始','編輯']),0)}</select>${small('next','next',t('Next','下一個'))}</div></div>
    <div class="grid stage"><div class="prose" id="frame"></div><aside><div id="event"></div><h3>${t('Milestones','歷程重點')}</h3><div class="milestones">${a.events.map((e,i)=>{
      const k=e.source||e.kind
      return ['pin','declare','external','move','restore'].includes(k)||a.starts.includes(i)?btn('jump:'+i,`<b class="${k}"></b>${source(k)} · ${duration(a.times[i])}`,k==='pin'?'pin':'','link'):''}).join('')}</div></aside></div></section>`
}
const axis=i=>wall?current.events[i].time-current.events[0].time:current.times[i]
const total=()=>axis(current.events.length-1)||1
function wireReplay(){
  document.querySelectorAll('.panel').forEach(el=>el.hidden=el.id!==tab)
  if(!$('#scrub'))return
  const {events,starts}=current
  const marks=[],lines=[]
  frames=[];let s='',colors=''
  events.forEach((e,i)=>{
    if(i%100===0)frames.push({s,colors})
    colors=paint(colors,e)
    s=apply(s,e)
    const x=axis(i)/total()*996+2
    if(starts.includes(i))lines.push(`<path stroke="currentColor" stroke-dasharray="4 3" d="M${x} 0v90"/>`)
    const k=e.source||e.kind
    if(k==='pin'||k==='declare')lines.push(`<circle class="${k}" cx="${x}" cy="${k==='pin'?9:24}" r="6"/>`)
    else if(e.kind==='edit'){
      const h=8+Math.min(48,Math.sqrt(e.insert.length+e.remove.length)*7)
      marks.push(`<rect class="${k}" x="${x}" y="${88-h}" width="${k==='typed'?1.6:5}" height="${h}"/>`)
    }
  })
  $('#chart').innerHTML=`<svg viewBox="0 0 1000 92" preserveAspectRatio="none">${marks.join('')+lines.join('')}<path id="needle" stroke="currentColor" stroke-width="2" d="M0 0v92"/></svg>`
  $('#speed').onchange=e=>speed=+e.target.value
  $('#scrub').oninput=e=>{stop();seek(+e.target.value*total()/100000)}
  show(cursor)
}
function seek(ms){
  let l=0,r=current.events.length
  while(l<r){const mid=(l+r)>>1;if(axis(mid)<=ms)l=mid+1;else r=mid}
  show(Math.max(0,l-1),ms)
}
const palette=['typed','move','external','restore']
function paint(colors,e){
  if(e.kind!=='edit')return colors
  return colors.slice(0,e.at)+String(palette.indexOf(e.source)).repeat(e.insert.length)+colors.slice(e.at+e.remove.length)
}
function show(i,ms=axis(i)){
  cursor=i;position=ms
  const {events}=current,e=events[i],k=e.source||e.kind
  $('#scrub').value=ms/total()*100000
  $('#needle').setAttribute('transform',`translate(${2+996*ms/total()})`)
  $('#progress').textContent=duration(ms)+' / '+duration(total())+' · '+(i+1)+'/'+events.length
  $('[data-do="play"]').innerHTML=playing?icon('pause')+t('Pause','暫停'):icon('play')+t('Play','播放')
  const start=Math.floor(i/100)
  let {s,colors}=frames[start]
  for(let j=start*100;j<=i;j++){
    s=apply(s,events[j])
    colors=paint(colors,events[j])
  }
  const para=k==='pin'&&e.paragraph?paragraphs(s)[e.paragraph-1]:null
  const at=para?.index??(e.kind==='edit'?e.at:s.length)
  const end=at+(para?.[0].length??e.insert?.length??0)
  let html=''
  for(let j=0;j<s.length;){
    let next=j+1
    while(next<s.length&&next!==at&&next!==end&&colors[next]===colors[j])next++
    const active=j>=at&&j<end
    const text=esc(s.slice(j,next))
    html+=j===at?'<span id="focus"></span>':''
    html+=colors[j]==='0'&&!active?text:`<mark class="${palette[+colors[j]]} ${active?'focus':''}">${text}</mark>`
    j=next
  }
  $('#frame').innerHTML=html
  if(tab==='replay')$('#frame').scrollTop=($('#focus')?.offsetTop??$('#frame').scrollHeight)-100
  $('#event').innerHTML=`<section class="box ${k==='pin'?'peach':'mint'}"><small>${stamp(e)}</small><h3>${source(k)}</h3>${esc(e.note||e.text||'')}${e.kind==='edit'?`+${e.insert.length} / −${e.remove.length} ${t('characters','字元')}`:''}</section>`
}
function togglePlay(){
  if(playing){stop();show(cursor,position);return}
  if(cursor===current.events.length-1)show(0)
  let last=performance.now()
  function tick(now){
    const next=position+(now-last)*speed;last=now
    if(next>=total()){stop();show(current.events.length-1);return}
    seek(next);playing=requestAnimationFrame(tick)
  }
  playing=requestAnimationFrame(tick)
}
function evaluate(){
  const labels=t(['Precision','Recall','F1 score','Control false positives'],['精確率','召回率','F1 分數','對照組誤報率'])
  const groups=t(['Verbatim quote','Light edit / grammar','Moderate paraphrase','Conceptual rewrite','Same-topic controls'],['原文引用','輕微修改／文法','中度改寫','完整概念改寫','同題對照組'])
  return `<div class="top">${heading(t('Evidence / Method','證據／方法'),evaluation())}<p>${scope()}</p></div>
    <section class="benchmark"><div class="spread"><h2>${t('Disclosure alignment','揭露內容比對')}</h2>${tag(t('Frozen test · 32 paragraphs','凍結測試 · 32 段'),'gold')}</div>
      <div class="quad">${metrics.values.map((x,i)=>`<div><strong>${x}</strong>${labels[i]}</div>`).join('')}</div></section>
    <div class="grid balanced"><div class="stack"><section class="box"><h2>${t('Which passages matched?','哪些段落相符？')}</h2>
    ${Object.values(metrics.groups).map(([x,n],i)=>`<div class="result"><span>${groups[i]}</span><div class="meter"><b style="width:${100*x/n}%"></b></div>${x} / ${n}</div>`).join('')}
    <p>${t('64 synthetic English and ESL paragraphs across 16 essays. Odd essays form the tuning set. Even essays are held out. All four reuse categories count as positives, including complete rewrites. Controls simulate independent writing.','16 篇英語與第二語言合成文章共 64 段。奇數篇供調整，偶數篇保留測試。含完整改寫的四種沿用皆視為正例。對照組模擬獨立寫作。')}</p>
    <details><summary>${t('Scoring method','計算方式')}</summary>${t('Normalized lowercase words and character 4-grams. 40% word cosine, 40% containment, 20% Jaccard. At least 12 shared shingles. Moderate ≥ 0.42, close ≥ 0.78 or containment ≥ 0.94. Reproduce with npm run eval.','小寫正規化後，詞頻餘弦 40%、四字元涵蓋率 40%、Jaccard 20%。至少共用 12 組。中度 ≥ 0.42，高度 ≥ 0.78 或涵蓋率 ≥ 0.94。執行 npm run eval 重現。')}</details></section>
    <section class="box"><h2>${t('Why process matters','為何重視歷程')}</h2>
    <p>${t('HEPI’s 2025 Student Generative AI Survey of 1,041 UK undergraduates found 92% used AI tools and 88% used generative AI for assessments, up from 53% in 2024.','HEPI 2025 年生成式 AI 調查涵蓋 1,041 位英國大學生，92% 使用 AI 工具，88% 用生成式 AI 完成評量，2024 年為 53%。')}</p>
    <p>${t('Across seven detectors, an average 61.22% of 91 human-written TOEFL essays were misclassified as generated. Limited lexical variety can lower perplexity, putting multilingual writers at a disadvantage.','七款偵測器對 91 篇人工撰寫的托福文章平均誤判率達 61.22%。較有限的詞彙變化會降低困惑度，對多語寫作者不利。')}</p>
    <small>Liang, Yuksekgonul, Mao, Wu & Zou (2023). GPT detectors are biased against non-native English writers. Patterns 4(7). DOI 10.1016/j.patter.2023.100779</small></section></div>
    <div class="stack"><section class="box peach"><h2>${t('Where the method stops','方法限制')}</h2>
    ${t('The comparison missed all six complete rewrites. A translation or a change of vocabulary can remove every shared phrase. Eight controls are far too few to estimate classroom error rates.','六個完整改寫皆未命中。翻譯或替換用詞可能消除所有相同詞組。八個對照樣本不足以推估教室中的錯誤率。')}</section>
    <section class="box"><h2>${t('Replay & integrity','回放與完整性')}</h2><h3>125,000 / 125,000</h3>
    ${t('Exact intermediate states across 5,000 seeded sequences. Single-character changes to block fields were detected in the test fixture.','5,000 組固定種子的序列中間狀態皆完整重現。測試資料各區塊欄位的單字元改動皆被偵測。')}${limits()}</section>
    <section class="box"><h2>${t('Classroom pilot plan','課堂試行計畫')}</h2>${t('Invite two seminars to opt in for one assignment with an equal paper alternative. Compare teacher review time and students’ reported comfort by language background. Collect anonymous feedback, keep drafts with writers and revise questions before a second round.','邀請兩班自願試用一次作業，提供同等的紙本選擇。按語言背景比較審閱時間與學生感受。匿名收集回饋，稿件由作者保管，第二輪前調整問題。')}</section></div></div>
    <section class="limits"><h3>${t('Prior work & AI collaboration','前作與 AI 協作')}</h3>${t('DraftTrace builds on the student author’s Mandarin-only Xiezhi (寫跡), Runner-Up at Taiwan’s IdeaX 2026 challenge. Re-architected for ConstructEd 2026 with a bilingual interface, Revision Reflection Pins, 12 English and ESL seminar essays and a held-out English benchmark. Specified and reviewed in real browsers by Gemini (REVIEW-1.md); implemented and tested by OpenAI Codex (gpt-6.3-astra).','本作延續學生作者的純中文原型寫跡（台灣 IdeaX 2026 亞軍）。為 ConstructEd 2026 重新設計雙語介面、修改反思標記、12 篇英語與第二語言課堂範文及英文保留測試。由 Gemini 撰寫規格與實機瀏覽器審查（REVIEW-1.md），OpenAI Codex（gpt-6.3-astra）協作實作與測試。')}</section>`
}
function download(name,content){
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:name.endsWith('txt')?'text/plain':'application/json'}))
  a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function modal(mode){
  const area=(name,label,optional=false,value='')=>`<label>${label}<textarea rows="3" name="${name}" ${optional?'':'required'}>${esc(value)}</textarea></label>`
  const input=(name,label,value='')=>`<label>${label}<input name="${name}" required value="${esc(value)}"></label>`
  const [title,body,submitLabel]=mode==='builder'?[t('Assignment policy builder','建立作業規範'),input('title',t('Assignment title','作業名稱'),task.title)+area('prompt',t('Prompt','題目'),false,task.prompt)+`<label>${t('Due date','截止日期')}<input name="due" type="date" required value="${task.due}"></label>`+cats().map((c,i)=>`<label class="rule">${c}<select name="r${i}">${opt(rules(),task.rules[i])}</select></label>`).join(''),t('Download policy','下載規範')]:
    mode==='pin'?[t('How My Thinking Changed','我的想法如何改變'),`<label>${t('Paragraph reference (optional)','段落（選填）')}<select name="paragraph"><option value="">—</option>${paragraphs(d.finalText).map((m,i)=>`<option value="${i+1}">${i+1}. ${esc(m[0].slice(0,40))}…</option>`).join('')}</select></label>`+area('note',t('What changed, and why?','改變了什麼？為什麼？')),t('Save reflection','儲存反思')]:
    [t('Declare AI use','揭露 AI 使用'),input('tool',t('Tool name','工具名稱'))+`<label>${t('Category','類別')}<select name="category">${opt(cats(),0)}</select></label><div id="rule"></div>`+area('note',t('How did you use or adapt it?','如何運用或調整？'))+area('reply',t('Paste the AI reply (optional, shared on export)','貼上 AI 回覆（選填，匯出時會分享）'),true),t('Save declaration','儲存揭露')]
  dialog.innerHTML=`<form><div class="spread"><h2>${title}</h2>${small('close','close',t('Close','關閉'))}</div>${body}<button class="primary wide">${submitLabel}</button></form>`
  const form=$('form')
  if(mode==='declare'){
    const update=()=>{const n=d.task.rules[form.elements.category.value];$('#rule').innerHTML=tag(rules()[n],['green','gold','rust'][n])}
    form.elements.category.onchange=update;update()
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const f=Object.fromEntries(new FormData(form))
    if(mode==='builder')download('assignment.drafttrace-task.json',JSON.stringify({title:f.title,prompt:f.prompt,due:f.due,rules:cats().map((_,i)=>+f['r'+i])}))
    else{
      if(!f.note.trim()||mode==='declare'&&!f.tool.trim()){
        const el=form.elements[!f.note.trim()?'note':'tool']
        el.setCustomValidity(t('Please enter text.','請輸入文字。'));el.reportValidity()
        el.oninput=()=>el.setCustomValidity('')
        return
      }
      record(mode==='pin'?{kind:'pin',paragraph:+f.paragraph||null,note:f.note}:{kind:'declare',...f,category:+f.category})
      if(view==='detail')action('preview')
      else render()
    }
    dialog.close()
  }
  dialog.showModal()
}
async function loadFiles(input,mode){
  let failed=0,added=[]
  for(const file of input){
    try{
      if(file.size>20000000)throw Error()
      const p=JSON.parse(await file.text())
      if(mode==='policyin'){if(!validTask(p))throw Error();create({task:p})}
      else if(mode==='resume')create(resume(p,await verify(p)))
      else added.push(await inspect(p,list.length+added.length+1))
    }catch{failed++}
  }
  if(added.length){
    list.push(...added);preview=false
    if(added.length===1)openReview(added[0]);else go('teacher')
  }
  if(failed)notify(failed+t(' file(s) could not be opened. Check format, integrity and 20 MB limit.',' 個檔案無法開啟。請確認格式、完整性及 20 MB 限制。'))
}
function openReview(a){
  current=a;tab='guide';cursor=0;wall=false;go('detail')
}
async function action(id){
  const [key,arg]=id.split(':')
  switch(key){
    case 'home':case 'teacher':case 'eval':go(key);break
    case 'studio':
      if(!persisted&&navigator.storage?.persist)navigator.storage.persist().then(v=>{persisted=v}).catch(()=>{})
      if(!d)create();else go('studio');break
    case 'lang0':case 'lang1':
      zh=key==='lang1'
      if(lang)history.replaceState(null,'',location.pathname+'?lang='+(zh?'zh':'en'))
      render();break
    case 'theme':dark=!dark;render();break
    case 'new':create();break
    case 'pin':case 'declare':case 'builder':modal(key);break
    case 'close':dialog.close();break
    case 'export':{const stem=(d.title||'').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'essay';download(stem+'.drafttrace.json',JSON.stringify(await seal(structuredClone(d))));break}
    case 'txt':{const stem=(d.title||'').trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'essay';download(stem+'.txt',d.title+'\n\n'+d.finalText);break}
    case 'sendteacher':{
      const pkg=await seal(structuredClone(d))
      list.push(await inspect(pkg,list.length+1))
      preview=false;go('teacher');break
    }
    case 'import':case 'resume':case 'policyin':fileAction=key;files.multiple=key==='import';files.value='';files.click();break
    case 'preview':preview=true;openReview(await inspect(await seal(structuredClone(d)),0));break
    case 'sample':{
      const others=list.filter(a=>!a.bundled)
      list=await Promise.all(samples.map(async(p,i)=>({...await inspect(p,i+1),bundled:true})))
      for(const a of others)list.push({...a,id:list.length+1})
      sortKey='id';dir=1;go('teacher');break
    }
    case 'sort':dir=arg===sortKey?-dir:1;sortKey=arg;render();break
    case 'row':preview=false;openReview(list.find(a=>a.id===+arg));break
    case 'print':window.print();break
    case 'tab':tab=arg;render();break
    case 'jump':cursor=+arg;tab='replay';render();$('.tabs').scrollIntoView();break
    case 'active':case 'wall':wall=key==='wall';render();break
    case 'play':togglePlay();break
    case 'prev':case 'next':{
      const k=+$('#kind').value
      const valid=current.events.flatMap((e,i)=>[e.kind==='edit'&&e.source!=='typed',e.kind==='declare',e.kind==='pin',current.starts.includes(i),e.kind==='edit'][k]?[i]:[])
      if(!valid.length)return notify(t('No matching events','無相符事件'))
      stop();show(key==='next'?valid.find(i=>i>cursor)??valid[0]:valid.findLast(i=>i<cursor)??valid.at(-1));break
    }
  }
}
files.onchange=()=>loadFiles([...files.files],fileAction)
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]')
  if(el)action(el.dataset.do).catch(()=>notify(t('Unable to finish. Please check local storage.','無法完成，請確認本機儲存空間。')))
})
document.ondragover=e=>{if(['teacher','detail'].includes(view))e.preventDefault()}
document.ondrop=e=>{if(['teacher','detail'].includes(view)){e.preventDefault();loadFiles([...e.dataTransfer.files],'import')}}
let closed=[]
window.onbeforeprint=()=>{closed=[...document.querySelectorAll('details:not([open])')];closed.forEach(x=>x.open=true)}
window.onafterprint=()=>closed.forEach(x=>x.open=false)
await openDB().catch(()=>{})
persisted=await navigator.storage?.persisted?.().catch(()=>false)
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  ready=true
  $('footer .spread span').innerHTML=icon('lock')+' '+t('On this device only · Offline ready','僅存於此裝置 · 可離線使用')
}).catch(()=>{})
