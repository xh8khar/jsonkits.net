'use client'

import { ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/cn'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: React.ReactNode
  /** Renders a square control with no label — pass `aria-label` alongside it. */
  iconOnly?: boolean
}

const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
  // The primary action carries the accent halo — it's the one control on any
  // screen that should read as "energised".
  primary:
    'bg-accent text-accent-ink font-semibold glow-sm hover:bg-accent-hover hover:glow ' +
    'disabled:bg-line-strong disabled:text-ink-subtle disabled:shadow-none',
  secondary:
    'bg-surface-2 text-ink border border-line hover:border-accent-line hover:text-accent shadow-panel',
  ghost: 'text-ink-muted hover:bg-surface-2 hover:text-accent border border-transparent',
  danger: 'bg-bad text-ink-inverse font-semibold hover:brightness-110 shadow-panel',
}

const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-7 px-2.5 text-xs gap-1.5 rounded-md',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-lg',
}

const iconOnlySizes: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-7 w-7 rounded-md',
  md: 'h-9 w-9 rounded-lg',
  lg: 'h-11 w-11 rounded-lg',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', loading, icon, iconOnly, children, className = '', disabled, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap',
        'transition-[background-color,border-color,color,box-shadow,transform] duration-150',
        'active:translate-y-px disabled:pointer-events-none disabled:opacity-60 cursor-pointer',
        variants[variant],
        iconOnly ? iconOnlySizes[size] : sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
          <path
            className="opacity-90"
            fill="currentColor"
            d="M4 12a8 8 0 0 1 8-8V1.5A10.5 10.5 0 0 0 1.5 12H4z"
          />
        </svg>
      ) : icon ? (
        <span className="flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
      ) : null}
      {!iconOnly && children}
    </button>
  ),
)

Button.displayName = 'Button'
