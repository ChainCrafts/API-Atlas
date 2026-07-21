import React from 'react';
import { clsx } from 'clsx';
import type { HttpMethod } from '../../types';
import './Badge.css';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'get' | 'post' | 'put' | 'delete' | 'patch' | 'other' | 'deprecated' | 'neutral' | 'accent';
  method?: HttpMethod;
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant,
  method,
  size = 'md',
  className,
}) => {
  const effectiveVariant = method ? (method.toLowerCase() as BadgeProps['variant']) : (variant || 'neutral');

  return (
    <span className={clsx('badge', `badge-${effectiveVariant}`, `badge-${size}`, className)}>
      {children}
    </span>
  );
};
