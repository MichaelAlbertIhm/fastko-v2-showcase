import {table,escape} from './playground.mjs';
const $=id=>document.getElementById(id);
const colors=['var(--blue)','var(--green)','var(--violet)','var(--orange)','#8c9ab4','#689ed8'];
const num=x=>x==null?'미측정':x.toLocaleString('en-US',{maximumFractionDigits:5});
const btn=(options,current)=>'<select id="metric" aria-label="비교 지표">'+options.map((o,i)=>'<option value="'+i+'" '+(i===current?'selected':'')+'>'+o+'</option>').join('')+'</select>';
const card=(h,val,p)=>'<div><b>'+h+'</b><strong>'+val+'</strong><p>'+p+'</p></div>';
const hint=t=>'<p class="note">'+t+'</p>';
const svg=(w,h,content,title)=>'<svg class="plot" viewBox="0 0 '+w+' '+h+'" aria-label="'+title+'">'+content+'</svg>';
const label=(x,y,s,anchor='start')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+escape(s)+'</text>';
const group=(desc,child)=>'<g tabindex="0" data-tip="'+escape(desc)+'" aria-label="'+escape(desc)+'">'+child+'</g>';
const title=(h,control)=>'<div class="row"><h3>'+h+'</h3>'+control+'</div>';
const legend=(names,off)=>'<div class="legend">'+names.map((s,i)=>'<button data-series="'+i+'" aria-pressed="'+!off.has(i)+'"><i style="background:'+colors[i]+'"></i>'+s+'</button>').join('')+'</div>';
function bars(w,rows,unit,single=false){
 const h=w<550?50:46,left=w<550?2:165,top=w<550?28:15,pw=w-left-76;
 const max=Math.max(...rows.map(r=>r[1]||0),.001);
 return svg(w,h*rows.length+4,rows.map(([name,v],i)=>{
  const y=i*h+top,bar=v==null?0:pw*v/max;
  return group(name+' · '+num(v)+(v==null?'':' '+unit),label(1,w<550?y-8:y+12,name)+'<rect x="'+left+'" y="'+y+'" width="'+pw+'" height="15" rx="5" fill="var(--tint)"/><rect x="'+left+'" y="'+y+'" width="'+bar+'" height="15" rx="5" fill="'+colors[single?0:i%colors.length]+'"/>'+label(w-2,y+12,num(v),'end'))
 }).join(''),unit)
}
function lines(w,data,off,unit){
 const h=270,span=w-66,xx=i=>43+i*span/3,yy=v=>225-v*2.05;
 let s=[0,25,50,75,100].map(n=>label(30,yy(n)+4,n,'end')+'<path stroke="var(--line)" d="M40 '+yy(n)+'H'+(w-15)+'"/>').join('');
 s+=[1,4,8,12].map((n,i)=>label(xx(i),249,n+'T','middle')).join('');
 Object.entries(data).forEach(([k,v],j)=>{
  if(off.has(j))return;
  s+='<polyline points="'+v.map((r,i)=>xx(i)+','+yy(r[1])).join(' ')+'" stroke="'+colors[j]+'" fill="none" stroke-width="3" stroke-linejoin="round"/>';
  s+=v.map(([t,y],i)=>group(k+' · '+t+'T · '+y+' '+unit,'<circle cx="'+xx(i)+'" cy="'+yy(y)+'" r="5" fill="'+colors[j]+'" stroke="var(--paper)" stroke-width="2"/>')).join('')
 });
 return svg(w,h,s,unit)
}
const arenaViews=['전체 외부 엔진','Python 비교','Rust 네이티브','풀스택 NLP'];
const fmt=(x,n=2)=>x==null?'—':x.toLocaleString('en-US',{maximumFractionDigits:n});
const controls=(key,labels,active)=>'<div class="pills arena">'+labels.map((s,i)=>'<button data-'+key+'="'+i+'" aria-pressed="'+(i===active)+'">'+s+'</button>').join('')+'</div>';
const common={docs:'처리량 · docs/s',p95:'문서당 p95 지연 · µs',rss:'메모리 RSS · MiB',mb:'모델 크기 · MB'};
const morph={docs:common.docs,ud:'UD-Kaist 형태소 F1 · %',klue:'KLUE-DP 형태소 F1 · %',coarse:'대분류 품사 F1 · %',p95:common.p95,load:'초기 로드 · ms',rss:common.rss,mb:'패키지/모델 크기 · MB'};
const irMetrics={ndcg:'검색 정확도 nDCG@10',recall:'재현율 Recall@100',mrr:'MRR@10',docs:'색인 속도 docs/s'};
const tasks=[{f1:'KLUE-NER F1 · %',...common},{uas:'KLUE-DP 구문 정확도 UAS · %',udUas:'UD-Kaist UAS · %',...common},{dp:'KLUE-DP 경계 F1 · %',nsmc:'NSMC 구어체 F1 · %',recovery:'무공백 NER 복구 F1 · %',...common}];
const precise=k=>['ndcg','recall','mrr','load','seconds'].includes(k)?4:2;
const lower=k=>['p95','rss','mb','load'].includes(k);
function arenaPlot(w,rows,key,unit){
 const mobile=w<720,left=mobile?1:267,right=mobile?1:181,width=w-left-right,step=mobile?49:40;
 const max=Math.max(...rows.map(r=>r[key])),ref=rows[0][key];
 return svg(w,step*rows.length,rows.map((r,i)=>{
  const v=r[key],y=i*step+(mobile?29:11),size=width*v/max;
  const name=mobile?(r.short||r.name):r.name,ty=mobile?y-10:y+13;
  const badge=(lower(key)?v/ref:ref/v).toFixed(2)+'×';
  const ci=r.ci?.[key],tip=r.name+' · '+r.runtime+' · '+num(v)+' '+unit+(i&&ci?' · Δ 95% ['+ci.map(x=>fmt(x,5)).join(', ')+']':'');
  return group(tip,'<g data-row="'+r.id+'" class="'+(!i?'primaryRow':'peerRow')+'">'+label(1,ty,name)+
   '<rect x="'+left+'" y="'+y+'" width="'+width+'" height="16" rx="4" fill="var(--tint)"/>'+
   '<rect data-value="'+v+'" x="'+left+'" y="'+y+'" width="'+size+'" height="16" rx="'+Math.min(4,size/2)+'" fill="'+colors[i?1:0]+'"/>'+
   label(w-(mobile?66:86),ty,fmt(v,precise(key)),'end')+
   '<rect x="'+(w-(mobile?60:75))+'" y="'+(ty-15)+'" width="'+(mobile?59:74)+'" height="21" rx="6" fill="var(--soft)"/>'+label(w-(mobile?30:38),ty,badge,'middle')+'</g>');
 }).join(''),unit);
}
function panel(w,heading,pills,opts,rows,metric,meta,columns,notes,extra=''){
 const key=Object.keys(opts)[metric],unit=opts[key];
 return '<div class="arenaBox">'+title(heading,btn(Object.values(opts),metric))+pills+
 '<div class="row arenaMeta"><span>'+meta+'</span><span>'+(lower(key)?'낮을수록 좋음 · 각 값 ÷ Fastko':'높을수록 좋음 · Fastko ÷ 각 값')+'</span></div>'+
 arenaPlot(w,rows,key,unit)+table(['엔진','실행 환경',...Object.values(columns)],rows.map(r=>[r.name,r.runtime,...Object.keys(columns).map(k=>fmt(r[k],precise(k)))]))+extra+hint(notes)+'</div>';
}
function arenaBody(a,w,view,metric){
 const rows=a.views[view].map(id=>a.rows[id]);
 const acc=table(['엔진','UD 대분류 %','KLUE 대분류 %','UD 세부 %','KLUE 세부 %'],rows.map(r=>[r.name,...['udCoarse','klueCoarse','udFine','klueFine'].map(k=>fmt(r[k]))]));
 const note='형태소 F1은 원형 문자열의 문장별 순서 일치(LCS)입니다. 활용 복원 방식의 영향도 받습니다. 대분류는 8종으로 매핑한 두 F1의 평균입니다. UD 세부는 KAIST 태그를 세종으로 변환한 근사값이며 비세종 엔진은 —로 표시했습니다.<br>비용 학습 23,935행과 일치한 평가 문장은 두 자료 모두 0건입니다. 다른 학습원과 부분 중복은 확인하지 못했습니다. 과거 평가에 사용한 자료입니다. KLUE의 형태·품사 수가 맞지 않는 비율 표기 5개는 원문 숫자와 %로 나눴습니다.<br>속도는 별도 1,208건의 단건 API입니다. Rust와 Python의 반환 비용이 다르고 RSS는 전체 프로세스입니다. '+(view===3?'형태소·개체명·구문을 함께 실행했습니다. 긴 문서 한 건은 양쪽 모두 5개로 나눴습니다.':'spaCy는 구문과 개체명을 끈 상태입니다. Lindera와 Garu는 같은 입력 해시의 이전 세 프로세스 중앙값입니다.')+(rows.some(r=>r.id==='kkma')?'<br>꼬꼬마는 속도 측정 1,208건 중 1,204건 완료, 예외 3건과 시간 초과 1건입니다. 정답 평가는 전량 완료했습니다.':'');
 return panel(w,'외부 대표 엔진 비교',controls('arena',arenaViews,view),morph,rows,metric,'UD-Kaist 시험 2,287문장 · KLUE-DP 검증 2,000문장',{docs:'docs/s',ud:'UD-Kaist F1 %',klue:'KLUE-DP F1 %',coarse:'대분류 %',p95:'p95 µs',load:'로드 ms',rss:'RSS MiB',mb:'모델 MB'},note,acc);
}
function searchBody(d,w,v,m){
 const a=d.search[v],key=Object.keys(irMetrics)[m],names=['평균 / 종합','KLUE-MRC','KorQuAD v1','Ko-StrategyQA','Mr.TyDi-ko dev','Mr.TyDi-ko test'];
 const text='문서 '+num(a.documents)+'건 · 정답 질의 '+num(a.answerable)+' / '+num(a.queries)+'건';
 const ci=v&&key!=='docs'?table(['엔진',irMetrics[key]+' 차이 · 95% 구간'],a.rows.slice(1).map(r=>[r.name,r.ci[key].map(x=>x.toFixed(5)).join(' ~ ')])):'';
 return panel(w,'한국어 문단 검색 · BM25',controls('search',names,v),irMetrics,a.rows,m,text,{ndcg:'nDCG@10',recall:'Recall@100',mrr:'MRR@10',docs:'색인 docs/s',seconds:'토큰화 초'},
 (v===0?'종합은 앞 세 자료를 완주한 엔진의 정확도 단순 평균과 총 문서 수 ÷ 총 토큰화 시간입니다. ':v>=4?'개발·시험은 한 색인을 공유합니다. 전량 측정한 엔진만 표시했습니다. Kiwi는 600초에 217,870건에서 중단했고 OKT·spaCy·꼬꼬마는 제외했습니다. ':'')+
 '동일한 Rust BM25(k1=1.2, b=0.75)에서 정답이 있는 질의만 채점했습니다. 색인 속도는 문서 토큰화와 필터 시간으로 계산하며 파일 읽기와 역색인 쓰기는 제외합니다.<br>Fastko는 원형과 명사열 보조 필드, Lindera는 표면형, 사전 기반 C++ 분석기는 복합어 원문과 구성어, Kiwi는 내용 형태소, OKT는 어간, spaCy는 원형, 꼬꼬마는 내용어, 2-gram은 공백 안의 문자쌍입니다. 꼬꼬마는 140자 안팎으로 나눴고, 두 코퍼스는 10개 프로세스의 문서 시간을 합산했습니다. Ko-StrategyQA 3건은 JVM 오류로 비 BMP 문자를 공백으로 바꿨습니다. 동시 실행 부하와 언어별 API 비용이 포함됩니다.'+(ci?'<br>구간은 외부 엔진 − Fastko 차이를 같은 질의로 10,000회 재표집한 결과입니다.':''),ci);
}
function upperBody(d,w,v,m){
 const rows=d.upper[v],names=['개체명 인식 (NER)','구문 의존 분석 (DP)','자동 띄어쓰기 (Space)'];
 const meta=['KLUE-NER · 5,000문장 · 14,257개체','KLUE-DP 22,496어절 · UD-Kaist 28,366단위','KLUE-DP 2,000문장 · NSMC 50,000건 · NER 5,000문장'][v];
 const cols=[{f1:'NER F1 %'},{uas:'KLUE UAS %',las:'KLUE LAS %',udUas:'UD UAS %',udLas:'UD LAS %'},{dp:'KLUE F1 %',nsmc:'NSMC F1 %',recovery:'NER 복구 %'}][v];
 const more=v===1?table(['UD-Kaist 시험','docs/s','p95 µs','RSS MiB'],rows.map(r=>[r.name,...[r.udDocs,r.udP95,r.udRss].map(x=>fmt(x))])):'';
 const note=['PS·LC·OG·DT·TI·QT의 시작과 끝, 유형을 모두 맞힌 micro F1입니다. Stanza 한국어 패키지에는 NER가 없습니다.','동일한 어절을 제공했습니다. Fastko는 KLUE, spaCy와 Stanza는 UD 규약입니다. 지배소 선택 규칙이 달라 교차 UAS는 참고값이며 다른 규약의 LAS는 —입니다. 기본 속도와 RSS는 KLUE-DP 기준입니다.','공백 제거 후 경계를 대조했습니다. NSMC는 사용자 원문입니다. Kiwi의 비공백 문자 변경(KLUE 1건, NSMC 2건)은 경계만 원문에 투영했습니다. 무공백 NER '+d.nlp.glued+'%에서 복원 후 같은 Fastko NER로 비교했습니다. 기본 속도와 RSS는 KLUE-DP 기준입니다.'][v];
 return panel(w,names[v],controls('upper',names,v),tasks[v],rows,m,meta,{...cols,docs:'docs/s',p95:'p95 µs',rss:'RSS MiB',mb:'모델 MB',binding:'Python docs/s',...(v===2?{nsmcDocs:'NSMC docs/s'}:{})},note+'<br>CPU 한 개에 고정해 문장별로 측정했습니다. Fastko 막대는 Rust이며 Python 열은 별도 바인딩 속도입니다. 띄어쓰기는 실험용 바인딩으로 측정했습니다. RSS에는 런타임과 입력이 포함됩니다. 모델 크기는 Fastko의 과업별 필수 파일과 각 패키지의 모델 파일 합계입니다.',more);
}
export function dashboard(d,tabs){
 let search=0,upper=0,view=0,tab=0,metric=0,off=new Set();const chart=$('chart'),tip=document.createElement('div');tip.hidden=true;tip.className='tip';document.body.append(tip);
 function show(e){
  const el=e.target.closest('[data-tip]');tip.hidden=!el;if(!el)return;
  const box=el.getBoundingClientRect();tip.textContent=el.dataset.tip;
  tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-8,(e.clientX||box.x)+10))+'px';
  tip.style.top=Math.max(5,(e.clientY||box.y)-tip.offsetHeight-10)+'px';
 }
 chart.onpointermove=chart.onfocusin=show;chart.onpointerleave=chart.onfocusout=()=>tip.hidden=true;
 function draw(){
  tip.hidden=true;
  const w=Math.max(210,chart.clientWidth),h=d.hon,s=d.ss2,n=d.nlp,p=d.platform;
  let body='',source='';
  if(tab===0){
   body=arenaBody(d.arena,w,view,metric);
   source='Phase 14 · Phase 13'+(view===0||view===2?' · Phase 2B R1':'');
  }else if(tab===1){
   const mode=['Owned','Packed'][metric],data=d.scaling[mode],keys=Object.keys(data);
   body=title('스레드별 처리량 · MB/s',btn(['Owned','Packed'],metric))+legend(keys,off)+lines(w,data,off,'MB/s')+table(['모델','1T','4T','8T','12T','12T 최대 WS (MiB)'],keys.map(k=>[k,...data[k].map(r=>r[1]),data[k][3][2]]))+'<h3>'+d.stress.mb.toFixed(2)+' MB MIRACL과 입력별 스트레스</h3><p>단일 스레드 · Phase 5A Full 32K · MB/s</p>'+table(['입력','Owned','Packed'],d.corpora.map(r=>r.slice(0,3)))+hint('스케일링은 MIRACL 앞 '+num(d.stress.slice)+'문단입니다. 8T Full Frozen Packed는 Off보다 '+d.stress.packedRegression+'% 느렸습니다. 캐시 예열은 별도 비용입니다. 전체 스트레스에서 Compact는 한 문단을 거절했고 PDF 두 페이지는 입력 한도를 넘었습니다.');
   source='6A · 5A';
  }else if(tab===2){
   body=searchBody(d,w,search,metric)+'<h3>실제 시스템 통합</h3><div class="scores">'+card('SS2 · '+num(s.passages)+'문단',s.bmx.toFixed(4)+' BMX','BM25 nDCG@10 '+s.bm25.toFixed(4)+' · BMX Recall@100 '+s.recall.toFixed(4)+'<br>4T 색인 '+s.build.toFixed(2)+'초 / Korean '+num(Math.round(s.korean*100)/100)+'초<br>재개방 후 BM25 평균의 중앙값 '+s.reopen.toFixed(2)+' ms')+card('혼천 PDF · '+num(h.pages)+'쪽',h.p95.toFixed(3)+' ms p95','nDCG@10 '+h.ndcg.toFixed(4)+' · Recall@100 '+h.recall.toFixed(4)+'<br>p99 '+h.p99.toFixed(3)+' ms · Block-Max 방문 p95 '+h.visits.toFixed(1)+'배 감소<br>브랜드 혼입 '+h.brand+'/'+h.brandTotal+' · 병렬 구축 '+h.build.toFixed(3)+'초')+'</div>';
   source='Phase 14 · 7A · SS2 · 혼천';
  }else if(tab===3){
   body=upperBody(d,w,upper,metric)+'<h3>응용 실험</h3><div class="scores">'+card('인물 동명이인 혼입',n.after+'/'+n.aTotal,'합성 대조 · KLUE-RE F1 '+n.re+'%')+card('시맨틱 FKS1',n.semantic+' µs p95','Ko-StrategyQA nDCG@10 '+n.strategy.toFixed(4)+' · BM25 결합')+card('OCR LM · 정상 보존',n.damaged+' / '+n.ocr+' 파괴','선택 변경 호출 p95 '+n.changed+' µs')+'</div>';
   source='Phase 14 · Person · Semantic · Dist';
  }else{
   const options=['사전 Brotli · MB','NER F1 · %','DP UAS · %','DP LAS · %','Kaist · 문장/s'];
   body=title('공개 사전과 모델 비교',btn(options,metric))+bars(w,d.models.map(r=>[r[0],r[metric+2]]),options[metric].split(' · ')[1])+table(['모델','원본 MB','Br MB','NER F1 %','UAS %','LAS %','Kaist 문장/s'],d.models.map(([k,...a])=>[k,...a.map(num)]))+'<div class="scores">'+card('Windows ↔ WSL Linux',p.checks+' / '+p.checks+' 검사 통과','mmap 수명 검사 포함 · 양쪽 형태소 출력 SHA-256 지문 '+p.hashes+'개 일치')+card('Python wheel · WSL Compact',(p.wheel/1000).toFixed(1)+'k docs/s','형태소 분석 · '+num(p.calls)+'회 혼합 호출 메모리 변동은 Linux '+p.linux+' B, Windows '+p.win+' KiB')+'</div>'+hint('Kaist는 캐시를 끄고 메모리에 올린 사전으로 단일 스레드에서 측정했습니다. 49개는 전체 배포 점검 수입니다. 메모리 관찰은 장기 무누수를 보장하지 않습니다. Open 사전과 재학습 모델만 이 페이지에서 실행합니다.');
   source='11B · Dist';
  }
  chart.innerHTML=body+'<p class="source">출처 · '+source+' &nbsp; / &nbsp; <a href="./benchmarks.json">원자료 위치와 SHA-256</a></p>';
  chart.querySelectorAll('[data-arena]').forEach(b=>b.onclick=()=>{
   const value=+b.dataset.arena;
   view=value;
   draw();chart.querySelector('[data-arena="'+value+'"]').focus({preventScroll:true});
  });
  for(const key of ['search','upper'])chart.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>{
   const value=+b.dataset[key];if(key==='search')search=value;else{upper=value;metric=0}
   draw();chart.querySelector('[data-'+key+'="'+value+'"]').focus({preventScroll:true});
  });
  if($('metric'))$('metric').onchange=e=>{metric=+e.target.value;off.clear();draw();$('metric').focus({preventScroll:true})};
  chart.querySelectorAll('[data-series]').forEach(b=>b.onclick=()=>{const i=+b.dataset.series;off.has(i)?off.delete(i):off.add(i);draw()});
 }
 tabs('views',['경쟁 엔진 아레나','스트레스와 확장성','실전 검색 비교','한국어 NLP 비교','플랫폼과 Open'],i=>{tab=i;metric=0;off.clear();draw()});
 let width=chart.clientWidth;new ResizeObserver(()=>{if(chart.clientWidth!==width){width=chart.clientWidth;draw()}}).observe(chart)
}