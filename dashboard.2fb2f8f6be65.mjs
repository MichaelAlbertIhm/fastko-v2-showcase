const $=id=>document.getElementById(id);
const n=(v,k=2)=>v==null?'—':v.toLocaleString('en-US',{maximumFractionDigits:k});
const sign=(v,k=2)=>(v<0?'−':v>0?'+':'')+Math.abs(v).toFixed(k);
const name=id=>({fk_rs:'Fastko v2',fk_py:'Fastko v2',fk_pipe:'Fastko v2',kiwi:'Kiwi',mc:'MeCab-ko',lindera:'Lindera',garu:'Garu',spacy:'spaCy sm',spacy_lg:'spaCy lg',spacy_pipe:'spaCy sm',spacy_lg_pipe:'spaCy lg',stanza:'Stanza',kkma:'Kkma',okt:'Twitter / OKT',bi:'2-gram · 문자쌍 기준선'})[id];
const fk=r=>r.id.startsWith('fk_');
const tabs={search:'검색 순위',spacing:'자동 띄어쓰기',morph:'형태소 · 파레토',nlp:'개체명 · 구문',scale:'확장성 · 배포'};
const splits=['앞 3개 자료 평균','KLUE-MRC','KorQuAD v1','Ko-StrategyQA','Mr.TyDi-ko dev','Mr.TyDi-ko test'];
const searchKeys={ndcg:'검색 정확도 nDCG@10 (Fastko−상대 Δ)',recall:'재현율 Recall@100',mrr:'MRR@10',docs:'문서 토큰화·필터 docs/s'};
const morphKeys={docs:'처리량 docs/s',ud:'UD-Kaist 형태소 F1 (순위·Δ%p)',klue:'KLUE-DP 형태소 F1 (순위·Δ%p)',coarse:'대분류 품사 F1',p95:'p95 지연 µs',load:'초기화 시간 ms',rss:'프로세스 RSS MiB',mb:'모델 크기 MB'};
const units={docs:'docs/s',p95:'µs',load:'ms',rss:'MiB',mb:'MB'};
const engines={kiwi:'Kiwi',mc:'MeCab-ko',lindera:'Lindera',spacy:'spaCy',okt:'Twitter / OKT',kkma:'Kkma',garu:'Garu'};
const runtime={all:'전체 외부 엔진',python:'Python 생태계 공정 비교',rust:'Rust 네이티브 비교'};
const subs={ner:'개체명 인식 (NER)',dp:'구문 의존 분석 (KLUE / UD 분리)',pipe:'풀스택 파이프라인 (vs spaCy)'};
const table=(cols,rows,cls='')=>`<div class="scroll ${cls}"><table><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${rows.map(cells=>`<tr>${cells.map((c,i)=>`<td data-label="${cols[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cards=(...items)=>`<div class="facts">${items.map(([t,v,p])=>`<div><b>${t}</b><strong>${v}</strong><small>${p}</small></div>`).join('')}</div>`;
const info=t=>`<p class="context">${t}</p>`;
const title=(t,p)=>`<h3 class="headline">${t}</h3>${info(p)}`;
const choices=(key,options,current)=>Object.entries(options).map(([id,label])=>`<button data-key="${key}" data-choice="${id}" aria-pressed="${String(current)===id}">${label}</button>`).join('');
const pills=(...args)=>`<div class="pills">${choices(...args)}</div>`;
const select=(opts,current)=>`<select aria-label="비교 지표" id="metric">${Object.entries(opts).map(([id,label])=>`<option value="${id}" ${current===id?'selected':''}>${label}</option>`).join('')}</select>`;
const methods=(d,body,keys=['14','14-data'])=>`<details class="methods"><summary>측정 환경·방법론·한계 전문 보기</summary>${body.split('|').map(info).join('')}<a href="./benchmarks.9156e5389b72.json">측정 원표와 입력 해시 ↗</a>${keys.map(k=>`<small>${d.sources[k].report} · SHA-256 ${d.sources[k].sha256}</small>`).join('')}</details>`;
const hi=k=>!['p95','load','rss','mb'].includes(k);
const sort=(rows,k)=>[...rows].sort((a,b)=>(hi(k)?1:-1)*(b[k]-a[k]));
function rail(x,ci,max){
 const pos=v=>50+50*v/max;
 return `<div class="rail" data-bound="${max}">${ci?`<i style="left:${pos(ci[0])}%;width:${pos(ci[1])-pos(ci[0])}%"></i>`:''}<b class="${ci&&ci[0]<=0&&ci[1]>=0?'hollow':''}" style="left:${pos(x)}%"></b></div>`;
}
const axis=(l,m,r)=>`<div class="axis"><span>${l}</span><span>${m}</span><span>${r}</span></div>`;
function compare(rows,k,cap=0,label=r=>name(r.id)){
 const base=rows.find(fk)[k],quality=!units[k],digits=['ndcg','recall','mrr'].includes(k)?5:2;
 const delta=r=>base-r[k];
 const bound=quality?Math.max(.001,...rows.flatMap(r=>[delta(r),...(r.ci?.[k]||[])]).map(Math.abs)):Math.max(cap,...rows.map(r=>r[k]));
 const max=quality?Math.ceil(bound*1000)/1000:bound;
 const unit=quality?(digits===5?'':'%p'):units[k];
 const heading=quality?'Fastko − 상대 Δ '+unit:(hi(k)?'높을수록 좋음':'낮을수록 좋음')+' · '+unit;
 return `<div class="comparison ${quality?'quality':''}" data-metric="${k}"><div class="compareRow guide"><small>실측 순위</small>${axis(quality?'−'+n(max,3):'0',quality?'0':n(max/2), (quality?'+':'')+n(max,3))}<small>${heading}</small></div>`+sort(rows,k).map((r,i)=>{
 const v=r[k],ci=fk(r)?null:r.ci?.[k],z=delta(r);
 return `<div class="compareRow ${fk(r)?'ours':''}" data-row="${r.id}" data-value="${v}"><span><b class="rank">#${i+1}</b> ${label(r)}</span>
 ${quality?rail(z,ci,max):`<div class="bar" data-max="${max}"><i style="width:${100*v/max}%"></i></div>`}
 <strong>${quality?v.toFixed(digits)+(digits===5?'':'%'):n(v)} ${fk(r)?'':`<small>${quality?sign(z,digits)+unit:hi(k)?'':sign(z)+' '+unit}</small>`}${ci?`<small class="ci">95% [${ci.map(v=>sign(v,digits)).join(', ')}]</small>`:''}</strong></div>`
 }).join('')+'</div>';
}
function search(d,s){
 const split=d.search[+s.split],rows=split.rows.filter(r=>s.scope==='all'||r.id!=='bi'),k=s.metric;
 return title('한국어 문단 검색 5개 분할에서 모두 관측 1위','자체 BM25 · nDCG@10은 정답을 상위 10위 안에서 앞쪽에 놓을수록 높습니다. 차점과의 95% 구간이 0보다 높은 분할은 2개입니다.')+
 `<div class="forest"><div class="forestRow guide"><b>평가 분할 · 순위</b><span>Fastko / 차점</span>${axis('−0.025','0','+0.025')}<span>Fastko − 차점 · 95% 구간</span></div>`+
 d.forest.map((f,i)=>`<div class="forestRow" data-split="${f.split}"><b>${splits[i+1]} <em>1/${f.n}</em>${i>2?'<small>동일 색인 · 4개 완주 구성</small>':''}</b>
 <span>${f.score.toFixed(5)} / ${name(f.runner)} ${f.second.toFixed(5)}</span>${rail(f.delta,f.ci,.025)}
 <span><b>${sign(f.delta,5)}</b> [${f.ci.map(v=>sign(v,5)).join(', ')}]</span></div>`).join('')+
 '</div>'+info('● 95% 구간 전체 우세 2개　○ 0 포함 3개 · 질의별 쌍체 부트스트랩 1만 회. 차점은 결과를 본 뒤 선택했고 전체 순위를 보증하지 않습니다.')+
 '<h3>분할별 순위와 처리량</h3>'+pills('split',splits,s.split)+`<div class="row">${select(searchKeys,k)}${pills('scope',{all:'2-gram 포함',morph:'형태소 기반만'},s.scope)}</div>`+
 info(`${n(split.documents)}문단 · 정답 있는 질의 ${n(split.answerable)}/${n(split.queries)}건 · ${+s.split>=4?'Mr.TyDi-ko dev/test는 같은 색인 사용 · 완주 4개 구성':+s.split?'개별 자료':'앞 3개 자료 점수 단순 평균 · 처리량은 총 문서 수 ÷ 총 시간'} · 역색인 쓰기 제외`)+
 info('앞 3개 평균 Recall@100은 MeCab-ko 0.9452가 Fastko 0.9441보다 높고, 문서 토큰화·필터는 2-gram과 Lindera가 더 빠릅니다.')+
 compare(rows,k)+table(['구성','호출 환경','nDCG@10','Recall@100','MRR@10','docs/s'],sort(rows,k).map(r=>[name(r.id),r.runtime,...['ndcg','recall','mrr'].map(j=>r[j].toFixed(5)),n(r.docs)]))+
 '<h3>실제 검색 시스템 연동</h3>'+cards(['SS2 · 약 149만 문단','BMX '+d.ss2.bmx.toFixed(4),`nDCG@10 · BM25 ${d.ss2.bm25.toFixed(4)} · BMX Recall@100 ${d.ss2.recall.toFixed(4)}`],['혼천 Honcheon · PDF 10,840쪽',n(d.hon.p95,3)+' ms p95',`nDCG@10 ${d.hon.ndcg.toFixed(4)} · Recall@100 ${d.hon.recall.toFixed(4)}`])+
 methods(d,'Windows x64 · BM25 k1=1.2, b=0.75. Full+Whole은 표제어에 연속 명사열·고유명사 보조 필드(0.25 × idf)를 더합니다. Lindera는 표면형, 2-gram은 공백 내 문자쌍을 씁니다. 엔진별 필터와 복합어 전개가 다릅니다. KLUE-MRC 무정답 1,833건은 순위에서 제외합니다.|각 질의를 복원 추출해 차이의 2.5·97.5 분위수를 계산했습니다. 평균의 구간은 추정하지 않았습니다. 첫 화면 KLUE-MRC는 원표의 0.91085를 소수 넷째 자리로 반올림했습니다.|CPU 고정 1회, 동시 작업 간섭 가능. 문서별 호출만 합산해 읽기·직렬화·질의 시간을 제외했습니다. Kkma 재시도는 10개 프로세스 시간 합계입니다. 대형 색인에서는 Kiwi가 600초 후 중단됐고 OKT·spaCy·Kkma는 제외했습니다. Mr.TyDi dev/test는 같은 색인을 사용합니다.',['14','14-data','ss','hon']);
}
function spacing(d,s){
 const py=s.runtime==='python',label=py?'실험용 Python 바인딩':'Rust',sets=['KLUE-DP','NSMC','NER 복구'],r=d.spacing[+s.split];
 const rows=[{id:'fk_rs',...r[s.runtime]},{id:'kiwi',...r.kiwi}];
 return title('Fastko v2 vs Kiwi.space() · 세 평가 모두 F1 상승','공백을 모두 제거한 뒤 CPU 하나에서 문장별로 호출했습니다. Python은 실험용 바인딩이며 브라우저 체험에는 띄어쓰기가 없습니다.')+
 cards(['KLUE-DP · 2,000문장','+2.54%p','경계 F1 91.09 → 93.63%'],['NSMC · 50,000건','+4.58%p','원 리뷰 공백 기준 80.70 → 85.28%'],['무공백 NER 복구 · 5,000문장','+3.04%p','동일 NER F1 77.16 → 80.20%'])+
 `<div class="twocol"><section><h3>문장별 처리량</h3>${info('KLUE-DP / NSMC 순 · 실험용 Python 바인딩 <b>61.8× / 44.7×</b><br>Rust <b>192.7× / 282.9×</b> · Kiwi는 Python/C++')}
 ${pills('runtime',{python:'실험용 Python 바인딩',rust:'Rust'},s.runtime)}${pills('split',sets,s.split)}
 <b>${sets[+s.split]} · ${(rows[0].docs/rows[1].docs).toFixed(1)}배</b>
 ${compare(rows,'docs',0,x=>fk(x)?'Fastko '+(py?'Python':'Rust'):'Kiwi.space()')}
 ${info('KLUE-DP 프로세스 RSS · Kiwi 572.7 → Rust 7.0 MiB<br>실험용 Python 바인딩 44.1 MiB · 런타임과 입력 포함')}</section>
 <section><h3>같은 개체명 모델로 복원 결과 비교</h3>
 <div class="branch"><b>무공백 71.18%</b><div><span>Kiwi 복원<strong>77.16%</strong>+5.98%p</span><span>Fastko 복원<strong>80.20%</strong>+9.02%p</span></div></div>
 ${info('두 복원기를 각각 적용했습니다. Fastko 복원 후 NER F1이 Kiwi보다 <b>+3.04%p</b> 높습니다.')}
 ${info('KLUE-DP 경계 F1 만점까지 남은 격차 <b>8.91 → 6.37점</b> · 28.5% 축소. 실제 오답률과는 다릅니다.')}</section></div>`+
 `<h3>${label} · 원표</h3>`+table(['평가','구성','F1 %','docs/s','RSS MiB','p95 µs'],d.spacing.flatMap((g,i)=>[s.runtime,'kiwi'].map(j=>[sets[i],j==='kiwi'?'Kiwi.space()':'Fastko v2 · '+label,g[j].f1.toFixed(2),n(g[j].docs),n(g[j].rss),n(g[j].p95)])))+
 methods(d,'Windows x64 · 10회 예열 후 문장별 호출. Rust와 실험용 Python ctypes는 동일 모델을 사용합니다. p95는 최근접 순위입니다. RSS는 종료 직전 프로세스 작업 집합으로 Python 자료 보관 비용까지 포함합니다.|NSMC의 원문 공백에는 오기가 있을 수 있습니다. Kiwi가 비공백 문자를 바꾼 경우 원문으로 경계를 투영했습니다. NER 복구 행의 F1은 공백 제거 좌표에서 같은 인식기를 적용한 결과이며 처리량은 띄어쓰기 호출만 측정했습니다.');
}
const trade={
 kiwi:['Python 형태소 처리량 9.37배. 별도 띄어쓰기 실험용 Python 바인딩은 KLUE-DP에서 61.8배, 경계 F1 +2.54%p.','형태소 F1은 UD −1.77%p, KLUE −0.07%p입니다.'],
 mc:['Python 형태소 처리량 3.95배 · p95 880.8 → 202.3 µs · KLUE F1 +1.06%p.','초기화 8.53 → 292.18 ms. 한 번만 실행하는 CLI에서는 시작 비용이 큽니다.'],
 lindera:['Rust 처리량 +10.2% · p95 118.1 → 102.3 µs · KLUE F1 +2.07%p · 관측 RSS −41.3%.','strict 초기화 76.23 → 283.07 ms. 검색 문서 토큰화·필터는 앞 3개 자료에서 Lindera가 더 빠릅니다.'],
 spacy:['Python 형태소+NER+구문 단건 2,865 docs/s · sm 205 / lg 125 docs/s.','장문 1건은 양쪽 모두 5분할했습니다. 배치 처리량과 규약이 다른 구문 품질은 별도입니다.'],
 okt:['Python 형태소 호출 처리량 41.8배 · UD F1 +25.05%p.','OKT는 JVM 호출 포함. 모델 크기 1.74 MB는 JAR만 집계한 값입니다.'],
 kkma:['Python에서 1,208/1,208건 대 1,204/1,208건 완료 · KLUE F1 +2.13%p.','UD F1 −2.15%p. Kkma 처리 시간에 예외 3건과 시간 초과 1건의 비용이 포함됩니다.'],
 garu:['Rust 형태소 처리량 83.95배 · 425 → 35,665 docs/s.','UD F1 −3.51%p. RSS는 Garu 33.21 MiB, Fastko 48.13 MiB로 Garu가 작습니다.']
};
function frontier(rows,k){
 let best=-Infinity;
 return sort(rows,'docs').filter(r=>{if(r[k]<=best)return false;best=r[k];return true}).reverse();
}
const circleR=v=>Math.sqrt(v)*.44;
const text=(x,y,t,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
const line=(x,y,a,b,cls='grid')=>`<line class="${cls}" x1="${x}" y1="${y}" x2="${a}" y2="${b}"/>`;
function scatter(rows,s,zoom){
 const max=zoom?5000:40000,k=s.quality,min=+s.min;
 const w=Math.max(292,Math.floor($('chart').clientWidth*(innerWidth>970?.5:1))-16),h=248,L=48,R=w-28,B=h-33,T=23;
 const X=v=>L+v/max*(R-L),Y=v=>B-(v-min)/(100-min)*(B-T),visible=rows.filter(r=>r.docs<=max),front=frontier(rows,k).filter(r=>r.docs<=max);
 let svg='';
 for(let i=0;i<=4;i++){
  const x=X(i*max/4),v=min+(100-min)*i/4,y=Y(v);
  svg+=line(L,y,R,y)+text(L-18,y+4,v,'end')+line(x,T,x,B)+text(x,B+20,n(i*max/4));
 }
 const coords=r=>X(r.docs)+','+Y(r[k]);
 svg+=`<polyline class="front" points="${front.map(coords).join(' ')}"/>`;
 const key=r=>r.id.startsWith('spacy')?'spacy':r.id;
 for(const r of [...visible].sort((a,b)=>b.rss-a.rss)){
  const x=X(r.docs),y=Y(r[k]),own=fk(r),selected=s.point===r.id||(!s.point&&s.engine===key(r));
  const desc=`${name(r.id)} · ${n(r.docs)} docs/s · F1 ${n(r[k])}% · RSS ${n(r.rss)} MiB`;
  svg+=`<g tabindex="0" role="button" aria-label="${desc}" data-key="point" data-choice="${r.id}" aria-pressed="${selected}"><title>${desc}</title><circle class="bubble ${own?'own':''}" cx="${x}" cy="${y}" r="${circleR(r.rss)}"/></g>`;
 }
 // Separate leader labels keep the original data coordinates even in dense clusters.
 const marked=(zoom?visible:front).sort((a,b)=>b[k]-a[k]);
 let previous=10;
 for(const [i,r] of marked.entries()){
  const x=X(r.docs),y=Y(r[k]),left=x>R*.73,tx=zoom?Math.min(R-3,Math.max(x+20,L+(R-L)*.49)):(x>R*.73?x-10:x+30);
  const ty=zoom?Math.min(B-4-(marked.length-i-1)*19,Math.max(previous+19,y)):Math.max(previous+18,y-12);
  previous=ty;
  const anchor=left?'end':'start',dx=left&&zoom?x-20:tx;
  svg+=line(x,y,dx+(left?4:-4),ty-4,'leader')+text(dx,ty,name(r.id),anchor);
 }
 return `<section class="scatter"><b>${zoom?'왼쪽 군집 확대 · 0~5,000':'전체 범위 · 0~40,000'} docs/s</b><svg class="viz" data-max="${max}" viewBox="0 0 ${w} ${h}" aria-label="${zoom?'확대':'전체'} 처리량과 형태소 F1">${svg}</svg></section>`;
}
function morph(d,s){
 const a=d.arena,k=s.metric,quality=!units[k],rows=a.views[Object.keys(runtime).indexOf(s.runtime)].map(id=>a.rows[id]);
 const selected=rows.find(r=>r.id===(s.point||s.engine)),front=frontier(rows,s.quality);
 const detail=selected?`${name(selected.id)} · ${selected.runtime} · ${n(selected.docs)} docs/s · F1 ${n(selected[s.quality])}% · RSS ${n(selected.rss)} MiB`:'점을 선택하면 처리량과 F1, RSS를 확인할 수 있습니다.';
 return title('지금 쓰는 엔진에서 바꾸면?','같은 호출 환경을 기준으로 비교합니다. 속도는 1,208문서, 정확도는 별도 어절 입력에서 측정했습니다.')+
 pills('engine',engines,s.engine)+`<div class="decision"><div><b>${engines[s.engine]}에서 얻는 것</b>${trade[s.engine][0]}</div><div><b>고려할 절충</b>${trade[s.engine][1]}</div></div>`+
 `<div class="row"><h3>처리량 × 형태소 F1 × RSS</h3>${pills('runtime',runtime,s.runtime)}</div>
 <div class="row">${pills('quality',{ud:'UD-Kaist',klue:'KLUE-DP'},s.quality)}${pills('min',{'60':'F1 60~100%','0':'F1 0~100%'},s.min)}
 <div class="sizes">원 면적 ∝ RSS ${[50,500,1000].map(v=>`<svg width="31" height="31"><circle class="bubble" cx="15.5" cy="15.5" r="${circleR(v)}"/></svg>${n(v)}`).join('')} MiB</div></div>
 <div class="plots">${scatter(rows,s,false)}${scatter(rows,s,true)}</div>
 <div class="readout">${detail}</div>`+
 info(`<b>속도·F1 파레토 경계　${front.map(r=>name(r.id)).join(' → ')}</b> · RSS는 보조 지표입니다. ${s.runtime==='all'?'Rust와 Python이 섞여 있습니다. ':''}측정 회차가 다르고 Lindera·Garu RSS에는 출력 대조 벡터가 포함됩니다.`)+
 `<div class="row"><h3>${runtime[s.runtime]} · 지표별 순위</h3>${select(morphKeys,k)}</div>`+
 info(quality?'정확도 · UD-Kaist 2,287문장 / KLUE-DP 2,000문장 · 원형 문자열 LCS F1 · 대분류는 두 자료의 평균':'처리량·비용 · 1,208문서 · 단건 호출 · RSS는 프로세스 작업 집합, 크기는 모델 파일 기준')+
 (k==='load'?info('Rust Full strict mmap 283.07 ms · 검증 완료 파일의 별도 trusted mmap 0.068 ms는 순위 제외. Python strict read는 292.18 ms입니다.'):'')+
 compare(rows,k,k==='docs'?40000:0)+
 info('Kkma는 예외 3건과 시간 초과 1건으로 1,204건 완료했습니다. JVM 구성의 파일 크기는 JAR만 집계했습니다.')+
 table(['구성','환경','docs/s','UD F1 %','KLUE F1 %','대분류 %','p95 µs','초기화 ms','RSS MiB','MB'],sort(rows,k).map(r=>[name(r.id),r.runtime,...Object.keys(morphKeys).map(key=>n(r[key]))]))+
 methods(d,'Windows x64 · Python 3.12.6 · 논리 CPU 12에 고정. 첫 호출 이후 10문서 예열, 216,402 UTF-8 바이트 1회 순회, p95 최근접 순위. 초기화는 import와 생성만 포함합니다. Lindera 6.2.0과 Garu 0.12.1은 같은 입력의 별도 세 프로세스 중앙값입니다.|형태소 문자열은 NFC 정규화 후 문장별 최장 공통 부분열을 합산했습니다. 대분류는 명사·동사·형용사·부사·조사·어미·접사·기타로 매핑했습니다. 비용 학습 23,935행과 평가 문장의 정규화 일치는 0건입니다. 다른 학습원 및 부분 중복은 배제할 수 없습니다.|Kkma 1201·1202번 공백 예외, 1203번 디코딩 오류, 1205번 반복 한글 10초 제한. 재시작은 시간에서 제외했습니다. 품질 신뢰구간은 제공되지 않았습니다. 입력 SHA-256 '+a.corpus,['13','13-data','14','14-data','2B']);
}
function nlp(d,s){
 const [ner,dp]=d.upper,pipe=d.arena.views[3].map(id=>d.arena.rows[id]),a=d.nlp;
 const cost=rows=>`<div class="twocol"><section><h3>처리량 · docs/s</h3>${compare(rows,'docs')}</section><section><h3>프로세스 RSS · MiB</h3>${compare(rows,'rss')}</section></div>`;
 const jump=(sub,t)=>`<a href="?tab=nlp&sub=${sub}#dashboard">${t} ↗</a>`;
 let content;
 if(s.sub==='ner'){
  content=title('KLUE 개체명 F1 82.63% · spaCy lg 대비 +39.82%p','KLUE-NER 5,000문장 · 14,257개체 · 6유형과 정확 범위가 일치한 micro F1. Rust 단건 처리량은 spaCy Python 대비 20.6~24.6배입니다.')+
  info('형태소+NER+구문 Python 단건 처리량은 sm 대비 13.98배, lg 대비 22.89배입니다. '+jump('pipe','풀스택 결과'))+
  compare(ner,'f1')+cost(ner)+
  table(['구성','환경','F1 %','docs/s','p95 µs','RSS MiB','모델 MB'],sort(ner,'f1').map(r=>[name(r.id),r.runtime,n(r.f1),n(r.docs),n(r.p95),n(r.rss),n(r.mb)]))+
  info('Fastko 별도 Python 바인딩 · '+n(ner[0].binding)+' docs/s. spaCy sm은 모델 크기가 더 작습니다.');
 }else if(s.sub==='dp'){
  content=title('지배소를 정하는 두 규약을 나눠 봅니다','제공 어절·구두점·루트 포함. 상대 규약으로 평가한 UAS는 전이 참고로 표시하며, LAS는 같은 규약에서만 비교합니다.')+
  '<div class="twocol dp">'+[false,true].map(ud=>{
    const key=ud?'udUas':'uas',las=ud?'udLas':'las',docs=ud?'udDocs':'docs';
    return `<section><h3>${ud?'UD-Kaist · UD 규약':'KLUE-DP · KLUE 규약'}</h3>${info(ud?'2,287문장 · Stanza UAS 87.54%':'2,000문장 · Fastko UAS 88.99%')}`+
    table(['구성','UAS %','LAS %','docs/s'],[...dp].sort((a,b)=>Number(a[las]==null)-Number(b[las]==null)||b[key]-a[key]).map(r=>[name(r.id)+(r[las]==null?' <small class="transfer">전이 참고</small>':''),n(r[key]),n(r[las]),n(r[docs])]))+'</section>';
  }).join('')+'</div>'+info('Fastko는 Rust, spaCy와 Stanza는 Python CPU입니다. Fastko의 UD UAS는 51.68%이고 Stanza의 KLUE UAS는 71.25%입니다. 규약 간 종합 순위는 계산하지 않습니다.');
 }else{
  content=title('Fastko v2 (Morph+NER+Dep) · Python 단건 2,865 docs/s','1,208문서 · spaCy sm 대비 13.98배, lg 대비 22.89배. 1,200어절 장문 한 건은 Fastko 입력 한도 때문에 두 엔진 모두 5조각으로 나눴습니다.')+
  '<div class="links">'+jump('ner','개체명 정확도')+jump('dp','구문 정확도')+'</div>'+cost(pipe)+
  table(['Python 구성','단건 docs/s','p95 µs','RSS MiB','별도 배치 docs/s'],pipe.map(r=>[name(r.id),n(r.docs),n(r.p95),n(r.rss),n(r.batch_docs)]))+
  info('spaCy 배치 결과는 단건 배율에서 제외했습니다. Fastko는 세 API를 순서대로 호출하며 분할 경계를 넘는 구문은 연결하지 않습니다.');
 }
 return pills('sub',subs,s.sub)+content+'<h3>응용 실험</h3>'+cards(['인물 동명이인 혼입',a.after+'/'+a.aTotal,'합성 대조 · KLUE-RE F1 '+a.re+'%'],['시맨틱 FKS1',a.semantic+' µs p95','BM25 결합 · Ko-StrategyQA '+a.strategy.toFixed(4)],['OCR LM 정상 입력',a.damaged+'/'+a.ocr+' 파괴','선택 변경 호출 p95 '+a.changed+' µs'])+
 methods(d,'Windows x64 · 단일 CPU · 10회 예열. NER는 PS·LC·OG·DT·TI·QT의 UTF-8 범위와 유형을 평가했습니다. Rust JSON 직렬화와 Python 후속 채점 변환은 제외했습니다. Python의 입력과 결과 보관은 RSS에 포함됩니다.|UAS는 지배소, LAS는 지배소와 관계가 모두 일치한 비율입니다. Stanza kaist_nocharlm CPU는 사전 분절 어절을 사용했습니다. spaCy sm·lg 모델은 3.8.0이고 개별 비교에서는 반대 과업을 껐습니다. 풀스택은 기본 파이프를 사용했습니다.',['13','14','14-data','semantic','person','dist']);
}
function scaling(d,s){
 const data=d.scaling[s.mode],packed=s.mode==='Packed';
 const w=Math.max(290,Math.min(940,$('chart').clientWidth)),h=246,L=32,R=w-(w<460?96:149);
 const X=t=>L+(t-1)/11*(R-L),Y=v=>210-v*1.95;
 let graph=[0,25,50,75,100].map(v=>line(L,Y(v),R,Y(v))+text(L-6,Y(v)+4,v,'end')).join('');
 graph+=[1,4,8,12].map(t=>line(X(t),15,X(t),210)+text(X(t),232,t+'T')).join('');
 for(const [key,label] of [['Full Frozen','Frozen'],['Full Off','Off']]){
  const series=data[key],last=series.at(-1)[1];
  graph+=`<g class="${label}" data-series="${label}"><polyline points="${series.map(([t,v])=>[X(t),Y(v)].join(',')).join(' ')}"/>${series.map(([t,v])=>`<circle cx="${X(t)}" cy="${Y(v)}" r="4"><title>${t}T · ${v} MB/s</title></circle>`).join('')}${text(R+9,Y(last)+4,(w<460?'':label+' ')+last+' MB/s','start')}</g>`
 }
 const matrix=[
 ['Fastko 공개 데모','✔','✖ 현재 UI 4모드','✔','✔','✔ 합성 사전','✔'],
 ['Fastko 네이티브·실험','✔','✔','✔','✔','—','해당 없음'],
 ['Kiwi 0.26.0','✔','✔','—','—','—','<a href="https://github.com/bab2min/Kiwi">문서상 지원 ↗</a>'],
 ['MeCab-ko / OKT / Kkma','✔','—','—','—','—','—'],
 ['Lindera 6.2.0','✔','—','—','—','—','<a href="https://github.com/lindera/lindera">문서상 지원 ↗</a>'],
 ['Garu 0.12.1','✔','—','—','—','—','<a href="https://github.com/ongjin/garu">문서상 지원 ↗</a>'],
 ['spaCy 한국어 sm·lg 3.8.0','✔','—','✔','✔','—','—'],
 ['Stanza 1.15.1 · kaist','—','—','✖ 해당 리소스','✔','—','—']
 ];
 return title(packed?'12스레드 Packed 81.27 MB/s · +23.0%':'12스레드 Owned 67.44 MB/s · +17.6%', 'Full · 20만 문단 99.74 MB · 별도 5만 문단 예열 · 캐시 구축 중앙값 2.579초. 같은 어휘가 반복되는 배치에서 유리합니다.')+
 `<div class="row">${pills('mode',{Packed:'Packed',Owned:'Owned'},s.mode)}<b class="warning">Packed 8T −15.08% · 12T +23.0%</b></div>
 <div class="row"><b>처리량 MB/s</b><small><em>● Frozen 공유 캐시</em>　● Off 캐시 없음</small></div><svg class="viz scaling" viewBox="0 0 ${w} ${h}" aria-label="스레드별 처리량">${graph}</svg>`+
 info('Packed 12T 66.08 → 81.27 MB/s · 8T 59.83 → 50.81 MB/s. 두 회차에서 8T 변화 방향이 달랐습니다.')+
 '<h3>이 페이지에서 직접 돌리고 벤치마크한 기능</h3>'+info('✔ 해당 구성에서 실행　✖ 지정 배포물에서 부재 확인　— 미평가　문서상 지원은 공급자 설명이며 이 페이지에서는 실행하지 않았습니다.')+
 table(['구성','형태소','자동 띄어쓰기','NER','의존 구문','별칭·SI 검색 그래프','브라우저 WASM'],matrix,'matrix')+
 info('비교 패키지 · python-mecab-ko 1.3.7 · OKT/Kkma는 KoNLPy 0.6.0 · Stanza kaist_nocharlm · '+ '<a href="./benchmarks.9156e5389b72.json">구성별 실행 원표 ↗</a>')+
 '<h3>시작 비용과 브라우저 공개 모델</h3>'+
 cards(['Full strict mmap · Rust',d.startup.strict.load.toFixed(2)+' ms','검증 포함 · 기동 제외 · 첫 분석 별도 0.1209 ms'],['Full trusted mmap · Rust',d.startup.trusted.load+' ms','Phase 13 검증 완료 파일 열기 · 첫 분석 별도 0.3948 ms'],['브라우저 Open · 현재 탭','<span id="browserInit">'+$('ready').textContent+'</span>','WASM·모델 요청부터 SHA-256 검증과 초기화까지'])+
 info('Open CC BY-SA 4.0 · 사전 465 KB Br · 전체 3.80 MB Br / 4.47 MiB gzip · 원본 10.97 MB. Open NER F1 78.57%, 네이티브 Full 82.63%. 코드 공개 라이선스 미정. <a href="#start">연동 예시 · 도입 조건 ↘</a>')+
 methods(d,'Phase 4A · Full trusted mmap 여섯 새 프로세스 중앙값은 우선순위 상향 '+d.startup.phase4A.aboveNormal+' ms, 일반 '+d.startup.phase4A.normal+' ms입니다. 처음 상주한 모델은 4 KiB 한 페이지였습니다. Phase 13과 별개이며 전체 검증과 첫 응답은 제외합니다.|Windows x64 · Ryzen 7 7800X3D. MIRACL-ko 0~199,999행 측정, 다음 50,000행 예열. Full Frozen은 5.84 MiB 스냅샷을 공유합니다. 처리량은 두 프로세스 중앙값이며 구축 비용은 제외했습니다. 604.36 MB 전체 스트레스와 별도 실험입니다.',['4A','6A','13','14','open-dict']).replace('</details>',table(['스레드','Frozen MB/s','Off MB/s','Frozen 최대 WS MiB','Off 최대 WS MiB'],data['Full Frozen'].map(([t,v,p],i)=>[t,v,data['Full Off'][i][1],p,data['Full Off'][i][2]]))+'</details>');
}
const schema={
 search:{split:splits,metric:searchKeys,scope:{all:1,morph:1}},
 spacing:{runtime:{python:1,rust:1},split:[0,1,2]},
 morph:{engine:engines,runtime,metric:morphKeys,quality:{ud:1,klue:1},min:{60:1,0:1}},
 nlp:{sub:subs},scale:{mode:{Packed:1,Owned:1}}
};
export function dashboard(d){
 const chart=$('chart'),views=$('views');
 function parse(q){
  const tab=Object.hasOwn(tabs,q.tab)?q.tab:'search',state={tab};
  for(const [k,opts] of Object.entries(schema[tab]))state[k]=Object.keys(opts).includes(q[k])?q[k]:k==='min'?'60':Object.keys(opts)[0];
  if(tab==='morph'&&d.arena.views[Object.keys(runtime).indexOf(state.runtime)].includes(q.point))state.point=q.point;
  return state;
 }
 let s=parse(Object.fromEntries(new URLSearchParams(location.search)));
 function render(){
  views.innerHTML=choices('tab',tabs,s.tab);
  chart.dataset.tab=s.tab;
  chart.innerHTML=({search,spacing,morph,nlp,scale:scaling})[s.tab](d,s);
 }
 function change(next,scroll=false){
  s=parse(next);
  history.replaceState(null,'','?'+new URLSearchParams(s)+'#dashboard');
  render();if(scroll)$('dashboard').scrollIntoView();
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="?tab="]');
  if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();change(Object.fromEntries(new URL(a.href).searchParams),true);return}
  const el=e.target.closest('[data-key]');if(!el)return;
  const {key,choice}=el.dataset;
  const next=key==='tab'?{tab:choice}:{...s,[key]:choice};
  if(key==='engine'||key==='runtime')delete next.point;
  if(key==='point'&&!choice.startsWith('fk_'))next.engine=choice.startsWith('spacy')?'spacy':choice;
  const zoom=el.closest('svg')?.dataset.max;
  change(next);
  const parent=zoom?chart.querySelector('svg[data-max="'+zoom+'"]'):$('dashboard');
  parent?.querySelector('[data-key="'+key+'"][data-choice="'+choice+'"]')?.focus({preventScroll:true});
 });
 chart.onkeydown=e=>{if(e.target.matches('g[data-key]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}};
 chart.onchange=e=>{if(e.target.id==='metric'){change({...s,metric:e.target.value});$('metric').focus({preventScroll:true})}};
 let width=chart.clientWidth;
 new ResizeObserver(()=>{if(width!==chart.clientWidth){width=chart.clientWidth;if(['morph','scale'].includes(s.tab))render()}}).observe(chart);
 render();
}
