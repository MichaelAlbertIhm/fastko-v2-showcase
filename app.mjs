import {playground} from './playground.mjs';
import {dashboard} from './dashboard.mjs';
const $=id=>document.getElementById(id);
function theme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light';
 $('theme').setAttribute('aria-label',dark?'라이트 모드':'다크 모드');
 $('theme').innerHTML=dark?'☀':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/></svg>';
}
theme(localStorage.theme==='dark');
$('theme').onclick=()=>{theme(document.documentElement.dataset.theme!=='dark');localStorage.theme=document.documentElement.dataset.theme};
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')};
const nav=[...$('nav').children];function update(){const cur=nav.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<135).at(-1)||nav[0];nav.forEach(a=>a.classList.toggle('active',a===cur))}
addEventListener('scroll',update,{passive:true});update();
const plate='M-174 -8 Q-190 0 -174 8 L-14 94 Q0 101 14 94 L174 8 Q190 0 174 -8 L14 -94 Q0 -101 -14 -94Z';
const slab=(y,top,side,edge)=>'<g transform="translate(294 '+y+')"><path fill="'+side+'" stroke="'+edge+'" d="M-182 0v15q0 5 8 9l160 86q14 7 28 0l160-86q8-4 8-9V0Z"/><path d="'+plate+'" fill="'+top+'" stroke="'+edge+'" stroke-width="1.6"/></g>';
const ray=(x,y,dir,i)=>'<g transform="translate('+x+' '+y+') scale('+dir+' 1)"><path d="M0 0l76 -41h65l51 -28" fill="none" stroke="#5a8cfc" stroke-width="1.3"/><circle cx="0" r="4" fill="#3776ff"/><circle cx="192" cy="-69" r="4" fill="#fff" stroke="#528aff" stroke-width="2"/></g>';
$('art').innerHTML='<svg viewBox="0 0 580 460"><defs><pattern id="mesh" width="46" height="25" patternUnits="userSpaceOnUse"><path d="M0 0L46 25M0 25L46 0" stroke="#598fff" stroke-width=".65" opacity=".23"/><circle cx="23" cy="12.5" r="1.3" fill="#78a4fe"/></pattern><linearGradient id="blue" x1="0" x2="1" y2="1"><stop stop-color="#79c6ff"/><stop offset=".43" stop-color="#367cff"/><stop offset="1" stop-color="#0b30dd"/></linearGradient><linearGradient id="edge"><stop stop-color="#256aff"/><stop offset=".49" stop-color="#0e46f4"/><stop offset=".51" stop-color="#142fcb"/><stop offset="1" stop-color="#3770fc"/></linearGradient><linearGradient id="glass" x2="1" y2=".7"><stop stop-color="#fff"/><stop offset="1" stop-color="#90c3ff" stop-opacity=".85"/></linearGradient><radialGradient id="halo"><stop stop-color="#3d7bff" stop-opacity=".35"/><stop offset="1" stop-color="#4787ff" stop-opacity="0"/></radialGradient></defs><ellipse cx="290" cy="295" rx="269" ry="158" fill="url(#halo)"/><rect y="40" width="580" height="385" fill="url(#mesh)" opacity=".65"/>'+ray(207,143,-1)+ray(367,151,1)+ray(398,300,1)+ray(197,324,-1)+slab(296,'url(#glass)','#679ef5','#538bf2')+slab(248,'url(#glass)','#99bfff','#568fff')+slab(193,'url(#glass)','#77adff','#fff')+slab(140,'url(#blue)','url(#edge)','#a2dbff')+'<g transform="matrix(1 .54 -1 .54 294 140)" fill="white"><rect x="-78" y="-78" width="156" height="156" fill="none" stroke="white" stroke-opacity=".55" stroke-width="1.6" rx="12"/><text y="36" font-size="103" font-weight="900" text-anchor="middle">한</text></g>'+[0,1,2,3].map(i=>'<circle cx="'+(422+i*10)+'" cy="'+(181-i*5.4)+'" r="2.4" fill="#a4ffff"/>').join('')+'<g font-family="Consolas,monospace" font-size="13" font-weight="bold" fill="currentColor">'+[[25,64,'한글 / NNG'],[458,73,'UTF-16'],[484,327,'WASM'],[40,355,'SEARCH']].map(([x,y,s])=>'<text x="'+x+'" y="'+y+'">'+s+'</text>').join('')+'</g></svg>';
function tabs(id,names,fn){
 const el=$(id);el.innerHTML=names.map(n=>'<button>'+n+'</button>').join('');
 [...el.children].forEach((b,i)=>b.onclick=()=>{[...el.children].forEach(t=>t.setAttribute('aria-pressed',t===b));fn(i)});el.children[0].click()
}
const snippets=[
`use fastko_lexicon::Image;
use fastko_morph::{Detail, MorphWorker};

fn main() {
    let data = std::fs::read("open-ccbysa4.fkv2").unwrap();
    let worker = MorphWorker::new(Image::open_strict(data).unwrap());
    let result = worker.analyze_packed("서울에서 기차를 탔다.", Detail::All).unwrap();
    for t in result.tokens() {
        println!("{} / {}", t.lemma, t.pos);
    }
}`,
`from fastko_v2 import FastkoEngine

with FastkoEngine("open-ccbysa4.fkv2", trusted_mmap=False) as engine:
    print(engine.analyze("서울에서 기차를 탔다."))`,
`#include "fastko_v2.h"
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *path = "open-ccbysa4.fkv2", *s = "서울에서 기차를 탔다.";
    FastkoHandle img = fastko_image_open_strict(path, strlen(path));
    if (!img) return 1;
    FastkoHandle w = fastko_morph_worker_new(img);
    fastko_image_free(img);
    if (!w) return 1;
    FastkoBuf b = fastko_morph_analyze(w, s, strlen(s));
    if (b.data) {
        fwrite(b.data, 1, b.len, stdout);
        fastko_buf_free(b);
    } else fputs(fastko_last_error(), stderr);
    fastko_morph_worker_free(w);
    return 0;
}`,
`import { createFastko } from "./fastko.mjs";

const assets = ["nlp.wasm", "open-ccbysa4.fkv2", "open-ner.fkn1",
                "open-dep.fkd1", "search.fkv2"];
const [wasm, ...models] = await Promise.all(assets.map(async name => {
    const r = await fetch("./assets/" + name);
    if (!r.ok) throw Error(name);
    return r.arrayBuffer();
}));
const engine = await createFastko(wasm);
engine.initNlp(...models);
console.log(engine.ner("서울에서 김민수가 3시에 출발했다."));`];
tabs('languages',['Rust','Python','C ABI','Browser WASM'],i=>$('sample').textContent=snippets[i]);
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('sample').textContent);$('copy').textContent='복사 완료'}catch{$('copy').textContent='직접 선택해 복사하세요'}setTimeout(()=>$('copy').textContent='코드 복사',1800)};
$('layers').innerHTML=Object.entries({Core:'core map',Lexicon:'lexicon',Morph:'morph space',Search:'search query rerank ss2','NLP':'ner dep person semantic ocr-lm',Bindings:'cabi wasm'}).map(([layer,a])=>'<div><b>'+layer+'</b>'+a.split(' ').map(n=>'<span>fastko-'+n+'</span>').join('')+'</div>').join('');
const [data,manifest]=await Promise.all(['benchmarks','manifest'].map(async n=>(await fetch('./'+n+'.json')).json()));
const size=(manifest.total.br/1e6).toFixed(1);
$('kpi').innerHTML=[[data.cold.toFixed(3),'ms','Full 사전 열기','trusted mmap · 우선순위 상향'],[data.scaling.Packed['Full Frozen'][3][1],'MB/s','12스레드 처리량','Full Frozen · Packed'],[data.hon.p95.toFixed(3),'ms','검색 지연 p95','혼천 · PDF 10,840쪽'],[data.ss2.bmx.toFixed(4),'','BMX nDCG@10','SS2 · 약 149만 문단'],['0','개','외부 의존성','q11 압축 시 '+size+' MB']].map(([n,u,t,d])=>'<div><b>'+t+'</b><strong>'+n+' <small>'+u+'</small></strong><span>'+d+'</span></div>').join('');
$('provenance').textContent='100% CC BY-SA 4.0 클린룸 공개 사전 (465 KB Br)과 재학습한 NER·구문 모델을 사용합니다. 합성 검색 사전과 WASM 포함 원본 '+(manifest.total.raw/1e6).toFixed(2)+' MB · Brotli q11 비교값 '+size+' MB · 입력 문장 서버 전송 0건';
const l=data.limits;
$('limits').innerHTML=[['학습 중복','기존 GSD 진단 표적 '+l.total+'개 중 '+l.gsd+'개가 훈련 자료와 겹칩니다. 미관측 정확도로 해석할 수 없습니다.'],['미등록 인명','공개 사전에 없는 인명 재현율은 Open '+l.missingOpen+'%, Full '+l.missingFull+'%입니다. Compact-v2도 별도 모델입니다.'],['모순과 답변 가능성','KLUE-NLI Full 모순 재현율은 '+l.recall.toFixed(2)+'%입니다. '+l.priorF1.toFixed(2)+'%는 이전 F1입니다. KLUE-MRC 답변 불가 판별 AUROC는 '+l.auroc.toFixed(3)+'입니다.'],['긴 무공백 입력','약 10 KB의 무공백 한글 스트레스(5b)에서 분절량과 지연이 크게 늘었습니다. 공백 복원으로 처리량이 개선되지 않았습니다.']].map(([h,p])=>'<div><b>'+h+'</b><p>'+p+'</p></div>').join('');
dashboard(data,tabs);
playground(manifest,tabs).catch(e=>{$('ready').textContent='초기화 실패 · '+e.message;console.error(e)});