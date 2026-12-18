// 月ごとの平均ST(多摩川=mt、全国=ma)を data/stm.json にためる(0.30以下のみ)
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {execFileSync} from 'node:child_process';
const START='2021-01-01',F='data/stm.json';
const ymd=d=>d.toISOString().slice(0,10),add=(s,n)=>ymd(new Date(Date.parse(s)+n*864e5));
const today=ymd(new Date(Date.now()+9*36e5)),sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function getK(d){
  const u=`https://www1.mbrace.or.jp/od2/K/${d.slice(0,4)}${d.slice(5,7)}/k${d.slice(2,4)}${d.slice(5,7)}${d.slice(8,10)}.lzh`;
  for(let i=0;i<3;i++){try{const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0'}});if(r.status===404)return null;if(r.ok)return Buffer.from(await r.arrayBuffer())}catch{}await sleep(2000)}
}
function unlzh(b){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'k-'));fs.writeFileSync(path.join(dir,'a.lzh'),b);
  execFileSync('lha',['x','a.lzh'],{cwd:dir,stdio:'ignore'});
  const n=fs.readdirSync(dir).find(x=>/\.txt$/i.test(x));
  const t=new TextDecoder('shift_jis').decode(fs.readFileSync(path.join(dir,n)));
  fs.rmSync(dir,{recursive:true,force:true});return t;
}
let st=null;try{st=JSON.parse(fs.readFileSync(F,'utf8'))}catch{}
if(!st)st={through:add(START,-1),mt:{},ma:{}};
const t0=Date.now(),R2=x=>Math.round(x*100)/100;
for(let d=add(st.through,1);d<today;d=add(d,1)){
  if(Date.now()-t0>240*6e4){console.log('時間がきたので保存します');break}
  const b=await getK(d);if(b===undefined){console.log('通信エラーで停止',d);break}
  if(b){
    let tx;try{tx=unlzh(b)}catch(e){console.log('解凍失敗',d);break}
    let v='';const mo=d.slice(0,7);
    for(const l of tx.split(/\r?\n/)){
      const m=l.match(/^(\d\d)KBGN/);if(m){v=m[1];continue}
      const r=l.match(/^\s*(\S+)\s+([1-6])\s+(\d{4})\s+.*?(\d{1,2})\s+(\d{1,2})\s+(\d\.\d\d)\s+([1-6])\s+(\d\.\d\d)/);
      if(!r)continue;const s=+r[8];if(s>0.30)continue;
      const a=st.ma[mo]??={n:0,s:0};a.n++;a.s=R2(a.s+s);
      if(v==='05'){const t=st.mt[mo]??={n:0,s:0};t.n++;t.s=R2(t.s+s)}
    }
  }
  st.through=d;await sleep(700);
}
fs.mkdirSync('data',{recursive:true});fs.writeFileSync(F,JSON.stringify(st));console.log('完了',st.through);
