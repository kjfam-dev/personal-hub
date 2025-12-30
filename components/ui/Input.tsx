import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  helperText?: string;
  label?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error = false, helperText, label, ...props }, ref) => {
    const baseClasses = 'w-full rounded-lg border px-4 py-3 text-sm transition-all outline-none';
    const stateClasses = error 
      ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100'
      : 'border-neutral-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
    const placeholderClasses = 'placeholder:text-neutral-400';

    return (
      <div className="space-y-1">
        {label && (
          <label className="block text-sm font-medium text-neutral-700">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`${baseClasses} ${stateClasses} ${placeholderClasses} ${className}`}
          {...props}
        />
        {helperText && (
          <p className={`text-xs ${error ? 'text-red-600' : 'text-neutral-500'}`}>
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;