import { ReactNode } from 'react';

interface FormSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  variant?: 'default' | 'success' | 'info' | 'warning';
}

export default function FormSection({ title, description, children, variant = 'default' }: FormSectionProps) {
  const variants = {
    default: {
      bg: 'from-neutral-50 to-neutral-100',
      border: 'border-neutral-200',
      dot: 'bg-neutral-500'
    },
    success: {
      bg: 'from-green-50 to-emerald-50',
      border: 'border-green-200',
      dot: 'bg-green-500'
    },
    info: {
      bg: 'from-blue-50 to-indigo-50',
      border: 'border-blue-200',
      dot: 'bg-blue-500'
    },
    warning: {
      bg: 'from-orange-50 to-yellow-50',
      border: 'border-orange-200',
      dot: 'bg-orange-500'
    }
  };

  const variantClasses = variants[variant];

  return (
    <div className={`rounded-lg bg-gradient-to-r ${variantClasses.bg} p-4 border ${variantClasses.border}`}>
      <div className="mb-3 flex items-center gap-2">
        <div className={`h-2 w-2 rounded-full ${variantClasses.dot}`}></div>
        <h4 className="text-sm font-semibold text-neutral-700">{title}</h4>
      </div>
      {description && (
        <p className="mb-3 text-xs text-neutral-600">{description}</p>
      )}
      {children}
    </div>
  );
}