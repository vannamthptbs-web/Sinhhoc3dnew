import React from 'react';

/** Chặn trang trắng: lỗi render bất kỳ hiện thông báo + nút thử lại/tải lại/đăng nhập lại. */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; label?: string },
  { error: Error | null }
> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error) {
    console.error('[ErrorBoundary]', this.props.label, error);
    // Web vừa có bản mới thì các tệp cũ không còn: tải lại một lần để lấy bản mới
    if (/dynamically imported module|Importing a module script failed|error loading dynamically/i.test(String(error.message))) {
      try {
        const lan = Number(sessionStorage.getItem('biogen_tai_lai') || 0);
        if (Date.now() - lan > 60000) { sessionStorage.setItem('biogen_tai_lai', String(Date.now())); window.location.reload(); }
      } catch { /* trình duyệt chặn bộ nhớ phiên */ }
    }
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="mx-auto max-w-xl px-4 py-16">
        <h2 className="text-2xl">{this.props.label || 'Trang này'} chưa mở được</h2>
        <p className="mt-3 text-slate-700">Tiến độ của em vẫn còn nguyên. Hãy thử lại, nếu vẫn lỗi thì tải lại trang.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={() => this.setState({ error: null })} className="nut nut-chinh">Thử lại</button>
          <button onClick={() => window.location.reload()} className="nut nut-phu">Tải lại trang</button>
        </div>
        <p className="mt-6 break-words text-sm text-slate-500">Mã lỗi: {String(this.state.error.message || this.state.error)}</p>
      </div>
    );
  }
}
