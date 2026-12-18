// 全24場の結果から、選手×コース別の勝ち方(決まり手)と、多摩川の月別逃げ率を data/nige.json にためる
import fs from 'node:fs';
const BASE='https://boatraceopenapi.github.io/api/v1/', START='2026-01-01', F='data/nige.json';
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
// 決まり手: 0逃げ 1差し 2まくり 3まくり差し 4抜き 5恵まれ (-1=不明)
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
const z=()=>[0,0,0,0,0,0];
fs.mkdirSync('data',{recursive:true});
const st=rd(F,{through:add(START,-1),racers:{},tm:{},g:{inn:[0,0],c:Array.from({length:6},()=>[0,0])}});
const before=st.through;
for(let d=add(st.through,1);d<today;d=add(d,1)){
  const j=await get(d); if(j===undefined)break;
  for(const[sk,s]of Object.entries(j?.programs?.stadiums||{}))for(const r of Object.values(s.races||{})){
    const rs=Object.values(r.result?.racers||{}).filter(x=>x.number&&x.course_number>=1&&x.course_number<=6&&x.place_number>=1);
    const win=rs.find(x=>x.place_number===1); if(!win)continue;
    const tk=T(r),isT=sk==='5',nige=win.course_number===1&&tk===0;
    st.g.inn[0]++; if(nige)st.g.inn[1]++;
    if(isT){const m=st.tm[d.slice(0,7)]??={n:0,nige:0};m.n++;if(nige)m.nige++;}
    for(const x of rs){
      st.g.c[x.course_number-1][0]++; if(x===win)st.g.c[x.course_number-1][1]++;
      const p=((st.racers[x.number]??={})[x.course_number]??={n:0,w:0,s2:0,s3:0,t:z(),l:z(),tn:0,tg:0});
      p.n++;
      if(x===win){p.w++;if(tk>=0)p.t[tk]++}else if(tk>=0)p.l[tk]++;
      if(x.place_number===2)p.s2++;
      if(x.place_number===3)p.s3++;
      if(isT){p.tn++;if(x===win&&tk===0)p.tg++}
    }
  }
  st.through=d;
}
if(st.through!==before||!fs.existsSync(F))fs.writeFileSync(F,JSON.stringify(st));
