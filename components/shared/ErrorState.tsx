'use client'

import { AlertTriangle, RotateCcw } from 'lucide-react'

interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}

export default function ErrorState({
  title = 'Something went wrong',
  description = 'We could not load this content. Please try again.',
  onRetry,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`glass-card flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}
    >
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle size={26} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground text-pretty">
        {description}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="glass-button-outline mt-5">
          <RotateCcw size={16} />
          Try again
        </button>
      )}
    </div>
  )
}
