function skill(q){
  if(!q||!q.n)return '<span class="s">実績なし</span>';
  if(!q.w)return '<span class="s">勝利なし</span>';
  let b=1;[2,3].forEach(t=>{if(q.t[t]>q.t[b])b=t});
  if(!q.t[b])return `<span class="s">3技以外で${q.w}勝</span>`;
  return `${TN[b]} ${q.t[b]}/${q.w}勝`+(q.w<5?' <span class="w">⚠</span>':'');
}
function viewNige(r,date){
  const by=c=>r.racers.find(x=>(x.c||x.e)===c),i1=by(1);
  if(!i1)return '<div class="c">1コースの選手が分かりません。</div>';
  const p=S.racers[i1.no]?.[1],n=p?p.n:0;
  const rr=sh(p?p.t[0]:0,n,g0,10),m=S.tm[date.slice(0,7)],mr=sh(m?m.nige:0,m?m.n:0,tmAll,20),tr=sh(p?p.tg:0,p?p.tn:0,rr,10);
  const bs=.4*rr+.35*mr+.25*tr;let sa=0,sg=0;const ch=[];
  for(let c=2;c<=6;c++){const o=by(c),q=o&&S.racers[o.no]?.[c],a=sh(q?q.w:0,q?q.n:0,gc[c-1],10);sa+=a;sg+=gc[c-1];ch.push({c,o,q,a,g:gc[c-1]})}
  const ratio=sa/sg,pf=1/(1+Math.exp(-(Math.log(bs/(1-bs))-.7*Math.log(ratio))));
  const L=p?p.l.reduce((a,b)=>a+b,0):0;
  const lose=L?[1,2,3,4,5].map(t=>`${TN[t]} ${Math.round(p.l[t]/L*100)}%`).join(' ／ ')+` <span class="s">（${L}敗）</span>`:'実績なし';
  const w10=k=>k<10?' <span class="w">⚠10未満</span>':'';
  return `<div class="c"><h2>イン逃げ確率のベース　${badge(i1.e)}${esc(i1.name)}</h2><div class="big">${P(pf)}</div>
   <p class="s">スタートは加味しない計算値です（${P(bs)} → 挑戦者の強さ・全国平均の${ratio.toFixed(2)}倍で補正）。最終予想のタブでは、これを元に1万回再現しています。</p>
   <table><tr><th>ベースの要素</th><th>値</th><th>母数</th></tr>
   <tr><td class="l">①選手のイン逃げ率（全国）</td><td>${P(rr)}</td><td>${n}${w10(n)}</td></tr>
   <tr><td class="l">②多摩川の当月のイン逃げ率</td><td>${P(mr)}</td><td>${m?m.n:0}</td></tr>
   <tr><td class="l">③選手の多摩川でのイン逃げ率</td><td>${P(tr)}</td><td>${p?p.tn:0}</td></tr></table></div>
   <div class="c"><h2>この選手の敗因（イン戦で負けたときの決まり手）</h2><p>${lose}</p></div>
   <div class="c"><h2>挑戦者（2〜6コース）の過去の実績</h2><table><tr><th>コース</th><th>選手</th><th>過去の1着率（そのコース）</th><th>全国平均</th><th>倍率</th><th>得意な決まり手<br>(回数/勝数)</th><th>母数</th></tr>`+
   ch.map(h=>{const k=h.q?h.q.n:0;return `<tr><td>${h.c}</td><td class="l">${h.o?esc(h.o.name):'-'}</td><td>${P(h.a)}</td><td>${P(h.g)}</td><td>${(h.a/h.g).toFixed(2)}</td><td>${skill(h.q)}</td><td>${k}${k<10?' <span class="w">⚠</span>':''}</td></tr>`}).join('')+
   `</table><p class="s">1着率と全国平均は、過去の実績で、このレースの予想の数字ではありません（合計も100%になりません）。倍率が高いほど、挑戦者が強いという意味です。</p></div>`;
}
let TAB='sim';const drawSim=draw;
draw=function(){
  if(!D)return;
  const d=D.days[di];
  const tabs='<div>'+[['sim','最終予想'],['st','スタート'],['nige','逃げ内訳'],['card','出走表']].map(([k,t])=>`<button class="${TAB==k?'on':''}" onclick="TAB='${k}';draw()">${t}</button>`).join('')+'</div>';
  if(TAB==='sim'||d.held!==true){drawSim();$('head').insertAdjacentHTML('afterbegin',tabs);return}
  $('head').innerHTML=tabs+D.days.map((x,i)=>`<button class="${i==di?'on':''}" onclick="di=${i};ri=0;draw()">${x.date}</button>`).join('')+
   '<div>'+d.races.map((r,i)=>`<button class="${i==ri?'on':''}" onclick="ri=${i};draw()">${r.n}R</button>`).join('')+'</div>';
  const r=d.races[ri];
  $('out').innerHTML=TAB==='st'?viewSt(r):TAB==='nige'?viewNige(r,d.date):viewCard(r);
};
if(D)draw();
var TABB=1;
