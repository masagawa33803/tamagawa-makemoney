// 多摩川(場番号5)の「1着のコース × 決まり手」を月別に data/tama.json にためる
import fs from 'node:fs';
const BASE='https://boatraceopenapi.github.io/api/v1/', START='2026-01-01', F='data/tama.json';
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
const T=r=>{
  const s=String(r.result?.technique_number_source??'');
  if(/まくり差し|捲り差し/.test(s))return 3;
  if(/まくり|捲り/.test(s))return 2;
  if(/差し/.test(s))return 1;
  if(/逃げ/.test(s))return 0;
  if(/抜き/.test(s))return 4;
  if(/恵まれ/.test(s))return 5;
  const k=r.result?.technique_number; return k>=1&&k<=6?k-1:-1;
};
fs.mkdirSync('data',{recursive:true});
const st=rd(F,{through:add(START,-1),m:{}});
const before=st.through;
for(let d=add(st.through,1);d<today;d=add(d,1)){
  const j=await get(d); if(j===undefined)break;
  for(const r of Object.values(j?.programs?.stadiums?.['5']?.races||{})){
    const win=Object.values(r.result?.racers||{}).find(x=>x.place_number===1&&x.course_number>=1&&x.course_number<=6);
    if(!win)continue;
    const tk=T(r),m=st.m[d.slice(0,7)]??={n:0,c:Array.from({length:6},()=>[0,0,0,0,0,0])};
    m.n++; if(tk>=0)m.c[win.course_number-1][tk]++;
  }
  st.through=d;
}
if(st.through!==before||!fs.existsSync(F))fs.writeFileSync(F,JSON.stringify(st));
