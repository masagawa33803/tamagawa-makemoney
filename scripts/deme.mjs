// 決まり手×1着コース×2着コース×3着コースの回数を data/deme.json にためる(a=全国、t=多摩川)
import fs from 'node:fs';
const BASE='https://boatraceopenapi.github.io/api/v1/', START='2026-01-01', F='data/deme.json';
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
const st=rd(F,{through:add(START,-1),a:Array(1296).fill(0),t:Array(1296).fill(0)});
const before=st.through;
for(let d=add(st.through,1);d<today;d=add(d,1)){
  const j=await get(d); if(j===undefined)break;
  for(const[sk,s]of Object.entries(j?.programs?.stadiums||{}))for(const r of Object.values(s.races||{})){
    const rs=Object.values(r.result?.racers||{}),f=n=>rs.find(x=>x.place_number===n);
    const p=[f(1),f(2),f(3)]; if(p.some(x=>!x))continue;
    const tk=T(r); if(tk<0)continue;
    const c=p.map(x=>x.course_number); if(c.some(v=>!(v>=1&&v<=6)))continue;
    const i=((tk*6+c[0]-1)*6+c[1]-1)*6+c[2]-1;
    st.a[i]++; if(sk==='5')st.t[i]++;
  }
  st.through=d;
}
if(st.through!==before||!fs.existsSync(F))fs.writeFileSync(F,JSON.stringify(st));
