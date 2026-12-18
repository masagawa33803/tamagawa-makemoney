// 多摩川(2022年〜)の結果から、選手×コース別のST指標・条件付き勝率・決まり手を data/st_tamagawa.json に蓄積する
import fs from 'node:fs';

const BASE = 'https://boatraceopenapi.github.io/api/v1/';
const START = '2022-01-01';
const TAMAGAWA_CODE = '05'; // 多摩川（場コード05。APIのstadiumキーと一致する前提）
const EPS = 1e-9;

const ymd = d => d.toISOString().slice(0, 10);
const add = (s, n) => ymd(new Date(Date.parse(s) + n * 864e5));
const today = ymd(new Date(Date.now() + 9 * 36e5));
const rd = (f, d) => {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; }
};

async function get(d) {
  const u = `${BASE}${d.slice(0, 4)}/${d.replaceAll('-', '')}.json`;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(u);
      if (r.status === 404) return null;
      if (r.ok) return await r.json();
    } catch {}
    await new Promise(r => setTimeout(r, 1500));
  }
}

fs.mkdirSync('data', { recursive: true });
const outFile = 'data/st_tamagawa.json';
const db = rd(outFile, { through: add(START, -1), racers: {} });
const before = db.through;

for (let d = add(db.through, 1); d < today; d = add(d, 1)) {
  const j = await get(d);
  if (j === undefined) break;

  const stadiums = j?.programs?.stadiums || {};
  // 場コードキーが '05' または 5 の場合を拾う（念のため stadium_number 等も見られる）
  const s = stadiums[TAMAGAWA_CODE] ?? stadiums[Number(TAMAGAWA_CODE)];
  if (!s) {
    db.through = d;
    continue;
  }

  for (const r of Object.values(s.races || {})) {
    const rawRacers = Object.values(r.result?.racers || {});
    // フライング除外（start_timing >= 0 のみ有効）
    const valid = rawRacers.filter(
      x => x.number && typeof x.start_timing === 'number' && x.start_timing >= 0
    );
    if (valid.length === 0) continue;

    // 1着の決まり手（API構造のゆれ対策）
    const raceKimarite =
      r.result?.technique ??
      r.result?.kimarite ??
      r.result?.winning_technique ??
      null;

    // 有効艇の中の最小ST（ST順位1位基準）
    const minSt = Math.min(...valid.map(x => x.start_timing));

    for (const x of valid) {
      // 進入コース（なければ枠番）
      const course = x.course_number ?? x.course ?? x.bracket_number ?? x.pit_number;
      if (!course) continue;

      const racerKey = String(x.number);
      const courseKey = String(course);
      const st = x.start_timing;
      const diffTop = st - minSt; // 遅れ幅のみ

      const racerObj = (db.racers[racerKey] ??= {});
      const p = (racerObj[courseKey] ??= {
        n: 0,
        sum: 0,
        stable: 0,     // 遅れ <= 0.04
        late: 0,       // 遅れ >= 0.08
        condN: 0,      // STトップ or 内側全艇より0.04以上早い
        condWins: 0,   // 上記条件での1着数
        kimarite: {},  // 条件該当時の1着決まり手内訳
      });

      p.n++;
      p.sum = Math.round((p.sum + st) * 1000) / 1000;
      if (diffTop <= 0.04 + EPS) p.stable++;
      if (diffTop >= 0.08 - EPS) p.late++;

      const isStTop = Math.abs(diffTop) <= EPS;
      const inner = valid.filter(o => {
        const oc = o.course_number ?? o.course ?? o.bracket_number ?? o.pit_number;
        return oc && oc < course;
      });
      const isFasterThanAllInner =
        inner.length > 0 && inner.every(o => o.start_timing - st >= 0.04 - EPS);

      if (isStTop || isFasterThanAllInner) {
        p.condN++;
        const rank = x.rank ?? x.place ?? x.finish_position;
        if (rank === 1) {
          p.condWins++;
          if (raceKimarite) {
            p.kimarite[raceKimarite] = (p.kimarite[raceKimarite] ?? 0) + 1;
          }
        }
      }
    }
  }

  db.through = d;
}

if (db.through !== before || !fs.existsSync(outFile)) {
  fs.writeFileSync(outFile, JSON.stringify(db));
}
