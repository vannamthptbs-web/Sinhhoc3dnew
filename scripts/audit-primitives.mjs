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
  b11_m01: 'b11_m01_metabolism_overview.tsx',
  b11_m02: 'b11_m02_water_minerals.tsx',
  b11_m03: 'b11_m03_water_minerals_lab.tsx',
  b11_m04: 'b11_m04_photosynthesis.tsx',
  b11_m05: 'b11_m05_photosynthesis_lab.tsx',
  b11_m06: 'b11_m06_plant_respiration.tsx',
  b11_m07: 'b11_m07_plant_respiration_lab.tsx',
  b11_m08: 'b11_m08_animal_digestion.tsx',
  b11_m09: 'b11_m09_animal_respiration.tsx',
  b11_m10: 'b11_m10_circulation.tsx',
  b11_m11: 'b11_m11_circulation_lab.tsx',
  b11_m12: 'b11_m12_immunity.tsx',
  b11_m13: 'b11_m13_excretion_homeostasis.tsx',
  b11_m14: 'b11_m14_responsiveness_overview.tsx',
  b11_m15: 'b11_m15_plant_responsiveness.tsx',
  b11_m16: 'b11_m16_plant_responsiveness_lab.tsx',
  b11_m17: 'b11_m17_neuron.tsx',
  b11_m18: 'b11_m18_animal_behaviour.tsx',
  b11_m19: 'b11_m19_growth_development_overview.tsx',
  b11_m20: 'b11_m20_plant_growth_development.tsx',
  b11_m21: 'b11_m21_pruning_hormone_tree_age_lab.tsx',
  b11_m22: 'b11_m22_animal_growth_development.tsx',
  b11_m23: 'b11_m23_metamorphosis_lab.tsx',
  b11_m24: 'b11_m24_reproduction_overview.tsx',
  b11_m25: 'b11_m25_plant_reproduction.tsx',
  b11_m26: 'b11_m26_propagation_pollination_lab.tsx',
  b11_m27: 'b11_m27_animal_reproduction.tsx',
  b11_m28: 'b11_m28_physiological_relationships.tsx',
  b11_m29: 'b11_m29_organismal_biology_careers.tsx',
  b12_m01: 'b12_m01_dna_replication.tsx',
  b12_m02: 'b12_m02_translation.tsx',
  b12_m03: 'b12_m03_operon_lac.tsx',
  b12_m04: 'b12_m04_gene_mutation.tsx',
  b12_m05: 'b12_m05_genetic_technology.tsx',
  b12_m06: 'b12_m06_dna_extraction_lab.tsx',
  b12_m07: 'b12_m07_chromosome_structure.tsx',
  b12_m08: 'b12_m08_mendel.tsx',
  b12_m09: 'b12_m09_mendel_extensions.tsx',
  b12_m10: 'b12_m10_sex_linkage.tsx',
  b12_m11: 'b12_m11_linkage_crossing_over.tsx',
  b12_m12: 'b12_m12_chromosomal_mutations.tsx',
  b12_m13: 'b12_m13_human_medical_genetics.tsx',
  b12_m14: 'b12_m14_chromosome_mutation_lab.tsx',
  b12_m15: 'b12_m15_extranuclear_inheritance.tsx',
  b12_m16: 'b12_m16_genotype_environment.tsx',
  b12_m17: 'b12_m17_phenotypic_plasticity_lab.tsx',
  b12_m18: 'b12_m18_population_genetics.tsx',
  b12_m19: 'b12_m19_evidence_evolution.tsx',
  b12_m20: 'b12_m20_darwin_natural_selection.tsx',
  b12_m21: 'b12_m21_modern_synthesis.tsx',
  b12_m22: 'b12_m22_macroevolution_phylogeny.tsx',
  b12_m23: 'b12_m23_ecological_factors.tsx',
  b12_m24: 'b12_m24_population_ecology.tsx',
  b12_m25: 'b12_m25_population_lab.tsx',
  b12_m26: 'b12_m26_community.tsx',
  b12_m27: 'b12_m27_community_lab.tsx',
  b12_m28: 'b12_m28_ecosystem.tsx',
  b12_m29: 'b12_m29_food_web.tsx',
  b12_m30: 'b12_m30_succession.tsx',
  b12_m31: 'b12_m31_biosphere_biomes_cycles.tsx',
  b12_m32: 'b12_m32_artificial_ecosystem_lab.tsx',
  b12_m33: 'b12_m33_restoration_conservation.tsx',
  b12_m34: 'b12_m34_sustainable_development.tsx',
  b12_m35: 'b12_m35_local_conservation_project.tsx',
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
for (const kit of ['plant.tsx', 'micro.tsx', 'organ.tsx', 'animal.tsx', 'nature.tsx', 'c1a.tsx', 'c1b.tsx', 'c1c.tsx', 'c2a.tsx', 'c2b.tsx', 'c2c.tsx', 'c2-behaviour.tsx', 'c2r4.tsx', 'c3-meta.tsx', 'c4.tsx', 'c4b.tsx', 'animals-real.tsx', 'c5-bai02.tsx', 'c5-bai03.tsx', 'c5-bai04.tsx']) {
  const path = join(kitsDir, kit);
  if (!existsSync(path)) { console.log(`- ${kit}: chưa có`); continue; }
  const hits = auditSource(readFileSync(path, 'utf8'), kit);
  console.log(`- ${kit}: ${hits.length} chỗ` + (hits.length ? ' — ' + hits.slice(0, 12).map(h => `L${h.line} ${h.name}`).join('; ') + (hits.length > 12 ? ` … (+${hits.length - 12})` : '') : ''));
}
console.log(`\nTỔNG khối bị cấm trong ${targets.length} bài: ${total} (mục tiêu 0)`);
process.exit(total ? 1 : 0);
