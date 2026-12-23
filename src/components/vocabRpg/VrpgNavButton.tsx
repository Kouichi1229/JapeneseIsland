'use client';

import React from 'react';

export type VrpgNavIcon = 'torii' | 'compass' | 'close';

const ICONS: Record<VrpgNavIcon, React.ReactNode> = {
  torii: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M3 5.5c3 1.2 15 1.2 18 0" />
      <path d="M5 9.5h14" />
      <path d="M7 5.8V20M17 5.8V20" />
      <path d="M10.2 9.5 9.2 20M13.8 9.5l1 10.5" />
    </svg>
  ),
  compass: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="m15.4 8.6-2 4.8-4.8 2 2-4.8z" />
    </svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  ),
};

export interface VrpgNavButtonProps {
  icon: VrpgNavIcon;
  label: string;
  onClick: () => void;
  className?: string;
}

/** 和風膠囊導航鈕：雙層描邊＋底部立體厚度，按下時下沉模擬真實按鍵手感。 */
export const VrpgNavButton: React.FC<VrpgNavButtonProps> = ({ icon, label, onClick, className }) => (
  <button
    type="button"
    className={`vrpg-nav-btn rounded-full border-b-4 active:translate-y-0.5 transition-all${className ? ` ${className}` : ''}`}
    onClick={onClick}
  >
    <span className="vrpg-nav-btn-icon" aria-hidden="true">{ICONS[icon]}</span>
    <span>{label}</span>
  </button>
);

export default VrpgNavButton;
