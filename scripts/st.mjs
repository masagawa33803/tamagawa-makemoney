// 全24場の結果から、選手ごとのST分布を data/st.json にためる(前日まで・1日1回だけ処理)
import fs from 'node:fs';
const BASE='https://boatraceopenapi.github.io/api/v1/', START='2026-01-01', NB=15;
const ymd=d=>d.toISOString().slice(0,10);
const add=(s,n)=>ymd(new Date(Date.parse(s)+n*864e5));
const today=ymd(new Date(Date.now()+9*36e5));
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return d}};
async function get(d){
  const u=`${BASE}${d.slice(0,4)}/${d.replaceAll('-','')}.json`;
  for(let i=0;i<3;i++){
    try{const r=await fetch(u);if(r.status===404)return null;if(r.ok)return await r.json();}catch{}
    await new Promise(r=>setTimeout(r,1500));
  }
}
fs.mkdirSync('data',{recursive:true});
const st=rd('data/st.json',{through:add(START,-1),racers:{}});
const before=st.through;
for(let d=add(st.through,1);d<today;d=add(d,1)){
  const j=await get(d); if(j===undefined)break;
  for(const s of Object.values(j?.programs?.stadiums||{}))for(const r of Object.values(s.races||{})){
    const rs=Object.values(r.result?.racers||{}).filter(x=>x.number&&typeof x.start_timing==='number'&&x.start_timing>=0);
    for(const x of rs){
      const o=Math.min(5,rs.filter(y=>y.start_timing<x.start_timing).length);
      const p=st.racers[x.number]??={n:0,sum:0,h:Array(6*NB).fill(0)};
      p.n++; p.sum=Math.round((p.sum+x.start_timing)*1000)/1000;
      p.h[o*NB+Math.min(NB-1,Math.floor(x.start_timing/0.02))]++;
    }
  }
  st.through=d;
}
if(st.through!==before||!fs.existsSync('data/st.json'))fs.writeFileSync('data/st.json',JSON.stringify(st));
