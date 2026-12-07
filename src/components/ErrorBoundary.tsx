import React from 'react';

/** Chặn trang trắng: lỗi render bất kỳ hiện thông báo + nút thử lại/tải lại/đăng nhập lại. */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; label?: string },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error) { console.error('[ErrorBoundary]', this.props.label, error); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-5">
        <h2 className="text-2xl font-black text-slate-900">Trang gặp lỗi hiển thị</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {this.props.label ? `${this.props.label} ` : ''}không tải được do lỗi bất ngờ.
          Dữ liệu của bạn trên máy chủ không bị ảnh hưởng. Hãy thử lại, hoặc tải lại trang;
          nếu vẫn lỗi, đăng nhập lại rồi mở trang này.
        </p>
        <p className="text-xs text-slate-400 break-words">{String(this.state.error.message || this.state.error)}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => this.setState({ error: null })}
            className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-600 text-white font-bold text-xs cursor-pointer">
            Thử lại
          </button>
          <button onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer">
            Tải lại trang
          </button>
          <a href="#/login"
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs">
            Đăng nhập lại
          </a>
        </div>
      </div>
    );
  }
}
