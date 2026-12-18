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
function irBars(w,rows,off,names){
 const narrow=w<560,step=narrow?105:85,left=narrow?0:120;
 return svg(w,step*rows.length,rows.map(([name,...values],j)=>{
  const top=j*step+(narrow?22:4);
  return label(0,top+(narrow?-6:28),name)+values.map((v,i)=>v==null||off.has(i)?'':group(name+' · '+names[i]+' · '+v,'<rect fill="'+colors[i]+'" x="'+left+'" y="'+(top+i*18)+'" width="'+(w-left-58)*v+'" height="12" rx="3"/>'+label(left+(w-left-58)*v+6,top+i*18+11,v.toFixed(4)))).join('')
 }).join(''),'nDCG@10')
}
const arenaViews=['전체 외부 엔진','Python 생태계 공정 비교','Rust 네이티브 비교','풀스택 NLP (형태소+NER+구문)'];
const keys=['docs','p95','load','rss','mb','amb'];
const metrics=['처리량 · docs/s','문서당 p95 지연 · µs','초기 로드 · ms','메모리 RSS · MiB','패키지/모델 크기 · MB','중의성 · /2048'];
const fmt=(x,n=2)=>x==null?'—':x.toLocaleString('en-US',{maximumFractionDigits:n});
const controls=(key,labels,active)=>'<div class="pills '+key+'">'+labels.map((s,i)=>'<button data-'+key+'="'+i+'" aria-pressed="'+(i===active)+'">'+s+'</button>').join('')+'</div>';
function arenaPlot(w,rows,key,log,unit){
 const mobile=w<720,left=mobile?1:292,right=mobile?1:182,width=w-left-right,step=mobile?49:43;
 const values=rows.map(r=>r[key]).filter(v=>v!=null),max=Math.max(...values),min=Math.min(...values)/10,ref=rows[0][key];
 const badge=v=>v==null?'':(key==='docs'?ref/v:v/ref).toFixed(2)+'×';
 const content=rows.map((r,i)=>{
  const v=r[key],y=i*step+(mobile?29:12),accent=i===0?'var(--blue)':'var(--green)',size=v==null?0:width*(log?Math.log(v/min)/Math.log(max/min):v/max);
  const name=mobile?(r.short||r.name):r.name,ty=mobile?y-10:y+13;
  const tip=r.name+' · '+r.runtime+' · '+(v==null?'비교 제외':num(v)+' '+unit+(key==='docs'?' · Fastko 처리량 ÷ 이 엔진 ':' · 이 엔진 ÷ Fastko ')+badge(v));
  return group(tip,'<g data-row="'+r.id+'" class="'+(!i?'primaryRow':'peerRow')+'">'+label(1,ty,name)+
   '<rect x="'+left+'" y="'+y+'" width="'+width+'" height="16" rx="4" fill="var(--tint)"/>'+
   (v==null?'':'<rect data-value="'+v+'" x="'+left+'" y="'+y+'" width="'+size+'" height="16" rx="'+Math.min(4,size/2)+'" fill="'+accent+'"/>')+
   label(w-(mobile?66:86),ty,fmt(v,key==='load'?4:2),'end')+
   (v==null?'':'<rect x="'+(w-(mobile?60:75))+'" y="'+(ty-15)+'" width="'+(mobile?59:74)+'" height="21" rx="6" fill="var(--soft)"/>'+label(w-(mobile?30:38),ty,badge(v),'middle'))+'</g>');
 }).join('');
 return svg(w,step*rows.length,content,unit);
}
function arenaBody(a,w,view,metric,scale){
 const rows=a.views[view].map(id=>a.rows[id]),pipeline=view===3,key=keys[metric],opts=pipeline?metrics.slice(0,5):metrics;
 const hasK=rows.some(r=>r.id==='kkma'),hasR=rows.some(r=>r.id==='garu');
 const direction=metric===0||metric===5?'높을수록 좋음':'낮을수록 좋음';
 let body='<div class="arenaBox">'+title(view===0?'외부 대표 엔진 비교':arenaViews[view],btn(opts,metric))+controls('arena',arenaViews,view)+
  '<div class="row arenaMeta"><span>'+direction+(metric===0?' · Fastko 처리량 ÷ 각 엔진':' · 각 엔진 값 ÷ Fastko 값')+(scale?' · 로그축 시작값은 최솟값의 1/10':'')+'</span>'+controls('scale',['선형','로그 스케일'],scale)+'</div>'+
  arenaPlot(w,rows,key,scale,opts[metric].split(' · ')[1]);
 if(hasK)body+='<p class="arenaWarning">꼬꼬마는 1,208건 중 '+fmt(a.rows.kkma.completed)+'건을 완료했습니다. 예외 3건과 10초 제한 1건은 처리 시간에 포함했고 p95에서는 제외했습니다.</p>';
 if(metric===4)body+=hint('설치된 사전·모델 파일 합계입니다. JVM은 분석기별 JAR만, spaCy는 한국어 모델 패키지만 셌습니다. 런타임과 공유 의존성은 제외했습니다.');
 if(metric===5)body+=hint('기존 참조 형태소열과의 일치 건수입니다. OKT와 spaCy는 태그 체계가 달라 제외했습니다. 전체 형태소 정확도로 해석할 수 없습니다.');
 body+=table(['엔진','실행 환경','docs/s','p95 µs','로드 ms','첫 호출 ms','RSS MiB','모델 MB',...(pipeline?[]:['중의성 /2048','Astra /256'])],rows.map(r=>[r.name,r.runtime,...['docs','p95','load','first','rss','mb',...(pipeline?[]:['amb','astra'])].map(k=>fmt(r[k],k==='first'||k==='load'?4:2))]));
 if(pipeline){
  body+='<h3>KLUE 검증 세트</h3>'+table(['엔진','개체명 F1','구문 UAS','구문 LAS'],rows.map(r=>[r.short,...['f1','uas','las'].map(k=>a.klue[r.id][k]==null?'—':fmt(a.klue[r.id][k]*100)+'%')]))+
   hint('개체명은 5,000문장의 6종 라벨과 범위를 대조했습니다. 구문은 2,000문장의 같은 어절을 제공했습니다. spaCy는 UD를 사용해 머리 선택 규약도 다릅니다. UAS는 참고값이며 LAS는 비교하지 않았습니다.');
 }
 const notes=['Windows x64 · CPU 12 한 개에 고정 · 엔진별 독립 프로세스 · 동일한 한국어·혼합 입력 1,208건. 단건 API의 출력 범위와 언어별 변환 비용은 다릅니다. 로드와 첫 호출은 분리했으며 RSS는 프로세스 전체입니다.',
 'Phase 13은 첫 호출 뒤 10건을 예열하고 한 번 순회했습니다. Fastko는 엄격 검증을 포함합니다.'+(hasR?' Lindera와 Garu는 같은 입력 해시를 확인한 Phase 2B 1회차의 세 프로세스 중앙값입니다. 두 엔진의 RSS에는 대조용 출력도 들어 있습니다.':''),
 pipeline?'두 엔진 모두 Python에서 형태소·개체명·구문을 실행했습니다. Fastko는 세 API를 순서대로 호출합니다. 256어절 한도 때문에 1,200어절 문서 한 건은 양쪽 모두 240어절씩 나눠 문서 단위로 합산했습니다.':'spaCy는 parser와 ner를 끈 형태소·품사 모드입니다. 기존 중의성·Astra 진단은 전체 정확도를 뜻하지 않습니다. 꼬꼬마는 세부 품사를 변환했습니다.',
 hasK?'꼬꼬마는 시간 초과 뒤 JVM을 다시 열었습니다. 재시작 시간은 제외하고 첫 JVM의 종료 직전 RSS를 기록했습니다.':''];
 if(view===2)notes[2]='Rust 네이티브에서 소유한 형태소와 품사, 원문 범위를 반환했습니다. 중의성과 Astra는 기존 참조 일치 건수입니다.';
 const sp=rows.find(r=>r.batch_docs);
 if(sp)notes.push('spaCy ko_core_news_sm의 별도 nlp.pipe 측정은 64건 배치에서 '+fmt(sp.batch_docs)+' docs/s입니다.');
 return body+hint(notes.filter(Boolean).join('<br>'))+'</div>';
}


export function dashboard(d,tabs){
 let view=0,scale=1,tab=0,metric=0,off=new Set();const chart=$('chart'),tip=document.createElement('div');tip.hidden=true;tip.className='tip';document.body.append(tip);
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
   body=arenaBody(d.arena,w,view,metric,scale);
   source='Phase 13'+(view===0||view===2?' · Phase 2B R1':'');
  }else if(tab===1){
   const mode=['Owned','Packed'][metric],data=d.scaling[mode],keys=Object.keys(data);
   body=title('스레드별 처리량 · MB/s',btn(['Owned','Packed'],metric))+legend(keys,off)+lines(w,data,off,'MB/s')+table(['모델','1T','4T','8T','12T','12T 최대 WS (MiB)'],keys.map(k=>[k,...data[k].map(r=>r[1]),data[k][3][2]]))+'<h3>'+d.stress.mb.toFixed(2)+' MB MIRACL과 입력별 스트레스</h3><p>단일 스레드 · Phase 5A Full 32K · MB/s</p>'+table(['입력','Owned','Packed','Lindera Owned'],d.corpora)+hint('스케일링은 MIRACL 앞 '+num(d.stress.slice)+'문단입니다. Lindera는 별도 5B 실행이며 Packed 값이 없습니다. 8T Full Frozen Packed는 Off보다 '+d.stress.packedRegression+'% 느렸습니다. 캐시 예열은 별도 비용입니다. 전체 스트레스에서 Compact는 한 문단을 거절했고 PDF 두 페이지는 입력 한도를 넘었습니다. 무공백 5b에서는 두 엔진의 토큰 수가 크게 다릅니다.');
   source='6A · 5B stress · 5A';
  }else if(tab===2){
   const names=['Full+Whole','Lindera','2-gram','의미 결합'];
   body='<div class="scores">'+card('SS2 · '+num(s.passages)+'문단',s.bmx.toFixed(4)+' BMX','BM25 nDCG@10 '+s.bm25.toFixed(4)+' · BMX Recall@100 '+s.recall.toFixed(4)+'<br>4T 색인 '+s.build.toFixed(2)+'초 / Korean '+num(Math.round(s.korean*100)/100)+'초<br>재개방 후 BM25 평균의 중앙값 '+s.reopen.toFixed(2)+' ms')+card('혼천 PDF · '+num(h.pages)+'쪽',h.p95.toFixed(3)+' ms p95','nDCG@10 '+h.ndcg.toFixed(4)+' · Recall@100 '+h.recall.toFixed(4)+'<br>p99 '+h.p99.toFixed(3)+' ms · Block-Max 방문 p95 '+h.visits.toFixed(1)+'배 감소<br>브랜드 혼입 '+h.brand+'/'+h.brandTotal+' · 병렬 구축 '+h.build.toFixed(3)+'초')+'</div><h3>공개 한국어 검색 4종 · nDCG@10</h3>'+legend(names,off)+irBars(w,d.ir,off,names)+hint('BM25 기준입니다. Mr.TyDi는 개발과 시험을 나눴습니다. 의미 결합은 Ko-StrategyQA의 BM25 union minmax 결과입니다. SS2 8T 색인은 실행에 따라 우위가 바뀌었습니다.');
   source='4C · 6B · 7A · 10B';
  }else if(tab===3){
   body='<h3>KLUE 검증 · 점수 (%)</h3>'+bars(w,[['Full NER F1',+n.ner.toFixed(2)],['Full DP UAS',+n.uas.toFixed(2)],['Full DP LAS',+n.las.toFixed(2)],['인물 관계 RE F1',n.re],['띄어쓰기 경계 F1',n.space]],'%')+'<div class="scores">'+card('동명이인 혼입',n.before+'/'+n.bTotal+' → '+n.after+'/'+n.aTotal,'합성 대조 실험 · 이재용, 일론머스크, 최태원, 한준호 등. 최태원 검색은 소속 제약으로 nDCG가 낮아졌습니다.')+card('무공백 NER F1',n.glued+' → '+n.restored.toFixed(2)+'%','복원 후 +'+(n.restored-n.glued).toFixed(2)+'%p · 공백을 제거한 KLUE-NER')+card('의미 인코더 FKS1',n.semantic+' µs p95','KLUE-STS Pearson r '+n.sts.toFixed(4)+' · 인코딩 단독 측정')+card('OCR LM · 정상 보존',n.damaged+' / '+n.ocr+' 파괴','선택 변경 호출만 측정한 p95 '+n.changed+' µs')+'</div>'+hint('DP는 제공 어절, RE는 주어진 개체 범위와 유형을 사용했습니다. 실험별 모델이 다르며 이 페이지의 Open 모델 수치는 다음 탭에서 확인할 수 있습니다.');
   source='8A · Person · Space · Semantic · 11A · Dist';
  }else{
   const options=['사전 Brotli · MB','NER F1 · %','DP UAS · %','DP LAS · %','Kaist · 문장/s'];
   body=title('공개 사전과 모델 비교',btn(options,metric))+bars(w,d.models.map(r=>[r[0],r[metric+2]]),options[metric].split(' · ')[1])+table(['모델','원본 MB','Br MB','NER F1 %','UAS %','LAS %','Kaist 문장/s'],d.models.map(([k,...a])=>[k,...a.map(num)]))+'<div class="scores">'+card('Windows ↔ WSL Linux',p.checks+' / '+p.checks+' 검사 통과','mmap 수명 검사 포함 · 양쪽 형태소 출력 SHA-256 지문 '+p.hashes+'개 일치')+card('Python wheel · WSL Compact',(p.wheel/1000).toFixed(1)+'k docs/s','형태소 분석 · '+num(p.calls)+'회 혼합 호출 메모리 변동은 Linux '+p.linux+' B, Windows '+p.win+' KiB')+'</div>'+hint('Kaist는 캐시를 끄고 메모리에 올린 사전으로 단일 스레드에서 측정했습니다. 49개는 전체 배포 점검 수입니다. 메모리 관찰은 장기 무누수를 보장하지 않습니다. Open 사전과 재학습 모델만 이 페이지에서 실행합니다.');
   source='11B · Dist';
  }
  chart.innerHTML=body+'<p class="source">출처 · '+source+' &nbsp; / &nbsp; <a href="./benchmarks.json">원자료 위치와 SHA-256</a></p>';
  chart.querySelectorAll('[data-arena],[data-scale]').forEach(b=>b.onclick=()=>{
   const key=b.hasAttribute('data-arena')?'arena':'scale',value=+b.dataset[key];
   if(key==='arena'){view=value;if(view===3&&metric===5)metric=0}else scale=value;
   draw();chart.querySelector('[data-'+key+'="'+value+'"]').focus({preventScroll:true});
  });
  if($('metric'))$('metric').onchange=e=>{metric=+e.target.value;off.clear();draw();$('metric').focus({preventScroll:true})};
  chart.querySelectorAll('[data-series]').forEach(b=>b.onclick=()=>{const i=+b.dataset.series;off.has(i)?off.delete(i):off.add(i);draw()});
 }
 tabs('views',['경쟁 엔진 아레나','스트레스와 확장성','실전 검색','한국어 NLP','플랫폼과 Open'],i=>{tab=i;metric=0;off.clear();draw()});
 let width=chart.clientWidth;new ResizeObserver(()=>{if(chart.clientWidth!==width){width=chart.clientWidth;draw()}}).observe(chart)
}