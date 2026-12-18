// 公式「競走成績」(Kファイル)から、st3 / nige / tama / deme の4つの集計を data/ に作る
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const START='2021-01-01',MAXMIN=240,NB=29;
const F={st:'data/st3.json',nige:'data/nige.json',tama:'data/tama.json',deme:'data/deme.json'};
const ymd=d=>d.toISOString().slice(0,10);
const add=(s,n)=>ymd(new Date(Date.parse(s)+n*864e5));
const today=ymd(new Date(Date.now()+9*36e5));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rd=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}};
async function getK(d){
  const u=`https://www1.mbrace.or.jp/od2/K/${d.slice(0,4)}${d.slice(5,7)}/k${d.slice(2,4)}${d.slice(5,7)}${d.slice(8,10)}.lzh`;
  for(let i=0;i<3;i++){
    try{const r=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0'}});if(r.status===404)return null;if(r.ok)return Buffer.from(await r.arrayBuffer());}catch{}
    await sleep(2000);
  }
}
function unlzh(buf){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'k-'));
  fs.writeFileSync(path.join(dir,'a.lzh'),buf);
  execFileSync('lha',['x','a.lzh'],{cwd:dir,stdio:'ignore'});
  const n=fs.readdirSync(dir).find(x=>/\.txt$/i.test(x));
  const b=fs.readFileSync(path.join(dir,n));
  fs.rmSync(dir,{recursive:true,force:true});
  return new TextDecoder('shift_jis').decode(b);
}
// 決まり手: 0逃げ 1差し 2まくり 3まくり差し 4抜き 5恵まれ (-1=不明)
const TQ=s=>/まくり差し|捲り差し/.test(s)?3:/まくり|捲り/.test(s)?2:/差し/.test(s)?1:/逃げ/.test(s)?0:/抜き/.test(s)?4:/恵まれ/.test(s)?5:-1;
function parse(text){
  const races=[];let venue='',cur=null;
  const flush=()=>{if(cur&&cur.rows.length)races.push(cur);cur=null};
  for(const line of text.split(/\r?\n/)){
    let m=line.match(/^(\d\d)KBGN/);if(m){flush();venue=m[1];continue}
    if(/^\d\dKEND/.test(line)){flush();venue='';continue}
    if(/着\s+艇\s+登番/.test(line)){flush();const t=line.match(/ﾚｰｽﾀｲﾑ\s*(\S*)/);cur={venue,tk:t?TQ(t[1]):-1,rows:[]};continue}
    if(!cur)continue;
    if(/^\s*単勝/.test(line)){flush();continue}
    const r=line.match(/^\s*(\S+)\s+([1-6])\s+(\d{4})\s+.*?(\d{1,2})\s+(\d{1,2})\s+(\d\.\d\d)\s+([1-6])\s+(\S+)/);
    if(r)cur.rows.push({no:r[3],place:/^0[1-6]$/.test(r[1])?+r[1]:0,course:+r[7],st:/^\d\.\d\d$/.test(r[8])?+r[8]:null});
  }
  flush();return races;
}
const z6=()=>[0,0,0,0,0,0];
let S_=rd(F.st),N_=rd(F.nige),T_=rd(F.tama),D_=rd(F.deme);
const list=[S_,N_,T_,D_];
if(!list.every(x=>x&&x.src==='K')||new Set(list.map(x=>x.through)).size!==1){
  const t0=add(START,-1);
  S_={src:'K',through:t0,racers:{}};
  N_={src:'K',through:t0,racers:{},tm:{},g:{inn:[0,0],c:Array.from({length:6},()=>[0,0])}};
  T_={src:'K',through:t0,m:{}};
  D_={src:'K',through:t0,a:Array(1296).fill(0),t:Array(1296).fill(0)};
}
function addRace(r,d){
  const mo=d.slice(0,7),isT=r.venue==='05';
  const sr=r.rows.filter(x=>x.st!=null);
  if(sr.length){
    const best=Math.min(...sr.map(x=>x.st));
    for(const x of sr){
      const p=((S_.racers[x.no]??={})[x.course]??={n:0,s:0,r:0,ok:0,late:0,h:Array(NB).fill(0)});
      const dl=x.st-best;
      p.n++;p.s=Math.round((p.s+x.st)*1000)/1000;p.r+=1+sr.filter(y=>y.st<x.st).length;
      if(dl<=0.0401)p.ok++;
      if(dl>=0.0799)p.late++;
      p.h[Math.min(NB-1,Math.round(x.st*100))]++;
    }
  }
  const fr=r.rows.filter(x=>x.place>=1),win=fr.find(x=>x.place===1);
  if(!win)return;
  const tk=r.tk,nige=win.course===1&&tk===0;
  N_.g.inn[0]++;if(nige)N_.g.inn[1]++;
  if(isT){
    const m=(N_.tm[mo]??={n:0,nige:0});m.n++;if(nige)m.nige++;
    const q=(T_.m[mo]??={n:0,c:Array.from({length:6},z6)});q.n++;if(tk>=0)q.c[win.course-1][tk]++;
  }
  for(const x of fr){
    N_.g.c[x.course-1][0]++;if(x===win)N_.g.c[x.course-1][1]++;
    const p=((N_.racers[x.no]??={})[x.course]??={n:0,w:0,s2:0,s3:0,t:z6(),l:z6(),tn:0,tg:0});
    p.n++;
    if(x===win){p.w++;if(tk>=0)p.t[tk]++}else if(tk>=0)p.l[tk]++;
    if(x.place===2)p.s2++;
    if(x.place===3)p.s3++;
    if(isT){p.tn++;if(x===win&&tk===0)p.tg++}
  }
  const a=fr.find(x=>x.place===1),b=fr.find(x=>x.place===2),c=fr.find(x=>x.place===3);
  if(a&&b&&c&&tk>=0){const i=((tk*6+a.course-1)*6+b.course-1)*6+c.course-1;D_.a[i]++;if(isT)D_.t[i]++}
}
const t0=Date.now();let day=0,nR=0;
for(let d=add(S_.through,1);d<today;d=add(d,1)){
  if(Date.now()-t0>MAXMIN*6e4){console.log('時間がきたので、ここまでを保存します');break}
  const b=await getK(d);
  if(b===undefined){console.log('通信エラーのため停止',d);break}
  if(b){
    let text;
    try{text=unlzh(b)}catch(e){console.log('解凍に失敗したため停止',d,String(e).slice(0,100));break}
    for(const r of parse(text)){addRace(r,d);nR++}
  }
  S_.through=N_.through=T_.through=D_.through=d;day++;
  if(day%50===0)console.log(d,'処理済みレース数',nR);
  await sleep(700);
}
fs.mkdirSync('data',{recursive:true});
fs.writeFileSync(F.st,JSON.stringify(S_));
fs.writeFileSync(F.nige,JSON.stringify(N_));
fs.writeFileSync(F.tama,JSON.stringify(T_));
fs.writeFileSync(F.deme,JSON.stringify(D_));
console.log(`完了 through=${S_.through} 今回の日数=${day} 今回のレース数=${nR}`);
