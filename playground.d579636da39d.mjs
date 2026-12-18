import {createFastko} from './fastko.2e40f837b69b.mjs';
export const modes=['morph','search','ner','dep'];
export const examples=[
 [['기차 여행','서울에서 기차를 탔다.'],['동사 활용','아이들이 학교에서 책을 읽었다.'],['형용사','오늘은 날씨가 좋다.'],['한영 혼합','Fastko v2로 한국어와 English를 분석합니다.'],['이모지','😀 서울에서 기차를 탔다.']],
 [['복합명사와 단위','유해성분 5µm / 3.5nm / 100MHz 겸영입무 웹튼'],['같은 길이','EUV 100 nm와 0.10 µm'],['브랜드','갤럭시 S25 울트라 배터리 수명'],['OCR 오독','임직원의 겸영입무 금지 규정 및 인기 웹튼 연재 공지']],
 [['투자 발표','삼성전자 이재용 회장이 12월 18일 오전 9시 서울에서 3조 원 투자를 발표했다.'],['출발 시각','서울에서 김민수가 3시에 출발했다.'],['주식 거래','김민수는 12월 18일 오전 9시 서울에서 삼성전자 주식 100주를 샀다.'],['팬 미팅','손흥민이 일요일 오후 3시 부산에서 팬 500명을 만났다.']],
 [['공급 관계','삼성이 어제 서울에서 TSMC에 부품을 공급했다.'],['신제품 공개','삼성전자가 오늘 서울에서 고객에게 신제품을 공개했다.'],['부정','교사가 학생을 만나지 않았다.'],['조건','검사가 끝나면 장비를 가동한다.']]
];
export const pairs=[
 ['역할 교환','삼성이 TSMC에 부품을 공급했다','TSMC가 삼성에 부품을 공급했다'],
 ['부정 전환','세정 후 결함이 검출됐다','세정 후 결함이 검출되지 않았다'],
 ['수치 변경','삼성이 5nm 반도체를 공급했다','삼성이 3nm 반도체를 공급했다'],
 ['어순만 변경','삼성이 TSMC에 부품을 공급했다','TSMC에 삼성이 부품을 공급했다']
];
const aliases='겸영입무=겸영업무, 웹튼=웹툰';
function edits(s,rules){
 const edits=[];
 for(const pair of rules.split(/[,，]/).filter(t=>t.trim())){
  const [src,term,more]=pair.split('=').map(t=>t.trim());
  if(!src||!term||more!==undefined||/\s/.test(src+term))throw Error('원문=별칭 형식으로 입력하세요.');
  for(let i=s.indexOf(src);i>=0;i=s.indexOf(src,i+src.length)){
   if(edits.length>=128)throw Error('별칭은 128개까지 허용합니다.');
   edits.push({start:i,end:i+src.length,term});
  }
 }
 return edits.sort((a,b)=>a.start-b.start);
}
export function analyze(w,m,s,rules=aliases){return [()=>w.analyze(s),()=>w.graph(s,edits(s,rules)),()=>w.ner(s),()=>w.dep(s)][m]()}
const $=id=>document.getElementById(id);
export const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function table(head,rows){return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+escape(x??'미측정')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
const types={PS:'인물',LC:'장소',OG:'기관',DT:'날짜',TI:'시간',QT:'수량'};
const kind=t=>Object.keys(types).indexOf(t);
function dependency(s,r){
 const width=Math.max(380,r.arcs.length*Math.max(115,...r.arcs.map(t=>(t.end-t.start)*16+30))),step=width/r.arcs.length;
 const pos=i=>step*(i+.5),height=Math.max(125,Math.max(...r.arcs.map((a,i)=>a.head?Math.abs(a.head-1-i):0))*29+44);
 const svg=r.arcs.map((a,i)=>{
  const x=pos(i),y=height,head=pos(a.head-1),top=y-24-Math.abs(a.head-1-i)*29,end=head+Math.sign(x-head)*Math.max(10,46-Math.abs(a.head-1-i)*7);
  const path='M'+x+' '+y+' V'+(top+12)+'Q'+x+' '+top+' '+(x+Math.sign(head-x)*12)+' '+top+'H'+(end+Math.sign(x-head)*12)+'Q'+end+' '+top+' '+end+' '+(top+12)+'V'+(y-5);
  const word=escape(s.slice(a.start,a.end)),target=a.head?r.arcs[a.head-1]:null;
  return '<g tabindex="0"><title>'+word+' → '+(target?escape(s.slice(target.start,target.end)):'ROOT')+' · '+escape(a.label)+'</title>'+(a.head?'<path d="'+path+'" fill="none" stroke="var(--blue)" stroke-width="1.6" marker-end="url(#arrow)"/><text x="'+(x+end)/2+'" y="'+(top-6)+'" font-size="12">'+escape(a.label)+'</text>':'<text x="'+(x+14)+'" y="'+(y-14)+'" font-size="11" font-weight="bold">ROOT</text>')+'<rect x="'+(x-step/2+4)+'" y="'+(y+5)+'" width="'+(step-8)+'" height="36" rx="8" fill="var(--soft)"/><text x="'+x+'" y="'+(y+29)+'" font-size="15">'+word+'</text></g>';
 }).join('');
 return '<div class="scroll tree-scroll"><svg class="tree" style="max-width:'+Math.max(550,width*1.12)+'px;min-width:'+width*.84+'px" viewBox="0 0 '+width+' '+(height+46)+'" text-anchor="middle"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--blue)"/></marker></defs>'+svg+'</svg></div>'+r.frames.map(f=>'<div class="frames"><b class="badge">'+escape(f.predicate)+'</b>'+['subject','object','recipient'].map((k,i)=>f[k]?'<span>'+['주어','목적어','수혜자'][i]+' · '+escape(s.slice(f[k].start,f[k].end))+'</span>':'').join('')+'<span>'+({unmarked:'시제 미표시',past:'과거',future:'미래'}[f.tense])+'</span><span>'+(f.negated?'부정':'긍정')+'</span>'+(f.conditional?'<span>조건</span>':'')+'</div>').join('');
}
function render(m,s,r){
 const list=r.tokens??r.arcs??r, word=t=>s.slice(t.start,t.end),range=t=>'['+t.start+', '+t.end+')';
 if(!list.length)return '<p>검출한 결과가 없습니다.</p>';
 if(m===3)return dependency(s,r);
 if(m===2){
  let at=0,h='';
  for(const t of list){h+=escape(s.slice(at,t.start))+'<mark class="c'+kind(t.type)+'">'+escape(word(t))+' <small>'+t.type+'</small></mark>';at=t.end}
  return '<div class="highlight">'+h+escape(s.slice(at))+'</div>'+table(['개체','유형','UTF-16 범위','모델 점수'],list.map(t=>[word(t),t.type+' · '+types[t.type],range(t),t.score]))+'<p class="hint">모델 점수는 양자화된 정수입니다. 확률로 해석할 수 없습니다.</p>';
 }
 const chips=list.map(t=>'<span class="token c'+(m?['Primary','Whole','Unit','Alias','Entity'].indexOf(t.role):Math.max(0,'NJVESX'.indexOf(t.tag[0])))+'">'+escape(t.term)+'<small>'+escape(m?t.role:t.tag)+'</small></span>').join('');
 return '<div class="tokens">'+chips+'</div>'+ (m?table(['표면형','색인어','역할','위치 → 끝','UTF-16 범위'],list.map(t=>[word(t),t.term,t.role,t.pos+' → '+(t.pos+t.posLen),range(t)])):table(['표면형','원형','품사','UTF-16 범위'],list.map(t=>[word(t),t.term,t.tag,range(t)])));
}
export async function playground(manifest,tabs){
 const started=performance.now();
 const files=await Promise.all(['nlp.wasm','open-ccbysa4.fkv2','open-ner.fkn1','open-dep.fkd1','search.fkv2'].map(async name=>{
  const f=manifest.files[name],r=await fetch('./'+f.path+'?v='+f.sha256.slice(0,16));
  if(!r.ok)throw Error(name+' HTTP '+r.status);
  const b=await r.arrayBuffer(),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
  if(sha!==f.sha256||b.byteLength!==f.raw)throw Error(name+' 무결성 검사 실패');
  return b;
 }));
 const w=await createFastko(files[0]);w.initNlp(...files.slice(1));
 const init=performance.now()-started;
 $('ready').textContent='WASM 준비 완료 · '+init.toFixed(1)+' ms';$('ready').dataset.ms=init;
 let m=0,timer;
 function run(){
  clearTimeout(timer);const s=$('input').value;
  $('result').dataset.raw='';$('latency').textContent='';
  try{
   if(!s.trim())throw Error('분석할 문장을 입력하세요.');
   if(m===3&&(s.trim().split(/\s+/).length>64||s.length>512))throw Error('트리 표시는 64어절, 512자 이내로 입력하세요.');
   const rules=$('rules')?.value,t=performance.now(),r=analyze(w,m,s,rules),dt=(performance.now()-t)*1000;
   $('latency').textContent=dt.toFixed(1)+' µs';
   $('result').innerHTML=render(m,s,r);$('result').dataset.raw=JSON.stringify(r);
  }catch(e){$('result').textContent=e.message}
 }
 const schedule=()=>{clearTimeout(timer);timer=setTimeout(run,220)};
 const compare=()=>{
  const el=$('signals');el.dataset.raw='';
  try{
   const a=$('left').value,b=$('right').value;
   if(!a.trim()||!b.trim())throw Error('두 문장이 필요합니다.');
   const r=w.conflict(a,b),labels={role_swap:'역할 교환',polarity_flip:'부정 전환',number_mismatch:'숫자 불일치',entity_mismatch:'개체 불일치'};
   const active=Object.keys(r.signals).filter(k=>r.signals[k]);
   el.innerHTML=active.map(k=>'<span class="badge c3">'+labels[k]+' · '+(k==='polarity_flip'?'negation':k)+'</span>').join(' ')||(r.comparable?'구조적 충돌이 검출되지 않았습니다.':'비교 가능한 서술어 쌍이 없습니다.');
   el.dataset.raw=JSON.stringify(r);
  }catch(e){el.textContent=e.message}
 };
 $('run').disabled=false;$('run').onclick=run;$('input').oninput=schedule;
 $('input').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();run()}};
 tabs('modes',['형태소 분석','검색 그래프','개체명 인식','구문과 모순 탐지'],i=>{
  m=i;$('outTitle').textContent=['형태소와 품사','색인 위치 그래프','개체명과 원문 범위','의존 트리와 서술어'][m];
  $('extra').innerHTML=m===1?'<p>합성 사전에서 기본어와 전체 단어, SI 단위 별칭을 함께 찾습니다. OCR 후보는 아래에 직접 지정합니다.</p><label>OCR 별칭<input id="rules" maxlength="200" value="'+aliases+'"></label>':'';
  if(m===1)$('rules').oninput=schedule;
  $('compare').innerHTML=m===3?'<h3>두 문장 비교</h3><p>서술어와 논항을 대조합니다. 구조적 충돌 신호만으로 사실 여부를 판정할 수 없습니다.</p><div class="pills" id="pairs"></div><input id="left" aria-label="첫 문장" maxlength="512"><input id="right" aria-label="둘째 문장" maxlength="512"><div class="row"><button id="check">비교 실행</button><div id="signals" aria-live="polite"></div></div>':'';
  if(m===3){
   tabs('pairs',pairs.map(x=>x[0]),j=>{[,$('left').value,$('right').value]=pairs[j];compare()});
   $('check').onclick=compare;$('left').oninput=$('right').oninput=compare;
  }
  tabs('examples',examples[m].map(e=>e[0]),j=>{$('input').value=examples[m][j][1];run()});
 });
 $('isolation').textContent='crossOriginIsolated = '+crossOriginIsolated+' · 모드별 첫 예문을 30회 예열 후 300회 측정합니다. JS 변환 포함, 화면 그리기 제외. 타이머 해상도보다 짧은 호출은 0으로 표시됩니다. 반복 입력의 단일 탭 결과입니다.';
 $('measure').disabled=false;$('measure').onclick=async()=>{
  $('measure').disabled=true;const rows=[];$('measurements').textContent='측정 중…';
  try{
   for(const [i,mode] of modes.entries()){
    await new Promise(requestAnimationFrame);
    const s=examples[i][0][1],times=[];
    for(let j=0;j<30;j++)analyze(w,i,s);
    const start=performance.now();
    for(let j=0;j<300;j++){const t=performance.now();analyze(w,i,s);times.push((performance.now()-t)*1000)}
    const rate=300000/(performance.now()-start);times.sort((a,b)=>a-b);
    rows.push([mode,Math.round(rate),times[149].toFixed(1),times[284].toFixed(1)]);
   }
   $('measurements').innerHTML=table(['모드','docs/s','p50 µs','p95 µs'],rows);
  }finally{$('measure').disabled=false}
 };
 document.body.dataset.ready='true';
}