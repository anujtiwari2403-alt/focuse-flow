import React from 'react';

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="ff-grad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7bd0ff" />
        <stop offset="55%" stopColor="#a078ff" />
        <stop offset="100%" stopColor="#d0bcff" />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="32" height="32" rx="9" fill="#122131" stroke="url(#ff-grad)" strokeWidth="1.5" />
    <circle cx="18" cy="18" r="8.5" stroke="url(#ff-grad)" strokeWidth="2.2" strokeDasharray="38 16" strokeLinecap="round" />
    <path d="M18 12.5V18L21.5 20" stroke="#7bd0ff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
