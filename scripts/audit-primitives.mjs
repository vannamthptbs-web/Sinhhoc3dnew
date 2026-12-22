#!/usr/bin/env node
// R1 — Kiểm đếm khối nguyên thủy trơn (sphere/capsule/ellipsoid/cylinder/torus)
// theo từng bài, từng giai đoạn. Chỉ được giữ: nguyên tử que–cầu, ion,
// đầu phospholipid, hạt chuyển động nhỏ. Còn lại phải bằng 0.
// Cách dùng: node scripts/audit-primitives.mjs [b11_m02 b11_m10 ...]
// Không tham số = kiểm 8 bài đợt 3. Thoát mã 1 nếu còn khối bị cấm.
//
// Quy ước miễn trừ trong code: thêm comment `audit-allow: <lý do>` cùng dòng
// hoặc dòng ngay trên (vd ion, nguyên tử, đầu phospholipid, hạt nhỏ).
// Ball/OrgBall bán kính <= 0.22 tự coi là ion/hạt nhỏ; lớn hơn bị tính cấm
// trừ khi có audit-allow. Flow (hạt chuyển động) và Mol (phân tử que–cầu)
// luôn được phép.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const modelsDir = join(root, 'src/components/models3d/models');
const kitsDir = join(root, 'src/components/models3d/kits');

const DEFAULT = ['b11_m02', 'b11_m03', 'b11_m04', 'b11_m05', 'b11_m06', 'b11_m07', 'b11_m10', 'b12_m20'];
const FILE_OF = {
  b11_m02: 'b11_m02_water_minerals.tsx', b11_m03: 'b11_m03_water_minerals_lab.tsx',
  b11_m04: 'b11_m04_photosynthesis.tsx', b11_m05: 'b11_m05_photosynthesis_lab.tsx',
  b11_m06: 'b11_m06_plant_respiration.tsx', b11_m07: 'b11_m07_plant_respiration_lab.tsx',
  b11_m10: 'b11_m10_circulation.tsx', b12_m20: 'b12_m20_darwin_natural_selection.tsx',
};

// Component/khối bị cấm dùng trực tiếp trong file bài (trừ audit-allow).
const BANNED = [
  { re: /<Caps[\s/>]/g, name: 'capsule (Caps)' },
  { re: /<Cyl[\s/>]/g, name: 'cylinder (Cyl)' },
  { re: /<Ring[\s/>]/g, name: 'torus (Ring)' },
  { re: /<Shell[\s/>]/g, name: 'ellipsoid vỏ (Shell)' },
  { re: /sphereGeometry|SphereGeometry/g, name: 'sphereGeometry' },
  { re: /capsuleGeometry|CapsuleGeometry/g, name: 'capsuleGeometry' },
  { re: /cylinderGeometry|CylinderGeometry/g, name: 'cylinderGeometry' },
  { re: /torusGeometry|TorusGeometry/g, name: 'torusGeometry' },
  { re: /<circleGeometry/g, name: 'đĩa trơn (circleGeometry)' },
];

function radiusOf(line) {
  const m = line.match(/\br=\{?([\d.]+)/) || line.match(/radius[=:\s{]+([\d.]+)/);
  return m ? parseFloat(m[1]) : null;
}

// Chia file bài thành các đoạn giai đoạn theo <Damp ... s={w(i)}> hoặc
// stage === i; phần ngoài đoạn tính là "chung".
function stageSegments(src) {
  const marks = [];
  const re = /<Damp[^>]*s=\{w\((\d)\)\}|stage === (\d)/g;
  let m;
  while ((m = re.exec(src))) marks.push({ idx: m.index, stage: Number(m[1] ?? m[2]) });
  const segs = [{ stage: 'chung', start: 0, end: marks[0]?.idx ?? src.length }];
  marks.forEach((mk, i) => segs.push({ stage: mk.stage, start: mk.idx, end: marks[i + 1]?.idx ?? src.length }));
  return segs;
}

function auditSource(src, label) {
  const lines = src.split('\n');
  const lineAt = (idx) => src.slice(0, idx).split('\n').length;
  const allowed = (ln) => /audit-allow/.test(lines[ln - 1] || '') || /audit-allow/.test(lines[ln - 2] || '');
  const segs = stageSegments(src);
  const stageOf = (idx) => segs.filter(s => idx >= s.start && idx < s.end).pop()?.stage ?? 'chung';
  const hits = [];
  for (const { re, name } of BANNED) {
    let m; re.lastIndex = 0;
    while ((m = re.exec(src))) {
      const ln = lineAt(m.index);
      if (!allowed(ln)) hits.push({ label, stage: stageOf(m.index), line: ln, name, text: lines[ln - 1].trim().slice(0, 110) });
    }
  }
  // Ball / OrgBall lớn = trứng/bi thay vật thật
  const ballRe = /<(Ball|OrgBall)[\s/>]/g;
  let m;
  while ((m = ballRe.exec(src))) {
    const ln = lineAt(m.index);
    const r = radiusOf(lines[ln - 1]);
    if ((r === null || r > 0.22) && !allowed(ln))
      hits.push({ label, stage: stageOf(m.index), line: ln, name: `${m[1]} r=${r ?? '?'} (trứng/bi)`, text: lines[ln - 1].trim().slice(0, 110) });
  }
  return hits;
}

const targets = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT;
let total = 0;
console.log('| Bài | GĐ | Khối bị cấm còn lại | Chi tiết (dòng: loại) |');
console.log('|---|---|---|---|');
for (const id of targets) {
  const file = FILE_OF[id] || `${id}.tsx`;
  const path = join(modelsDir, file);
  if (!existsSync(path)) { console.log(`| ${id} | - | THIẾU FILE ${file} | |`); total++; continue; }
  const hits = auditSource(readFileSync(path, 'utf8'), id);
  const byStage = new Map();
  hits.forEach(h => { if (!byStage.has(h.stage)) byStage.set(h.stage, []); byStage.get(h.stage).push(h); });
  const stages = [...new Set([0, 1, 2, 3, ...byStage.keys()])].sort();
  for (const st of stages) {
    const hs = byStage.get(st) || [];
    total += hs.length;
    const detail = hs.map(h => `L${h.line}: ${h.name}`).join('; ') || '—';
    console.log(`| ${id} | ${st === 'chung' ? 'chung' : 'GĐ' + (st + 1)} | ${hs.length} | ${detail} |`);
  }
}
// Kit dùng chung: liệt kê riêng (khối nguyên thủy trong kit phải có audit-allow
// hoặc là chi tiết nhỏ instanced; báo để rà mắt, không tính vào tổng bài).
console.log('\nKit dùng chung (rà mắt, cần audit-allow nếu là chi tiết nhỏ hợp lệ):');
for (const kit of ['plant.tsx', 'micro.tsx', 'organ.tsx', 'animal.tsx', 'nature.tsx']) {
  const path = join(kitsDir, kit);
  if (!existsSync(path)) { console.log(`- ${kit}: chưa có`); continue; }
  const hits = auditSource(readFileSync(path, 'utf8'), kit);
  console.log(`- ${kit}: ${hits.length} chỗ` + (hits.length ? ' — ' + hits.slice(0, 12).map(h => `L${h.line} ${h.name}`).join('; ') + (hits.length > 12 ? ` … (+${hits.length - 12})` : '') : ''));
}
console.log(`\nTỔNG khối bị cấm trong ${targets.length} bài: ${total} (mục tiêu 0)`);
process.exit(total ? 1 : 0);
