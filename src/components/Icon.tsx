import React from 'react';

interface IconProps {
  name: string;
  filled?: boolean;
  className?: string;
  'aria-hidden'?: boolean;
}

export const Icon: React.FC<IconProps> = ({
  name,
  filled = false,
  className = '',
  'aria-hidden': ariaHidden = true,
}) => {
  return (
    <span
      className={`material-symbols-outlined ${filled ? 'material-symbols-filled' : ''} ${className}`}
      aria-hidden={ariaHidden}
    >
      {name}
    </span>
  );
};
