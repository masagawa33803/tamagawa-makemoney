const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TN=['逃げ','差し','まくり','まくり差し','抜き','恵まれ'],TC=['#888','#444','#6b6b6b','#8f8f8f','#b3b3b3','#d2d2d2'];
const COL=['#fff','#222','#e53935','#1e88e5','#fdd835','#43a047'],TXT=['#222','#fff','#fff','#fff','#222','#fff'];
const P=v=>(v*100).toFixed(1)+'%',sh=(x,n,p0,k)=>(x+k*p0)/(n+k),R=Math.random;
const badge=e=>`<span class="bd" style="background:${COL[e-1]};color:${TXT[e-1]}">${e}</span>`;
const fill=e=>`background:${COL[e-1]};box-shadow:inset 0 0 0 1px #8889`;
const bar=(v,mx=1,h=10,e)=>`<span class="bar" style="height:${h}px"><i style="width:${Math.min(100,v/mx*100)}%;${e?fill(e):''}"></i></span>`;
const barA=(v,avg,h=10,e)=>`<span class="bar" style="height:${h}px"><i style="width:${Math.min(100,v*100)}%;${e?fill(e):''}"></i>${avg!=null?`<u class="tk" style="left:${Math.min(99,avg*100)}%"></u>`:''}</span>`;
const dif=(v,a)=>{const d=(v-a)*100;return `<span class="s d">場${P(a)}（${d>=0?'+':''}${d.toFixed(1)}）</span>`};
const pick=w=>{let s=0;for(const x of w)s+=x;let r=R()*s;for(let i=0;i<w.length;i++){r-=w[i];if(r<=0)return i}return w.length-1};
const pickX=(w,x,y)=>{let s=0;for(let i=0;i<w.length;i++)if(i!==x&&i!==y)s+=w[i];let r=R()*s,last=0;for(let i=0;i<w.length;i++){if(i===x||i===y)continue;last=i;r-=w[i];if(r<=0)return i}return last};
let D,S,ST,TM,DM,di=0,ri=0,slow=false,sm='off',g0,gc,tmAll,GM,TP,AV2,AV3,M2,M3,AW;
function base(boats,date){
  const b1=boats.find(b=>b.c===1),p=S.racers[b1.no]?.[1],n=p?p.n:0;
  const rr=sh(p?p.t[0]:0,n,g0,10),m=S.tm[date.slice(0,7)],mr=sh(m?m.nige:0,m?m.n:0,tmAll,20),tr=sh(p?p.tg:0,p?p.tn:0,rr,10);
  const bs=.4*rr+.35*mr+.25*tr;let sa=0,sg=0;
  boats.forEach(b=>{if(b.c>=2){const q=S.racers[b.no]?.[b.c];b.a=sh(q?q.w:0,q?q.n:0,gc[b.c-1],10);sa+=b.a;sg+=gc[b.c-1]}});
  const ratio=sa/sg;return{pf:1/(1+Math.exp(-(Math.log(bs/(1-bs))-.7*Math.log(ratio)))),bs,ratio};
}
function prep(r){
  return r.racers.slice().sort((a,b)=>a.e-b.e).map(x=>{
    const c=x.c||x.e,q=S.racers[x.no]?.[c],s=ST.racers[x.no]?.[c],n=q?q.n:0;
    const mean=s&&s.n>=5?s.s/s.n:GM[c-1];
    const ps=TP[c-1].slice(1).reduce((a,b)=>a+b,0);
    const pt=[1,2,3,4,5].map(t=>((q?q.t[t]:0)+5*(TM?(TP[c-1][t]+1)/(ps+5):.2))/((q?q.w:0)+5));
    return{e:x.e,c,no:x.no,name:x.name,q,n,pt,a:0,m:slow?(c===4?.6:c===5?1.3:1):1,dev:sm==='avg'?mean-GM[c-1]:0,
      s2:sh(q?q.s2:0,n,1/6,10),s3:sh(q?q.s3:0,n,1/6,10)};
  });
}
function sim(boats,L0,N=10000){
  const i1=boats.findIndex(b=>b.c===1),z=()=>Array(6).fill(0),dev=boats.map(b=>b.dev);
  const o={N,nige:0,w:z(),t:z(),h:z(),ht:boats.map(z),tri:{},triB:{}};
  const near=boats.map((b,i)=>i).filter(i=>boats[i].c>=2&&boats[i].c<=4);
  const adv=near.length?near.reduce((s,i)=>s+dev[i],0)/near.length-dev[i1]:0;
  const pn=1/(1+Math.exp(-(L0+12*adv)));
  const wW=boats.map((b,i)=>b.a*b.m*Math.exp(-10*(dev[i]-dev[i1])));
  for(let k=0;k<N;k++){
    const nige=R()<pn;let w=i1,t=0;
    if(!nige){w=pickX(wW,i1,-1);t=1+pick(boats[w].pt)}
    const cw=boats[w].c-1;
    const s=pickX(boats.map((b,i)=>M2[t][cw][b.c-1]*Math.pow(b.s2/AV2[b.c-1],.7)*Math.exp(-5*dev[i])),w,-1);
    const u=pickX(boats.map((b,i)=>M3[t][cw][boats[s].c-1][b.c-1]*Math.pow(b.s3/AV3[b.c-1],.7)*Math.exp(-5*dev[i])),w,s);
    const key=`${boats[w].e}-${boats[s].e}-${boats[u].e}`;
    o.w[w]++;
    if(nige){o.nige++;o.tri[key]=(o.tri[key]||0)+1}
    else{o.t[t]++;o.h[w]++;o.ht[w][t]++;o.triB[key]=(o.triB[key]||0)+1}
  }
  return o;
}
const topK=(a,k)=>a.map((v,i)=>[v,i]).sort((x,y)=>y[0]-x[0]).slice(0,k);
var SIMA=1;
