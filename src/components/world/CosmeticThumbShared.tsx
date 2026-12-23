'use client';

export const SKIN = '#f4cba7';
export const INK = '#3b332b';

export function ThumbShell({ children, tint = '#fffaf0' }: { children: React.ReactNode; tint?: string }) {
  return <svg viewBox="0 0 64 64" className="h-full w-full" role="img" aria-hidden="true">
    <rect x="1" y="1" width="62" height="62" rx="16" fill={tint} stroke="#e7d9bf" strokeWidth="1.4" />
    <circle cx="32" cy="33" r="24" fill="#ffffff" fillOpacity="0.45" />
    {children}
  </svg>;
}
