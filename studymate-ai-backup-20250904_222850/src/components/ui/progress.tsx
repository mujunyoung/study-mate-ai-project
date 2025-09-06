'use client'

import * as React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ProgressProps {
  value?: number
  max?: number
  className?: string
  indicatorClassName?: string
  animated?: boolean
  showValue?: boolean
  variant?: 'default' | 'gradient' | 'striped'
}

export function Progress({
  value = 0,
  max = 100,
  className,
  indicatorClassName,
  animated = true,
  showValue = false,
  variant = 'default'
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)

  const variantClasses = {
    default: 'bg-primary',
    gradient: 'bg-gradient-to-r from-primary to-secondary',
    striped: 'bg-gradient-to-r from-primary to-secondary bg-[length:30px_30px] bg-[linear-gradient(45deg,rgba(255,255,255,.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,.15)_50%,rgba(255,255,255,.15)_75%,transparent_75%,transparent)]'
  }

  const stripedAnimation = variant === 'striped' ? {
    animate: {
      backgroundPosition: ['0px 0px', '30px 0px']
    },
    transition: {
      duration: 1,
      ease: 'linear' as const,
      repeat: Infinity
    }
  } : {}

  return (
    <div className="relative">
      <div
        className={cn(
          'relative h-2 w-full overflow-hidden rounded-full bg-muted',
          className
        )}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <motion.div
          className={cn(
            'h-full rounded-full',
            variantClasses[variant],
            indicatorClassName
          )}
          initial={animated ? { width: 0 } : { width: `${percentage}%` }}
          animate={{ width: `${percentage}%` }}
          transition={animated ? { duration: 0.5, ease: 'easeOut' as const } : undefined}
          {...stripedAnimation}
        />
      </div>
      {showValue && (
        <div className="mt-1 text-xs text-muted-foreground text-right">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  )
}

interface CircularProgressProps {
  value?: number
  max?: number
  size?: number
  strokeWidth?: number
  className?: string
  showValue?: boolean
  animated?: boolean
}

export function CircularProgress({
  value = 0,
  max = 100,
  size = 60,
  strokeWidth = 4,
  className,
  showValue = true,
  animated = true
}: CircularProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className={cn('relative inline-flex', className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-none stroke-muted"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-none stroke-primary"
          strokeLinecap="round"
          initial={animated ? { strokeDashoffset: circumference } : { strokeDashoffset: offset }}
          animate={{ strokeDashoffset: offset }}
          transition={animated ? { duration: 0.5, ease: 'easeOut' } : undefined}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      {showValue && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-medium">{Math.round(percentage)}%</span>
        </div>
      )}
    </div>
  )
}

interface IndeterminateProgressProps {
  className?: string
  variant?: 'linear' | 'circular'
}

export function IndeterminateProgress({
  className,
  variant = 'linear'
}: IndeterminateProgressProps) {
  if (variant === 'circular') {
    return (
      <motion.div
        className={cn('h-8 w-8', className)}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, ease: 'linear', repeat: Infinity }}
      >
        <svg className="h-full w-full" viewBox="0 0 24 24">
          <circle
            className="stroke-primary/20"
            cx="12"
            cy="12"
            r="10"
            strokeWidth="3"
            fill="none"
          />
          <motion.circle
            className="stroke-primary"
            cx="12"
            cy="12"
            r="10"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0.2, rotate: 0 }}
            animate={{ pathLength: [0.2, 0.8, 0.2], rotate: [0, 180, 360] }}
            transition={{ duration: 1.5, ease: 'easeInOut', repeat: Infinity }}
          />
        </svg>
      </motion.div>
    )
  }

  return (
    <div className={cn('h-1 w-full overflow-hidden rounded-full bg-muted', className)}>
      <motion.div
        className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent"
        animate={{ x: ['0%', '400%'] }}
        transition={{ duration: 1.5, ease: 'linear', repeat: Infinity }}
      />
    </div>
  )
}