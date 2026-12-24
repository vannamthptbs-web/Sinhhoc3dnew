import React from 'react';

/** Dấu hiệu BIOGEN: xoắn kép nhìn nghiêng, vẽ riêng cho web này */
export const DauHieu: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
    <rect width="40" height="40" rx="9" fill="#0f7a4b" />
    <g fill="none" strokeLinecap="round">
      <g stroke="#b7dec6" strokeWidth="2"><path d="M14.4 11h11.2M16.8 14.4h6.4M16.8 25.6h6.4M14.4 29h11.2" /></g>
      <path d="M13 7.5c0 8.5 14 16.5 14 25" stroke="#fff" strokeWidth="3.4" />
      <path d="M27 7.5c0 3.4-2.2 6.6-4.9 9.6M17.9 22.9C15.2 25.9 13 29.1 13 32.5" stroke="#fff" strokeWidth="3.4" />
    </g>
  </svg>
);

export const TenWeb: React.FC<{ sang?: boolean }> = ({ sang }) => (
  <span className="flex items-center gap-2.5">
    <DauHieu className="h-9 w-9 shrink-0" />
    <span className="leading-tight">
      <span className={`block text-lg font-bold tracking-tight ${sang ? 'text-white' : 'text-slate-900'}`}>BIOGEN</span>
      <span className={`whitespace-nowrap text-xs ${sang ? 'block' : 'hidden min-[400px]:block'} ${sang ? 'text-teal-200' : 'text-slate-500'}`}>Sinh học 10, 11, 12</span>
    </span>
  </span>
);
