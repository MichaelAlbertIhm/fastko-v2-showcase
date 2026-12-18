import {playground} from './playground.d579636da39d.mjs';
import {dashboard} from './dashboard.2fb2f8f6be65.mjs';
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
`import { createFastko } from "./fastko.2e40f837b69b.mjs";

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

let previewMode;
for(const a of document.querySelectorAll('[data-mode]'))a.onclick=()=>{
 previewMode=Number(a.dataset.mode);
 $('modes').children[previewMode]?.click();
};
const [data,manifest]=await Promise.all(['./benchmarks.9156e5389b72.json','./manifest.da4e0ea52c6f.json'].map(async path=>{
 const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()
}));
$('provenance').textContent='Open CC BY-SA 4.0 공개 사전 465 KB Br · 재학습 NER·구문 모델, 합성 검색 사전과 WASM 포함 원본 10.97 MB · 압축 비교값 3.80 MB Br / 4.47 MiB gzip. 입력은 이 탭에서 처리합니다. 현재 4개 모드에 자동 띄어쓰기는 포함되지 않습니다.';
const l=data.limits;
$('limits').innerHTML=[['학습 중복','기존 GSD 진단 표적 '+l.total+'개 중 '+l.gsd+'개가 훈련 자료와 겹칩니다. 미관측 정확도로 해석할 수 없습니다.'],['미등록 인명','공개 사전에 없는 인명 재현율은 Open '+l.missingOpen+'%, Full '+l.missingFull+'%입니다.'],['모순과 답변 가능성','KLUE-NLI Full 모순 재현율은 '+l.recall.toFixed(2)+'%입니다. '+l.priorF1.toFixed(2)+'%는 이전 F1입니다. KLUE-MRC 답변 불가 판별 AUROC는 '+l.auroc.toFixed(3)+'입니다.'],['긴 무공백 입력','약 10 KB의 무공백 한글 스트레스(5b)에서 분절량과 지연이 크게 늘었습니다. 공백 복원으로 처리량이 개선되지 않았습니다.']].map(([h,p])=>'<div><b>'+h+'</b><p>'+p+'</p></div>').join('');
dashboard(data);
playground(manifest,tabs).then(()=>{
 if(previewMode!=null)$('modes').children[previewMode].click();
 const dest=location.hash.slice(1)|| (new URLSearchParams(location.search).has('tab')?'dashboard':'');
 if(dest==='dashboard'||dest==='play')$(dest).scrollIntoView();
 const current=$('browserInit');if(current)current.textContent=$('ready').textContent;
}).catch(e=>{$('ready').textContent='초기화 실패 · '+e.message;console.error(e)});