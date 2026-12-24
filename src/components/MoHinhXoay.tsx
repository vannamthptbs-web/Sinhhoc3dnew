import React, { useEffect, useRef, useState } from 'react';
import { KHUNG, NHAN, SO_KHUNG, GIUA } from '../data/te-bao-xoay';

// Chỗ đặt chữ ở bốn góc khung, nơi tế bào không che tới: [ngang %, dọc %] của đầu đường chỉ
const GOC: [number, number][] = [[7, 15], [7, 84], [93, 15], [93, 84]];
const duong = (i: number) => `/hero/te-bao-${String(i).padStart(2, '0')}.webp`;

/**
 * Tế bào động vật xoay được trên trang chủ: các khung ảnh chụp sẵn từ mô hình 3D của Bài 8,
 * kéo tay để đổi góc nhìn. Nhẹ hơn mô hình thật nên máy yếu vẫn mượt; nhãn bám theo bộ phận.
 */
export const MoHinhXoay: React.FC = () => {
  const [i, setI] = useState(GIUA);
  const [du, setDu] = useState(false);
  const [cham, setCham] = useState(false);
  const goc = useRef<{ x: number; i: number } | null>(null);
  const anh = useRef<HTMLImageElement[]>([]);
  const hop = useRef<HTMLDivElement>(null);

  // Tải các khung còn lại khi trang đã rảnh; người dùng tiết kiệm dữ liệu thì chờ tới lúc chạm vào
  const taiHet = React.useCallback(() => {
    if (anh.current.length) return;
    let con = SO_KHUNG;
    anh.current = Array.from({ length: SO_KHUNG }, (_, k) => {
      const im = new Image(); im.decoding = 'async';
      im.onload = im.onerror = () => { if (--con === 0) setDu(true); };
      im.src = duong(k); return im;
    });
  }, []);
  useEffect(() => {
    const kieu = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    if (kieu?.saveData) return;
    const t = setTimeout(taiHet, 1200);
    return () => clearTimeout(t);
  }, [taiHet]);

  const k = du ? i : GIUA;
  const dat = (k: number) => setI(Math.max(0, Math.min(SO_KHUNG - 1, Math.round(k))));
  const xuong = (e: React.PointerEvent) => { taiHet(); setCham(true); goc.current = { x: e.clientX, i }; hop.current?.setPointerCapture(e.pointerId); };
  const keo = (e: React.PointerEvent) => {
    if (!goc.current) return;
    const w = hop.current?.clientWidth || 500;
    dat(goc.current.i - ((e.clientX - goc.current.x) / w) * SO_KHUNG * 1.1);
  };
  const tha = () => { goc.current = null; };

  return (
    <div className="relative select-none pt-6">
      <div ref={hop} role="slider" tabIndex={0} aria-label="Xoay mô hình tế bào động vật" aria-valuemin={-50} aria-valuemax={50}
        aria-valuenow={Math.round((i / (SO_KHUNG - 1) - 0.5) * 100)} aria-valuetext={`Góc nhìn ${i + 1} trên ${SO_KHUNG}`}
        onPointerDown={xuong} onPointerMove={keo} onPointerUp={tha} onPointerCancel={tha}
        onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); taiHet(); setCham(true); dat(i + (e.key === 'ArrowLeft' ? 1 : -1)); } }}
        className="relative cursor-grab rounded-xl active:cursor-grabbing" style={{ touchAction: 'pan-y', aspectRatio: `${KHUNG[0]} / ${KHUNG[1]}` }}>
        <img src={duong(k)} alt="Mô hình tế bào động vật cắt mở: nhân, lưới nội chất, bộ máy Golgi, ti thể" width={KHUNG[0]} height={KHUNG[1]}
          draggable={false} fetchPriority="high" className="pointer-events-none absolute inset-0 h-full w-full" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {NHAN.map((n, j) => { const [x, y] = n.vi[k]; const [gx, gy] = GOC[j]; return <line key={n.vn} x1={gx} y1={gy} x2={x} y2={y} stroke="#fff" strokeOpacity={0.85} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />; })}
        </svg>
        {NHAN.map((n, j) => {
          const [x, y] = n.vi[k], trai = n.huong < 0, tren = GOC[j][1] < 50;
          return (
            <React.Fragment key={n.vn}>
              <span className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-teal-950 bg-white" style={{ left: `${x}%`, top: `${y}%` }} />
              <span className={`pointer-events-none absolute leading-tight ${trai ? 'left-0 text-left' : 'right-0 text-right'}`} style={tren ? { bottom: `${100 - GOC[j][1] + 1}%` } : { top: `${GOC[j][1] + 1}%` }}>
                <span className="block text-sm font-semibold text-white sm:text-base">{n.vn}</span>
                <span lang="en" className="block text-[13px] italic text-teal-200 sm:text-sm">{n.anh}</span>
              </span>
            </React.Fragment>
          );
        })}
      </div>
      <p className={`mt-1 text-center text-sm text-teal-200 transition-opacity ${cham ? 'opacity-0' : ''}`} aria-hidden="true">Kéo ngang để xoay tế bào</p>
    </div>
  );
};
