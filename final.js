var viewStAct=viewSt;
let STM=null;
const TY={nige:.7,kiwami:.8,gap:.08,top:.3};
const gs=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(6.2832*R());
function stOff(mm){
  if(!STM)return 0;
  const sg=f=>{let n=0,s=0;for(const[k,v]of Object.entries(STM.mt))if(f(k)){n+=v.n;s+=v.s}return{n,m:n?s/n:0}};
  const C='2026-04',pm=sg(k=>k>=C&&k.slice(5)===mm),qm=sg(k=>k<C&&k.slice(5)===mm),po=sg(k=>k>=C),pr=sg(k=>k<C);
  let N=0,S0=0;for(const v of Object.values(STM.ma)){N+=v.n;S0+=v.s}
  const est=pm.n>=150?pm.m:(qm.n>=150&&po.n>=500&&pr.n>=500?qm.m+po.m-pr.m:(po.n>=500?po.m:null));
  return est==null||!N?0:est-S0/N;
}
function mkSmp(no,c,off){
  const s=ST.racers[no]?.[c];
  if(!s||s.n<10)return()=>Math.max(0,GM[c-1]+off+.04*gs());
  const h=s.h.slice(0,28);let k=h.map(v=>v/s.n>=.05?v:0);
  if(!k.some(v=>v)){const m=Math.max(...h);k=h.map(v=>v===m?v:0)}
  return()=>Math.max(0,(pick(k)+R()-.5)/100+off);
}
base=function(boats,date){
  const b1=boats.find(b=>b.c===1),p=S.racers[b1.no]?.[1],n=p?p.n:0,mm=date.slice(5,7);
  let mn=0,mg=0;for(const k in S.tm)if(k.slice(5)===mm){mn+=S.tm[k].n;mg+=S.tm[k].nige}
  const rr=sh(p?p.t[0]:0,n,g0,10),mr=sh(mg,mn,tmAll,20),tr=sh(p?p.tg:0,p?p.tn:0,rr,10);
  const bs=.4*rr+.35*mr+.25*tr;let sa=0,sg=0;
  boats.forEach(b=>{if(b.c>=2){const q=S.racers[b.no]?.[b.c];b.a=sh(q?q.w:0,q?q.n:0,gc[b.c-1],10);sa+=b.a;sg+=gc[b.c-1]}});
  const ratio=sa/sg;return{pf:1/(1+Math.exp(-(Math.log(bs/(1-bs))-.7*Math.log(ratio)))),bs,ratio};
};
const _s0=sim;
sim=function(boats,L0,N=10000){
  if(sm!=='sim')return _s0(boats,L0,N);
  const off=stOff(D.days[di].date.slice(5,7)),i1=boats.findIndex(b=>b.c===1),z=()=>Array(6).fill(0);
  const sp=boats.map(b=>mkSmp(b.no,b.c,off)),o={N,nige:0,w:z(),t:z(),h:z(),ht:boats.map(z),tri:{},triB:{}};
  const near=boats.map((b,i)=>i).filter(i=>boats[i].c>=2&&boats[i].c<=4);
  for(let k=0;k<N;k++){
    const dev=boats.map((b,i)=>sp[i]()-GM[b.c-1]);
    const adv=near.length?near.reduce((s,i)=>s+dev[i],0)/near.length-dev[i1]:0;
    const nige=R()<1/(1+Math.exp(-(L0+12*adv)));let w=i1,t=0;
    if(!nige){w=pickX(boats.map((b,i)=>b.a*b.m*Math.exp(-10*(dev[i]-dev[i1]))),i1,-1);t=1+pick(boats[w].pt)}
    const cw=boats[w].c-1;
    const s=pickX(boats.map((b,i)=>M2[t][cw][b.c-1]*Math.pow(b.s2/AV2[b.c-1],.7)*Math.exp(-5*dev[i])),w,-1);
    const u=pickX(boats.map((b,i)=>M3[t][cw][boats[s].c-1][b.c-1]*Math.pow(b.s3/AV3[b.c-1],.7)*Math.exp(-5*dev[i])),w,s);
    const key=`${boats[w].e}-${boats[s].e}-${boats[u].e}`;o.w[w]++;
    if(nige){o.nige++;o.tri[key]=(o.tri[key]||0)+1}else{o.t[t]++;o.h[w]++;o.ht[w][t]++;o.triB[key]=(o.triB[key]||0)+1}
  }
  LAST={o,boats};return o;
};
function stStats(bs,off){
  const NS=4000,sp=bs.map(b=>mkSmp(b.no,b.c,off)),sum=bs.map(()=>0),top=bs.map(()=>0);
  for(let k=0;k<NS;k++){const v=sp.map(f=>f()),mn=Math.min(...v);v.forEach((t,i)=>{sum[i]+=t;if(t===mn)top[i]++})}
  return bs.map((b,i)=>({m:sum[i]/NS,t:top[i]/NS}));
}
function typeCard(){
  const o=LAST.o,bs=LAST.boats,N=o.N,off=stOff(D.days[di].date.slice(5,7));
  const rr=no=>{for(const r of D.days[di].races||[])for(const x of r.racers||[])if(x.no===no)return x;return null};
  const info=bs.map(b=>rr(b.no)||{});
  const pn=o.nige/N,top=o.w.indexOf(Math.max(...o.w)),out=[];
  if(pn>=TY.nige)out.push({t:pn>=TY.kiwami?'イン逃げ鉄板・極':'イン逃げ鉄板',d:`イン逃げ率 ${P(pn)}`,c:pn>=TY.kiwami?'#c0392b':'#e67e22'});
  const nw=info.map(x=>+x.nw||0),mx=Math.max(...nw),uniq=nw.filter(v=>v===mx).length===1&&mx>0;
  const a1=info.map((x,i)=>rkL(x.rank)==='A1'?i:-1).filter(i=>i>=0);
  const byNw=uniq&&nw.indexOf(mx)===top,byA1=a1.length===1&&a1[0]===top;
  if(byNw||byA1){const why=[];if(byNw)why.push(`勝率トップ(${mx.toFixed(2)})`);if(byA1)why.push('唯一のA1');
    out.push({t:'本命筆頭',d:`${bs[top].e}号艇 ${esc(bs[top].name)}：${why.join('・')}、1着率も1位(${P(o.w[top]/N)})`,c:'#2e86c1'})}
  const ss=stStats(bs,off),mk=[];
  bs.forEach((b,i)=>{if(b.c<2)return;const j=bs.findIndex(x=>x.c===b.c-1);if(j<0)return;const df=ss[j].m-ss[i].m;
    if(df>=TY.gap&&ss[i].t>=TY.top)mk.push(`${b.e}号艇 ${esc(b.name)}：内側の${bs[j].e}号艇より平均STが${df.toFixed(2)}秒早い・最速の確率 ${P(ss[i].t)}`)});
  if(mk.length)out.push({t:'まくりチャンス',d:mk.join('<br>'),c:'#8e44ad'});
  return `<div class="c"><h2>レースのタイプ</h2>`+(out.length?out.map(x=>`<div class="r"><span style="background:${x.c};color:#fff;border-radius:6px;padding:2px 8px;font-weight:700;white-space:nowrap">${x.t}</span><span style="margin-left:8px">${x.d}</span></div>`).join(''):'<p>どのタイプにも当てはまりません（混戦）。</p>')+
   `<p class="s">イン逃げ鉄板：イン逃げ率${Math.round(TY.nige*100)}%以上（${Math.round(TY.kiwami*100)}%以上は極）／本命筆頭：勝率トップまたは唯一のA1で、1着率が1位／まくりチャンス：内側の艇より平均STが${TY.gap}秒以上早く、最速の確率${Math.round(TY.top*100)}%以上。</p></div>`;
}
function topCard(){
  let ty='';try{ty=typeCard()}catch(e){ty=''}
  const o=LAST.o,bs=LAST.boats,N=o.N,i=o.w.indexOf(Math.max(...o.w)),e=bs[i].e;
  let tot=0;const s2={},s3={};
  for(const m of[o.tri,o.triB])for(const[k,v]of Object.entries(m)){const[a,b,c]=k.split('-').map(Number);if(a!==e)continue;tot+=v;s2[b]=(s2[b]||0)+v;s3[c]=(s3[c]||0)+v}
  const tech=bs[i].c===1?[['逃げ',1]]:topK(o.ht[i].slice(1),2).filter(x=>x[0]).map(([c,k])=>[TN[k+1],c/(o.h[i]||1)]);
  const rows=bs.filter(b=>b.e!==e).map(b=>({b,a:(s2[b.e]||0)/(tot||1),c:(s3[b.e]||0)/(tot||1)})).sort((x,y)=>y.a+y.c-x.a-x.c);
  return ty+`<div class="c"><h2>本命（1着率が最も高い艇）</h2><div class="r">${badge(e)}<b style="width:auto">${esc(bs[i].name)}</b><span style="margin-left:auto">1着率 <b style="width:auto">${P(o.w[i]/N)}</b></span></div>
   <p>想定の決まり手：${tech.map(([n,v])=>`${n} ${Math.round(v*100)}%`).join(' ／ ')}</p>
   <table><tr><th>他の艇</th><th>2着内率</th><th>3着内率</th></tr>${rows.map(r=>`<tr><td class="l">${badge(r.b.e)}${esc(r.b.name)}</td><td>${P(r.a)}</td><td>${P(r.c)}</td></tr>`).join('')}</table>
   <p class="s">この艇が頭になった場合に、各艇が2着・3着に入る割合です。</p></div>`;
}
sm='sim';
const drawP=draw;
draw=function(){
  drawP();
  if(TAB==='sim'&&LAST){
    $('out').insertAdjacentHTML('afterbegin',topCard());
    const h=$('head');h.innerHTML=h.innerHTML.replace('平均STで加味</button>',`平均STで加味</button><button class="${sm=='sim'?'on':''}" onclick="sm='sim';draw()">シミュレーション</button>`);
  }
  document.querySelectorAll('.s').forEach(e=>{e.innerHTML=e.innerHTML.replace(/過去1年/g,'2021年以降').replace(/スタートは加味せず/g,sm==='sim'?'スタートも毎回サンプリングし':'スタートは加味せず')});
};
fetch('data/stm.json?t='+Date.now()).then(r=>r.ok?r.json():null).then(j=>{STM=j;if(D)draw()}).catch(()=>{});
if(D)draw();
const _tc=typeCard;typeCard=function(){const h=_tc();return h.includes('どのタイプにも')?'':h};
var FIN=1;
