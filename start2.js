var stMode='sim';
function stBtns(){
  const b=(m,t)=>`<button class="${stMode===m?'on':''}" style="${stMode===m?'font-weight:700;text-decoration:underline':''}" onclick="stMode='${m}';draw()">${t}</button>`;
  return `<div class="c" style="padding:8px">${b('act','実績（安定率・出遅れ率）')} ${b('sim','シミュレーション')}</div>`;
}
function viewSt(r){
  if(stMode==='act'){
    const miss=r.racers.filter(x=>(ST.racers[x.no]?.[x.c||x.e]?.n||0)<10);
    return stBtns()+viewStAct(r)+(miss.length?`<p class="s">⚠ 母数10未満：${miss.map(x=>esc(x.name)+'（'+(x.c||x.e)+'コース）').join('、')}。この表示では、記録が少ない・無い選手は出ないことがあります。シミュレーションでは、コース平均で補って表示します。</p>`:'');
  }
  return stBtns()+viewStSim(r);
}
function viewStSim(r){
  const date=D.days[di].date,mm=date.slice(5,7),off=stOff(mm),NS=10000;
  const rows=r.racers.slice().sort((a,b)=>a.e-b.e).map(x=>{const c=x.c||x.e;return{x,c,sp:mkSmp(x.no,c,off),h:Array(31).fill(0),sum:0,top:0,ok:0,late:0,n:ST.racers[x.no]?.[c]?.n||0}});
  for(let k=0;k<NS;k++){
    const v=rows.map(q=>q.sp()),mn=Math.min(...v);
    v.forEach((t,i)=>{const q=rows[i];q.h[Math.min(30,Math.round(t*100))]++;q.sum+=t;if(t===mn)q.top++;if(t-mn<=.0401)q.ok++;if(t-mn>=.0799)q.late++});
  }
  const ord=rows.slice().sort((a,b)=>a.sum-b.sum);
  rows.forEach(q=>{q.mode=q.h.indexOf(Math.max(...q.h));q.rank=ord.indexOf(q)+1;const nn=Math.max(q.n,1);q.p={n:nn,s:q.mode/100*nn,h:q.h}});
  const body=rows.map(q=>{
    const kept=q.h.map((v,i)=>v?i:-1).filter(i=>i>=0),lo=kept[0],hi=kept[kept.length-1];
    return `<tr><td>${badge(q.x.e)}</td><td class="l">${esc(q.x.name)}</td><td>${q.c}</td><td>${(q.mode/100).toFixed(2)}</td><td>${(q.sum/NS).toFixed(3)}</td><td>${q.rank}位</td><td>${P(q.ok/NS)}</td><td>${P(q.late/NS)}</td><td>${(lo/100).toFixed(2)}〜${(hi/100).toFixed(2)}</td><td>${P(q.top/NS)}</td><td>${q.n}${q.n<10?' <span class="w">⚠10未満（コース平均で補完）</span>':''}</td></tr>`}).join('');
  let trend='<p class="s">月ごとの平均STは、集計が終わると表示されます。</p>';
  if(STM){const ks=Object.keys(STM.mt).sort().slice(-24);
    trend='<table><tr><th>月</th><th>多摩川の平均ST（走数）</th><th>全国の平均ST</th></tr>'+ks.map(k=>{const a=STM.mt[k],b=STM.ma[k];return `<tr><td>${k}</td><td>${(a.s/a.n).toFixed(3)}（${a.n}）</td><td>${b?(b.s/b.n).toFixed(3):'-'}</td></tr>`}).join('')+'</table><p class="s">多摩川では、2026年4月から新燃料（E30ガソリン）が使われています。</p>'}
  return `<div class="pnl">${stChart(rows.map(q=>({x:q.x,c:q.c,p:q.p})))}</div>
   <div class="c"><table><tr><th>号艇</th><th>選手</th><th>進入</th><th>最頻ST</th><th>平均ST</th><th>平均ST順位</th><th>安定率</th><th>出遅れ率</th><th>ST範囲</th><th>スタート最速の確率</th><th>母数</th></tr>${body}</table>
   <p class="s">各艇のSTを、その選手の過去の分布から1万回引いた結果です。出現率5%未満の範囲と、0.28以上は除いています。矢印が、いちばん濃い（出やすい）位置です。<br>安定率は最速との差が0.04秒以内の割合、出遅れ率は0.08秒以上遅れる割合で、どちらもこのシミュレーション上の数字です。過去の実際の数字は「実績」ボタンで見られます。<br>補正：多摩川の${mm}月・新燃料を考慮して ${off>=0?'+':''}${off.toFixed(3)}秒（${STM?'月別の平均STから計算':'集計待ちのため補正なし'}）。進入コースは、展示で分かればそのコース、まだなら枠なりです。</p>
   <details><summary>月ごとの平均ST（新燃料前後の確認）</summary>${trend}</details></div>`;
}
var STT=1;
