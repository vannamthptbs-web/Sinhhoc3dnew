/**
 * Xếp nhãn quanh mô hình như hình vẽ trong atlas:
 *  - hộp chữ nằm ở chỗ trống gần chi tiết nhất, không đè lên vật, không đè nhau;
 *  - đường kẻ luôn đi từ mép hộp chữ tới đúng chi tiết và vẽ đè trên hình nên không bị vật che.
 *
 * Chỗ trống lấy từ chính ảnh mô hình vừa vẽ (nền trong suốt), nên không phải đặt tay từng nhãn.
 */
import * as THREE from 'three';
type V3 = [number, number, number];

interface Muc {
  hop?: HTMLElement | null;
  nhom?: THREE.Object3D | null;
  /** điểm trỏ tới, theo nhóm cha của nhãn */
  diem?: V3 | null;
  mau: string; chon: boolean; the: boolean;
  dx: number; dy: number; daXep: boolean;
  /** chỗ hộp chữ sẽ đứng khi chạy xong */
  toiX?: number; toiY?: number;
  /** chi tiết đang nằm ngoài khung (đã phóng to chỗ khác) nên cất nhãn đi */
  ngoai?: boolean;
  day?: SVGGElement;
}
interface O { m: Muc; bx: number; by: number; w: number; h: number; x: number; y: number; t: [number, number] | null }

const NS = 'http://www.w3.org/2000/svg';
const _v = new THREE.Vector3();
const RONG = 128;

export class XepNhan {
  private muc = new Map<string, Muc>();
  private svg: SVGSVGElement | null = null;
  private ban = 0;          // lần cuối có nhãn đổi
  private canXep = false;
  private lucXep = 0;
  private lucDong = -1e9;   // lần cuối máy quay còn chạy
  private lucQuay = 0;
  private conVe = false;
  private veToi = 0;        // còn phải vẽ lại đường kẻ tới lúc này
  private cu = new Float32Array(32);
  private lucTruoc = new Float32Array(32); // góc nhìn ở lần xếp gần nhất
  private mat: { c: HTMLCanvasElement; g: CanvasRenderingContext2D; s: Float32Array; w: number; h: number } | null = null;
  private moc = -1;

  private lay(k: string): Muc {
    let m = this.muc.get(k);
    if (!m) { m = { mau: '#334155', chon: false, the: false, dx: 0, dy: 0, daXep: false }; this.muc.set(k, m); }
    return m;
  }
  private doi() { this.ban = performance.now(); this.canXep = true; }

  gan(k: string, el: HTMLElement | null) {
    const m = this.lay(k);
    if (m.hop === el) return;
    m.hop = el; m.daXep = false;
    if (el) el.style.visibility = 'hidden'; // hiện ra khi đã có chỗ
    this.doi();
  }
  dat(k: string, o: { nhom: THREE.Object3D | null; diem: V3 | null; mau: string; chon: boolean; the: boolean }) {
    const m = this.lay(k);
    Object.assign(m, o); if (m.the && m.hop) m.hop.style.width = ''; this.doi();
  }
  bo(k: string) { const m = this.muc.get(k); m?.day?.remove(); this.muc.delete(k); this.doi(); }

  /** Điểm mà nhãn của bộ phận trỏ tới, theo toạ độ thế giới */
  viTri(id: string): THREE.Vector3 | null {
    for (const [k, m] of this.muc) if (k.startsWith(`n:${id}:`) && m.diem && m.nhom?.parent) return new THREE.Vector3(...m.diem).applyMatrix4(m.nhom.parent.matrixWorld);
    return null;
  }

  private xetNgoai(m: Muc, camera: THREE.Camera, R: DOMRect): boolean {
    const cha = m.hop?.parentElement; if (!m.hop || !cha) return false;
    let q = this.chieu(m, camera, R.width, R.height);
    if (!q) { const r = cha.getBoundingClientRect(); q = [r.left + r.width / 2 - R.left, r.top + r.height / 2 - R.top]; }
    m.ngoai = !m.chon && (q[0] < -6 || q[1] < -6 || q[0] > R.width + 6 || q[1] > R.height + 6);
    if (m.daXep) m.hop.style.visibility = m.ngoai ? 'hidden' : '';
    return m.ngoai;
  }

  /** Gọi sau mỗi khung hình đã vẽ */
  khung(host: HTMLElement, lop: HTMLElement, gl: THREE.WebGLRenderer, camera: THREE.Camera, moc: number) {
    const now = performance.now();
    // máy quay có chạy không
    const e = camera.matrixWorld.elements, p = camera.projectionMatrix.elements; let nhich = 0, lech = 0;
    for (let i = 0; i < 16; i++) {
      nhich = Math.max(nhich, Math.abs(this.cu[i] - e[i]), Math.abs(this.cu[i + 16] - p[i]));
      lech = Math.max(lech, Math.abs(this.lucTruoc[i] - e[i]), Math.abs(this.lucTruoc[i + 16] - p[i]));
      this.cu[i] = e[i]; this.cu[i + 16] = p[i];
    }
    // máy quay trôi chậm dần khi thả tay: phần đuôi rất nhỏ coi như đã đứng yên, chỉ vẽ lại đường kẻ
    const dong = nhich > 1e-5;
    if (nhich > 4e-3) { if (now - this.lucDong > 200) this.lucQuay = now; this.lucDong = now; }
    if (lech > 0.004) this.canXep = true;
    const dangQuay = now - this.lucDong < 160;
    if (this.canXep) {
      const lau = now - this.lucXep;
      if (dangQuay ? now - this.lucQuay > 1200 && lau > 1200 : now - this.ban > 40 || lau > 260) {
        const lang = !dangQuay && now - this.ban > 40;
        this.canXep = !lang; this.lucXep = now; this.lucTruoc.set(this.cu);
        try { this.xep(host, gl, camera, lang || moc !== this.moc); } finally { this.moc = moc; this.muc.forEach(m => { if (m.hop) m.hop.style.visibility = m.ngoai ? 'hidden' : ''; }); }
        this.veToi = now + 420; this.conVe = true;
      }
    }
    // vẽ thêm một lần sau khi hộp chữ đã đứng yên, kể cả khi máy yếu chạy ít khung hình
    if (dong || this.conVe) { const yen = this.ve(host, lop, camera); this.conVe = now < this.veToi || (!yen && now < this.veToi + 3000); }
  }

  private chieu(m: Muc, camera: THREE.Camera, W: number, H: number): [number, number] | null {
    if (!m.diem || !m.nhom?.parent) return null;
    _v.set(...m.diem).applyMatrix4(m.nhom.parent.matrixWorld).project(camera);
    return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H];
  }

  /** Bảng tổng luỹ tích: bao nhiêu phần của một ô chữ nhật bị mô hình chiếm */
  private chupMat(gl: THREE.WebGLRenderer, W: number, H: number) {
    const w = RONG, h = Math.max(8, Math.round(RONG * H / W));
    if (!this.mat || this.mat.h !== h) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return;
      this.mat = { c, g, s: new Float32Array((w + 1) * (h + 1)), w, h };
    }
    const { g, s } = this.mat;
    g.clearRect(0, 0, w, h); g.drawImage(gl.domElement, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h; y++) { let hang = 0; for (let x = 0; x < w; x++) { hang += d[(y * w + x) * 4 + 3] > 110 ? 1 : 0; s[(y + 1) * (w + 1) + x + 1] = s[y * (w + 1) + x + 1] + hang; } }
  }

  private xep(host: HTMLElement, gl: THREE.WebGLRenderer, camera: THREE.Camera, chupLai: boolean) {
    const R = host.getBoundingClientRect(), W = R.width, H = R.height; if (W < 50) return;
    if (chupLai || !this.mat) { this.chupMat(gl, W, H); }
    const mat = this.mat, kx = mat ? mat.w / W : 0, ky = mat ? mat.h / H : 0;
    const phu = (x: number, y: number, w: number, h: number) => {
      if (!mat) return 0;
      const a = Math.max(0, Math.min(mat.w, Math.round(x * kx))), b = Math.max(0, Math.min(mat.h, Math.round(y * ky))), c = Math.max(a, Math.min(mat.w, Math.round((x + w) * kx))), d = Math.max(b, Math.min(mat.h, Math.round((y + h) * ky)));
      const n = (c - a) * (d - b); if (!n) return 0;
      const q = mat.w + 1; return (mat.s[d * q + c] - mat.s[b * q + c] - mat.s[d * q + a] + mat.s[b * q + a]) / n;
    };
    const L: O[] = [], hep = W < 600;
    this.muc.forEach(m => {
      const el = m.hop, cha = el?.parentElement; if (!el || !cha || !el.offsetWidth) return;
      if (!hep && el.style.width) el.style.width = '';
      if (hep && m.the && !el.style.width) { // thẻ nhiều dòng: bó hộp vừa đúng dòng dài nhất
        const g = document.createRange(); g.selectNodeContents(el);
        const kieu = getComputedStyle(el), rong = Math.ceil(g.getBoundingClientRect().width) + parseFloat(kieu.paddingLeft) * 2 + 3; if (rong < el.offsetWidth) el.style.width = `${rong}px`;
      }
      if (this.xetNgoai(m, camera, R)) return;
      const r = cha.getBoundingClientRect(), k = m.chon ? 1.1 : 1, w = el.offsetWidth * k, h = el.offsetHeight * k;
      const bx = r.left - R.left + (r.width - w) / 2, by = r.top - R.top + (r.height - h) / 2;
      L.push({ m, bx, by, w, h, x: bx + m.dx, y: by + m.dy, t: this.chieu(m, camera, W, H) });
    });
    const co = Array.from(host.querySelectorAll<HTMLElement>('[data-bio-fixed]')).map(el => { const r = el.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; }).filter(r => r.w > 0);
    const de = (x: number, y: number, w: number, h: number, b: { x: number; y: number; w: number; h: number }) => {
      const ox = Math.min(x + w, b.x + b.w) - Math.max(x, b.x) + 6, oy = Math.min(y + h, b.y + b.h) - Math.max(y, b.y) + 6;
      return ox > 0 && oy > 0 ? 260 + 1600 * (ox * oy) / Math.min(w * h, b.w * b.h) : 0;
    };
    const mep = (x: number, y: number, w: number, h: number, t: [number, number]): [number, number] => [Math.max(x, Math.min(x + w, t[0])), Math.max(y, Math.min(y + h, t[1]))];
    const cheo = (a: number[], b: number[], c: number[], d: number[]) => {
      const f = (p: number[], q: number[], r: number[]) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      return f(a, b, c) * f(a, b, d) < 0 && f(c, d, a) * f(c, d, b) < 0;
    };
    const quaHop = (a: number[], b: number[], r: { x: number; y: number; w: number; h: number }) => {
      if ((a[0] < r.x && b[0] < r.x) || (a[0] > r.x + r.w && b[0] > r.x + r.w) || (a[1] < r.y && b[1] < r.y) || (a[1] > r.y + r.h && b[1] > r.y + r.h)) return false;
      return cheo(a, b, [r.x, r.y], [r.x + r.w, r.y + r.h]) || cheo(a, b, [r.x + r.w, r.y], [r.x, r.y + r.h]);
    };
    const xong = new Set<O>(L.filter(o => o.m.daXep));
    const gia = (o: O, x: number, y: number) => {
      const { w, h, t } = o; let c = phu(x - 2, y - 2, w + 4, h + 4) * (o.m.the ? t ? 70 : hep ? 58 : 34 : 150);
      for (const f of co) c += de(x, y, w, h, f);
      const e = t && mep(x, y, w, h, t);
      if (t && e) {
        const d = Math.hypot(e[0] - t[0], e[1] - t[1]); c += d * 0.4 + (d < 16 ? (16 - d) * 8 : 0);
        c += Math.hypot(x - o.bx, y - o.by) * 0.05;
      } else c += Math.hypot(x - o.bx, y - o.by) * 0.55;
      if (o.m.daXep) c += Math.hypot(x - o.bx - o.m.dx, y - o.by - o.m.dy) * 0.04;
      for (const q of L) {
        if (q.t && q.t[0] > x - 8 && q.t[0] < x + w + 8 && q.t[1] > y - 8 && q.t[1] < y + h + 8) c += 420;
        if (q === o || !xong.has(q)) continue;
        c += de(x, y, w, h, q);
        const f = q.t && mep(q.x, q.y, q.w, q.h, q.t);
        if (t && e && quaHop(e, t, q)) c += 160;
        if (q.t && f) { if (quaHop(f, q.t, { x: x - 3, y: y - 3, w: w + 6, h: h + 6 })) c += 160; if (t && e && cheo(e, t, f, q.t)) c += 70; }
      }
      return c;
    };
    const thu = (o: O) => {
      let tot = Infinity, tx = o.x, ty = o.y; const { w, h, t } = o;
      const xet = (x: number, y: number) => {
        x = Math.max(4, Math.min(W - 4 - w, x)); y = Math.max(4, Math.min(H - 4 - h, y));
        const c = gia(o, x, y); if (c < tot - 1e-6) { tot = c; tx = x; ty = y; }
      };
      xet(o.bx, o.by); if (o.m.daXep) xet(o.bx + o.m.dx, o.by + o.m.dy);
      if (t) {
        for (const d of [20, 32, 48, 68, 92, 122, 160, 205, 260]) for (let k = 0; k < 24; k++) {
          const a = k / 24 * 2 * Math.PI, ux = Math.cos(a), uy = Math.sin(a), r = Math.min(w / 2 / Math.max(1e-6, Math.abs(ux)), h / 2 / Math.max(1e-6, Math.abs(uy))) + d;
          xet(t[0] + ux * r - w / 2, t[1] + uy * r - h / 2);
        }
      } else for (const d of [10, 20, 32, 46, 62, 80]) for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * Math.PI; xet(o.bx + Math.cos(a) * d, o.by + Math.sin(a) * d); }
      o.x = tx; o.y = ty; xong.add(o);
    };
    // thẻ chú thích giữ chỗ tác giả đặt nên xếp trước, nhãn có đường kẻ linh hoạt hơn nên xếp sau
    const thuTu = [...L].sort((a, b) => (a.t ? 1 : 0) - (b.t ? 1 : 0) || a.by - b.by);
    for (let v = 0; v < 3; v++) thuTu.forEach(thu);
    for (const o of L) {
      const el = o.m.hop!, dx = o.x - o.bx, dy = o.y - o.by;
      el.style.transition = o.m.daXep ? 'transform .32s ease' : 'none';
      el.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)${o.m.chon ? ' scale(1.1)' : ''}`;
      o.m.dx = dx; o.m.dy = dy; o.m.daXep = true; o.m.toiX = o.x; o.m.toiY = o.y;
    }
  }

  /** Trả về true khi mọi hộp chữ đã đứng đúng chỗ */
  private ve(host: HTMLElement, lop: HTMLElement, camera: THREE.Camera): boolean {
    let yen = true;
    if (!this.svg || this.svg.parentNode !== lop) {
      this.svg?.remove(); this.svg = document.createElementNS(NS, 'svg');
      this.svg.setAttribute('aria-hidden', 'true'); this.svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none';
      lop.prepend(this.svg);
    }
    const R = host.getBoundingClientRect(), svg = this.svg;
    const viec: [Muc, [number, number], DOMRect][] = [];
    this.muc.forEach(m => {
      if (m.hop && m.hop.offsetWidth) this.xetNgoai(m, camera, R);
      const t = m.hop && m.hop.offsetWidth && !m.ngoai ? this.chieu(m, camera, R.width, R.height) : null;
      if (t && m.daXep) viec.push([m, t, m.hop!.getBoundingClientRect()]); else if (m.day) m.day.style.display = 'none';
    });
    for (const [m, t, r] of viec) {
      if (Math.abs(r.left - R.left - (m.toiX ?? 0)) > 1 || Math.abs(r.top - R.top - (m.toiY ?? 0)) > 1) yen = false;
      if (!m.day || m.day.parentNode !== svg) {
        m.day?.remove(); m.day = document.createElementNS(NS, 'g');
        for (const [ten, w] of [['line', 4], ['line', 1.6], ['circle', 0]] as [string, number][]) {
          const l = document.createElementNS(NS, ten);
          if (ten === 'line') { l.setAttribute('stroke-width', String(w)); l.setAttribute('stroke-linecap', 'round'); if (w === 4) { l.setAttribute('stroke', '#fff'); l.setAttribute('stroke-opacity', '.8'); } }
          else { l.setAttribute('r', '3.6'); l.setAttribute('stroke', '#fff'); l.setAttribute('stroke-width', '1.6'); }
          m.day.appendChild(l);
        }
        svg.appendChild(m.day);
      }
      const x = r.left - R.left, y = r.top - R.top, ex = Math.max(x + 6, Math.min(x + r.width - 6, t[0])), ey = Math.max(y + 1, Math.min(y + r.height - 1, t[1]));
      const trong = t[0] > x && t[0] < x + r.width && t[1] > y && t[1] < y + r.height;
      m.day.style.display = trong ? 'none' : '';
      const mau = m.chon ? '#d97706' : m.mau, [a, b, c] = Array.from(m.day.children);
      for (const l of [a, b]) { l.setAttribute('x1', ex.toFixed(1)); l.setAttribute('y1', ey.toFixed(1)); l.setAttribute('x2', t[0].toFixed(1)); l.setAttribute('y2', t[1].toFixed(1)); }
      b.setAttribute('stroke', mau); c.setAttribute('fill', mau); c.setAttribute('cx', t[0].toFixed(1)); c.setAttribute('cy', t[1].toFixed(1));
    }
    return yen;
  }
}
