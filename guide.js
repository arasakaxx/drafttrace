export function reading(a,t){
  const notes=a.rows.map((r,i)=>{
    const p=r.pasted,m=r.matches.filter(x=>x.level)
    let line=p?.source==='external'?t('Came in through an external paste','包含外部貼上的文字')+
      (r.later>30?t(' and was substantially reworked.','，後來大幅修改。'):r.later?t(' with light edits afterward.','，後來略作修改。'):t(' with no later additions visible.','，未見後續新增文字。')):
      p?t(p.source==='move'?'Moved within this draft.':'Includes text restored after deletion.',p.source==='move'?'從本稿其他位置移入。':'包含刪除後還原的文字。'):
      r.revisions>1?t('Typed here and revised several times.','在此輸入，經過多次修改。'):r.revisions?t('Typed here with one revision.','在此輸入並修改一次。'):t('Typed here in a continuous passage.','在此連續輸入。')
    for(const x of m)line+=' '+t(x.level===2?'Closely matches':'Shares phrasing with',x.level===2?'高度符合':'部分措辭來自比對')+t(' disclosure ','揭露紀錄 ')+(x.k+1)+t('.','。')
    return line
  })
  const questions=[]
  for(const [i,row] of a.rows.entries()){
    if(row.pasted?.source==='external'&&!row.matches.some(x=>x.level)){
      questions.push(t(`Paragraph ${i+1} came in as a paste. Were those notes you drafted elsewhere?`,`第 ${i+1} 段有貼上的文字，是先在別處寫的筆記嗎？`));break
    }
  }
  if(a.pins.length){
    const p=a.pins[0].paragraph
    questions.push(p?t(`What helped you make the choice you pinned in paragraph ${p}?`,`第 ${p} 段反思中，什麼幫助你做出這個選擇？`):t('What led to the change in your reflection?','是什麼促成了你在反思中提到的改變？'))
  }
  if(a.decl.length)questions.push(a.status===2?t('How did you read the assignment policy, and what support would help next time?','你如何理解作業規範？下次需要什麼協助？'):t('Which suggestions did you keep, and which felt less like your own voice?','你保留了哪些建議？哪些不像你的語氣？'))
  questions.push(t('Which detail would you want a reader to notice first?','你最希望讀者先注意哪個細節？'),t('What might you try in another draft?','下一稿你想嘗試什麼？'))
  return {notes,questions:questions.slice(0,questions.length>3?3:2)}
}
