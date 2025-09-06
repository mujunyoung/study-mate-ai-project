'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface SkeletonProps {
  className?: string
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded'
  animation?: 'pulse' | 'wave' | 'none'
  width?: string | number
  height?: string | number
}

export function Skeleton({
  className,
  variant = 'rectangular',
  animation = 'pulse',
  width,
  height,
}: SkeletonProps) {
  const baseClasses = 'bg-muted/50'
  
  const variantClasses = {
    text: 'h-4 w-full rounded',
    circular: 'rounded-full',
    rectangular: '',
    rounded: 'rounded-lg'
  }

  const animationVariants = {
    pulse: {
      animate: {
        opacity: [0.5, 1, 0.5],
      },
      transition: {
        duration: 1.5,
        ease: "easeInOut" as const,
        repeat: Infinity,
      }
    },
    wave: {
      animate: {
        backgroundPosition: ["200% 0", "-200% 0"],
      },
      transition: {
        duration: 1.5,
        ease: "linear" as const,
        repeat: Infinity,
      }
    },
    none: {}
  }

  const waveBackground = animation === 'wave' ? {
    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
    backgroundSize: '200% 100%',
  } : {}

  return (
    <motion.div
      className={cn(
        baseClasses,
        variantClasses[variant],
        className
      )}
      style={{
        width: width || undefined,
        height: height || undefined,
        ...waveBackground
      }}
      {...(animation !== 'none' && animationVariants[animation])}
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="flex flex-col space-y-3 p-4">
      <Skeleton variant="rectangular" height={125} className="rounded-lg" />
      <div className="space-y-2">
        <Skeleton variant="text" height={20} />
        <Skeleton variant="text" height={20} width="75%" />
      </div>
    </div>
  )
}

export function SkeletonMessage() {
  return (
    <div className="flex gap-3 p-4">
      <Skeleton variant="circular" width={40} height={40} />
      <div className="flex-1 space-y-2">
        <Skeleton variant="rounded" height={80} />
        <Skeleton variant="text" width={100} height={12} />
      </div>
    </div>
  )
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center space-x-3">
          <Skeleton variant="circular" width={40} height={40} />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" />
            <Skeleton variant="text" width="60%" />
          </div>
        </div>
      ))}
    </div>
  )
}