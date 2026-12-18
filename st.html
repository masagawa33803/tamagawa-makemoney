// 全24場の結果から、選手×進入コース別のST分布・順位を data/st3.json にためる(前日まで・1日1回だけ処理)
import fs from 'node:fs';
const BASE='https://boatraceopenapi.github.io/api/v1/', START='2026-01-01', NB=29, F='data/st3.json';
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
const st=rd(F,{through:add(START,-1),racers:{}});
const before=st.through;
for(let d=add(st.through,1);d<today;d=add(d,1)){
  const j=await get(d); if(j===undefined)break;
  for(const s of Object.values(j?.programs?.stadiums||{}))for(const r of Object.values(s.races||{})){
    const rs=Object.values(r.result?.racers||{}).filter(x=>x.number&&typeof x.start_timing==='number'&&x.start_timing>=0&&x.course_number>=1&&x.course_number<=6);
    if(!rs.length)continue;
    const best=Math.min(...rs.map(x=>x.start_timing));
    for(const x of rs){
      const p=((st.racers[x.number]??={})[x.course_number]??={n:0,s:0,r:0,ok:0,late:0,h:Array(NB).fill(0)});
      const dl=x.start_timing-best;
      p.n++; p.s=Math.round((p.s+x.start_timing)*1000)/1000;
      p.r+=1+rs.filter(y=>y.start_timing<x.start_timing).length;
      if(dl<=0.0401)p.ok++;
      if(dl>=0.0799)p.late++;
      p.h[Math.min(NB-1,Math.round(x.start_timing*100))]++;
    }
  }
  st.through=d;
}
if(st.through!==before||!fs.existsSync(F))fs.writeFileSync(F,JSON.stringify(st));
