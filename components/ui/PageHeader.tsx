import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  backLink?: {
    href: string;
    label: string;
  };
  icon?: ReactNode;
}

export default function PageHeader({ title, description, actions, backLink, icon }: PageHeaderProps) {
  return (
    <div className="mb-8 rounded-2xl bg-white p-8 shadow-lg ring-1 ring-black/5">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          {icon && (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
              {icon}
            </div>
          )}
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {title}
            </h1>
            {description && (
              <p className="mt-3 text-lg text-neutral-600">
                {description}
              </p>
            )}
          </div>
        </div>
        {(actions || backLink) && (
          <div className="flex items-center gap-3">
            {backLink && (
              <a 
                href={backLink.href}
                className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-600 shadow-sm hover:border-neutral-300 hover:shadow-md transition-all"
              >
                ← {backLink.label}
              </a>
            )}
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}