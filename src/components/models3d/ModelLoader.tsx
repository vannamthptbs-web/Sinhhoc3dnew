import React, { useEffect, useState } from 'react';
import { ModelDef, ModelShell } from './engine';
import { MODEL_REGISTRY } from './registry';
import { Loader2 } from 'lucide-react';

interface Props {
  modelId: string;
  onQuizFinish?: (correct: number, total: number) => void;
}

/** Tải mô hình theo id rồi hiển thị trong khung ModelShell */
export const ModelLoader: React.FC<Props> = ({ modelId, onQuizFinish }) => {
  const [def, setDef] = useState<ModelDef | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setDef(null);
    setError(null);
    const loader = MODEL_REGISTRY[modelId];
    if (!loader) {
      setError(`Không tìm thấy mô hình "${modelId}".`);
      return;
    }
    loader()
      .then(m => alive && setDef(m.default))
      .catch(e => {
        const msg = String(e?.message || e);
        // Tab cũ sau deploy: module mô hình cũ không còn -> tự tải lại trang một lần
        if (/Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError/i.test(msg)) {
          try {
            const last = Number(sessionStorage.getItem('chunk-reload-at') || 0);
            if (Date.now() - last >= 60_000) {
              sessionStorage.setItem('chunk-reload-at', String(Date.now()));
              window.location.reload();
              return;
            }
          } catch { /* bỏ qua */ }
        }
        if (alive) setError(msg);
      });
    return () => {
      alive = false;
    };
  }, [modelId]);

  if (error)
    return (
      <div className="rounded-xl bg-rose-50 p-6 text-rose-900" role="alert">
        <p className="font-semibold">Chưa mở được mô hình 3D</p>
        <p className="mt-1 text-[15px]">Kiểm tra mạng rồi tải lại trang. Mục Kiến thức và Luyện tập vẫn dùng được bình thường.</p>
        <button onClick={() => window.location.reload()} className="nut nut-phu mt-4">Tải lại trang</button>
        <p className="mt-3 text-sm text-rose-800">Mã lỗi: {error}</p>
      </div>
    );
  if (!def)
    return (
      <div className="khay flex h-[clamp(400px,62vh,480px)] flex-col items-center justify-center gap-3 px-6 text-center text-slate-700 sm:h-[560px]" role="status" aria-live="polite">
        <Loader2 className="h-8 w-8 animate-spin text-teal-700" aria-hidden="true" />
        <span className="font-semibold">Đang tải mô hình 3D</span>
        <span className="text-sm text-slate-600">Lần đầu có thể mất vài giây, tuỳ mạng.</span>
      </div>
    );
  return <ModelShell def={def} onQuizFinish={onQuizFinish} />;
};
