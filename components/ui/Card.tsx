import { HTMLAttributes, forwardRef } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'gradient' | 'bordered';
  padding?: 'sm' | 'md' | 'lg';
  hover?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className = '', variant = 'default', padding = 'md', hover = true, children, ...props }, ref) => {
    const baseClasses = 'rounded-xl transition-all duration-200';
    
    const variants = {
      default: 'bg-white shadow-lg ring-1 ring-black/5',
      gradient: 'bg-gradient-to-r from-white to-neutral-50 shadow-md ring-1 ring-black/5',
      bordered: 'border border-neutral-200 bg-white shadow-sm'
    };

    const paddings = {
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6'
    };

    const hoverEffect = hover ? 'hover:shadow-xl hover:scale-[1.02]' : '';

    return (
      <div
        ref={ref}
        className={`${baseClasses} ${variants[variant]} ${paddings[padding]} ${hoverEffect} ${className}`}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;