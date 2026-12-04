import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

/** Tab cũ sau khi deploy: chunk cũ không còn tồn tại -> tự tải lại trang MỘT lần (chống lặp vô hạn) */
const CHUNK_RELOAD_KEY = 'chunk-reload-at';
export function reloadOnceForChunkError(message: string): boolean {
  if (!/Failed to fetch dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk .* failed/i.test(message)) return false;
  try {
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
    if (Date.now() - last < 60_000) return false; // vừa tải lại rồi mà vẫn lỗi -> không lặp
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  } catch { /* sessionStorage không dùng được thì vẫn tải lại một lần */ }
  window.location.reload();
  return true;
}
window.addEventListener('unhandledrejection', e => {
  reloadOnceForChunkError(String((e.reason as Error)?.message || e.reason || ''));
});
window.addEventListener('error', e => {
  reloadOnceForChunkError(String(e.message || ''));
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
