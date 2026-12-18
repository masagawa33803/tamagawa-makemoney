import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const FILE = 'data/tamagawa.json';
const j = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const days = j.days || [];
const z = (s) => s.normalize('NFKC');

// 既知の選手情報（名前の表記・平均STを引き継ぐ）
const known = new Map();
for (const d of days) for (const r of d.races || []) for (const p of r.racers || []) {
  const o = known.get(p.no);
  if (!o || (!o.st && p.st)) known.set(p.no, p);
}

async function getB(date) {
  const ymd = date.replace(/-/g, '');
  const url = `https://www1.mbrace.or.jp/od2/B/${ymd.slice(0, 6)}/b${ymd.slice(2)}.lzh`;
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b-'));
  fs.writeFileSync(path.join(dir, 'b.lzh'), Buffer.from(await res.arrayBuffer()));
  execFileSync('lha', ['-xqf', 'b.lzh'], { cwd: dir });
  const txt = fs.readdirSync(dir).find((f) => /\.txt$/i.test(f));
  if (!txt) throw new Error('txtが見つかりません');
  return new TextDecoder('shift_jis').decode(fs.readFileSync(path.join(dir, txt)));
}

function parse(text, date) {
  const lines = text.split(/\r?\n/).map(z);
  const a = lines.findIndex((l) => l.startsWith('05BBGN'));
  if (a < 0) return [];
  let b = lines.findIndex((l, i) => i > a && l.startsWith('05BEND'));
  if (b < 0) b = lines.length;
  const blk = lines.slice(a + 1, b);
  let title = '';
  const k = blk.findIndex((l) => l.includes('番組表'));
  if (k >= 0) {
    for (let i = k + 1; i < blk.length; i++) {
      const t = blk[i].trim();
      if (t) { title = t; break; }
    }
  }
  const races = [];
  let cur = null;
  const re = /^([1-6])\s(\d{4})(.+?)(\d{2})(\S{2})(\d{2})([AB][12])\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+)\s+(\d+\.\d+)\s+(\d+)\s+(\d+\.\d+)/;
  for (const l of blk) {
    const h = l.match(/^\s*(\d+)R\s.*締切予定\s*(\d+):(\d+)/);
    if (h) {
      cur = { n: +h[1], closed: `${date} ${h[2].padStart(2, '0')}:${h[3]}:00`, title, racers: [] };
      races.push(cur);
      continue;
    }
    const m = l.match(re);
    if (m && cur) {
      const no = +m[2];
      const kn = known.get(no);
      cur.racers.push({
        e: +m[1], name: kn ? kn.name : m[3], no, rank: m[7],
        st: kn && kn.st ? kn.st : 0,
        nw: +m[8], lw: +m[10], m: +m[12], m2: +m[13], ex: null, c: null,
      });
    }
  }
  for (const r of races) {
    if (r.racers.length !== 6) throw new Error(`${r.n}Rの選手数が${r.racers.length}人です`);
  }
  return races;
}

let changed = false;
for (const d of days) {
  try {
    const t = await getB(d.date);
    if (t == null) { console.log(d.date, 'B: 未公開'); continue; }
    const races = parse(t, d.date);
    if (d.held === true && d.races && d.races.length) {
      const same = races.length === d.races.length && races.every((r, i) =>
        r.racers.map((p) => p.no).join() === d.races[i].racers.map((p) => p.no).join());
      console.log(d.date, '照合:', same ? '一致' : '不一致', `B=${races.length}R 既存=${d.races.length}R`);
      continue;
    }
    if (races.length === 0) {
      d.held = false; d.races = [];
      console.log(d.date, 'B: 多摩川は非開催');
    } else {
      d.held = true; d.races = races;
      console.log(d.date, `B: 取得 ${races.length}レース`);
    }
    changed = true;
  } catch (e) {
    console.log(d.date, 'Bエラー:', e.message);
  }
}
if (changed) fs.writeFileSync(FILE, JSON.stringify(j));
