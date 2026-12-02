import {useEffect, useState} from 'react';
import {ThemeMode} from '../types';

interface PhoneStatusBarProps {
  dark?: boolean;
  themeMode: ThemeMode;
}

export function PhoneStatusBar({dark = false, themeMode}: PhoneStatusBarProps) {
  const [timeStr, setTimeStr] = useState<string>(() => {
    const now = new Date();
    return now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
      );
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const isWireframe = themeMode === 'wireframe';

  const containerClass = dark
    ? 'bg-slate-950/90 text-white'
    : isWireframe
      ? 'bg-slate-100 text-slate-800 border-b border-dashed border-slate-300'
      : 'bg-white text-slate-800';

  return (
    <div
      className={`h-8 px-6 flex items-center justify-between text-[11px] font-semibold z-50 transition-colors duration-200 shrink-0 ${containerClass}`}>
      <span className="font-mono tabular-nums tracking-tight">{timeStr}</span>

      <div
        className={`w-3.5 h-3.5 rounded-full border ${
          dark
            ? 'bg-black border-slate-700'
            : 'bg-slate-900 border-slate-700'
        }`}
        aria-hidden="true"
      />

      <div className="flex items-center gap-1.5" aria-hidden="true">
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 21L15.6 16.2C14.6 15.45 13.35 15 12 15C10.65 15 9.4 15.45 8.4 16.2L12 21ZM12 3C7.95 3 4.21 4.34 1.2 6.6L3 9C5.5 7.12 8.62 6 12 6C15.38 6 18.5 7.12 21 9L22.8 6.6C19.79 4.34 16.05 3 12 3ZM12 9C9.3 9 6.81 9.89 4.8 11.4L6.6 13.8C8.1 12.67 9.97 12 12 12C14.03 12 15.9 12.67 17.4 13.8L19.2 11.4C17.19 9.89 14.7 9 12 9Z" />
        </svg>
        <div className="w-5 h-2.5 border border-current rounded-[3px] p-[1px] flex items-center">
          <div className="w-full h-full bg-current rounded-[1px]" />
        </div>
      </div>
    </div>
  );
}
