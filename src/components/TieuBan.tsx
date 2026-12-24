import React from 'react';
import { hrefFor } from '../hooks/useNavigation';
import { useAuth } from '../hooks/useAuth';
import { anhBia, type BaiHoc } from '../lib/kho-bai';

/** Ảnh chụp mô hình 3D thật của bài, nền trong suốt, đặt trên khay lam kính */
export const AnhMoHinh: React.FC<{ modelId: string; className?: string; ngay?: boolean }> = ({ modelId, className = '', ngay }) => {
  const [hong, setHong] = React.useState(false);
  if (!modelId || hong) return <span className={`block h-full w-full ${className}`} aria-hidden="true" />;
  return (
    <img src={anhBia(modelId)} alt="" width={640} height={480} loading={ngay ? 'eager' : 'lazy'} decoding="async"
      onError={() => setHong(true)} className={`block h-full w-full object-contain ${className}`} />
  );
};

export const phanTram = (p?: { progressPercent?: number }) => Math.max(0, Math.min(100, Math.round(p?.progressPercent || 0)));

/** Vạch tiến độ mảnh dưới ảnh bài, chỉ hiện khi học sinh đã học bài đó */
export const VachTienDo: React.FC<{ pct: number }> = ({ pct }) => pct > 0 ? (
  <span className="absolute inset-x-0 bottom-0 block h-1.5 bg-slate-200" role="progressbar" aria-label="Tiến độ của em" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
    <span className="block h-full bg-amber-300" style={{ width: `${pct}%` }} />
  </span>
) : null;

/** Ô tiêu bản nhỏ trên kệ: ảnh mô hình, số bài, tên bài */
export const TieuBan: React.FC<{ bai: BaiHoc; className?: string }> = ({ bai, className = '' }) => {
  const { userProgress } = useAuth();
  return (
    <a href={hrefFor('topic_detail', { topicId: bai.id })} className={`group block rounded-xl ${className}`}>
      <span className="khay relative block aspect-[4/3] overflow-hidden p-2 transition-colors group-hover:bg-teal-100">
        <AnhMoHinh modelId={bai.modelId} />
        <VachTienDo pct={phanTram(userProgress[bai.id])} />
      </span>
      <span className="mt-2.5 block text-sm text-slate-500">Bài {bai.lesson}</span>
      <span className="block text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-teal-700">{bai.ten}</span>
    </a>
  );
};
