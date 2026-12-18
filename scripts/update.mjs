// 多摩川(場番号5)だけを Boatrace Open API から取り出して data/ に保存する
import fs from 'node:fs';
const BASE='https://boatraceopenapi.github.io/api/v1/', ST='5', START='2026-01-01';
const ymd=d=>d.toISOString().slice(0,10);
const add=(s,n)=>ymd(new Date(Date.parse(s)+n*864e5));
const today=ymd(new Date(Date.now()+9*36e5)); // JST
const rd=(f,d)=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return d}};
const w=(f,o)=>{const s=JSON.stringify(o);if(!fs.existsSync(f)||fs.readFileSync(f,'utf8')!==s)fs.writeFileSync(f,s)};
// null=データなし(404) / undefined=通信エラー
async function get(d){
  const u=`${BASE}${d.slice(0,4)}/${d.replaceAll('-','')}.json`;
  for(let i=0;i<3;i++){
    try{const r=await fetch(u);if(r.status===404)return null;if(r.ok)return await r.json();}catch{}
    await new Promise(r=>setTimeout(r,1500));
  }
}
const stad=j=>j?.programs?.stadiums?.[ST];
const slim=r=>{const pv=r.preview?.racers||{};return{n:r.race_number,closed:r.closed_at,title:r.title,
  racers:Object.values(r.racers||{}).map(x=>({e:x.entry_number,name:x.name,no:x.number,rank:x.rank_number_source??x.rank_number,
    st:x.average_start_timing,nw:x.national_win_rate,lw:x.local_win_rate,m:x.motor_number,m2:x.motor_top_2_percent,
    ex:pv[x.entry_number]?.exhibition_time??null,c:pv[x.entry_number]?.course_number??null}))}};
const res=r=>{
  const rs=Object.values(r.result?.racers||{}).filter(x=>x.place_number>=1&&x.place_number<=3).sort((a,b)=>a.place_number-b.place_number);
  if(!rs.length||rs[0].place_number!==1)return null;
  return{n:r.race_number,o:rs.map(x=>x.course_number),wt:r.result.water_temperature,ws:r.result.wind_speed};
};
fs.mkdirSync('data',{recursive:true});
// 1) 結果の蓄積(初回は2026-01-01から。以降は直近3日だけ取り直す)
const hist=rd('data/history.json',{days:{}});
for(let d=START;d<=today;d=add(d,1)){
  if(hist.days[d]&&d<add(today,-2))continue;
  const j=await get(d); if(j===undefined)continue;
  hist.days[d]=Object.values(stad(j)?.races||{}).map(res).filter(Boolean);
}
w('data/history.json',hist);
// 2) 月別集計
const months={};
for(const[d,rs]of Object.entries(hist.days))for(const r of rs){
  const m=months[d.slice(0,7)]??={races:0,w:[0,0,0,0,0,0],wt:[],ws:[]};
  m.races++; const c=r.o[0]; if(c>=1&&c<=6)m.w[c-1]++;
  if(r.wt!=null)m.wt.push(r.wt); if(r.ws!=null)m.ws.push(r.ws);
}
const avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10:null;
for(const m of Object.values(months)){m.wt=avg(m.wt);m.ws=avg(m.ws);}
w('data/stats.json',{months});
// 3) 今日・明日の出走表
const days=[];
for(const d of [today,add(today,1)]){
  const j=await get(d); if(j===undefined)continue;
  const s=stad(j), races=Object.values(s?.races||{}).map(slim);
  days.push({date:d,held:j===null?null:races.length>0,races});
}
w('data/tamagawa.json',{days});
