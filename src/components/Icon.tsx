import React from 'react';

interface IconProps {
  name: string;
  filled?: boolean;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({ name, filled = false, className = '' }) => {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined leading-none ${filled ? 'material-symbols-filled' : ''} ${className}`}
    >
      {name}
    </span>
  );
};
