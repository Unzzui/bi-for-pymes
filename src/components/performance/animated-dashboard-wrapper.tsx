"use client"

import { Suspense, lazy, useMemo } from 'react'
import { motion, AnimatePresence, LazyMotion, domAnimation, m } from 'framer-motion'

interface AnimatedDashboardWrapperProps {
  children: React.ReactNode
  className?: string
}

// Optimized loading component with reduced animations
const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-64">
    <motion.div
      className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full"
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear"
      }}
    />
  </div>
)

// Performance-optimized error boundary
const ErrorFallback = ({ error }: { error: Error }) => (
  <div className="flex items-center justify-center h-64 text-center">
    <div className="space-y-2">
      <p className="text-destructive">Something went wrong</p>
      <p className="text-sm text-muted-foreground">{error.message}</p>
    </div>
  </div>
)

export function AnimatedDashboardWrapper({ 
  children, 
  className = "" 
}: AnimatedDashboardWrapperProps) {
  // Memoize the wrapper configuration for performance
  const wrapperConfig = useMemo(() => ({
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: {
      duration: 0.3,
      ease: [0.4, 0.0, 0.2, 1]
    }
  }), [])

  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        {...wrapperConfig}
        className={`w-full min-h-screen relative z-10 ${className}`}
      >
        <Suspense fallback={<LoadingSpinner />}>
          <AnimatePresence mode="wait">
            {children}
          </AnimatePresence>
        </Suspense>
      </m.div>
    </LazyMotion>
  )
}

// Performance utilities
export const animationConfig = {
  // Reduced motion for better performance
  fast: {
    duration: 0.2,
    ease: [0.4, 0.0, 0.2, 1]
  },
  normal: {
    duration: 0.3,
    ease: [0.4, 0.0, 0.2, 1]
  },
  slow: {
    duration: 0.5,
    ease: [0.4, 0.0, 0.2, 1]
  }
}

// Viewport-aware animation hook
export const useViewportAnimation = (threshold = 0.1) => {
  return useMemo(() => ({
    initial: "hidden",
    whileInView: "visible",
    viewport: { 
      once: true, 
      amount: threshold,
      margin: "0px 0px -100px 0px"
    }
  }), [threshold])
}

// Performance monitoring
export const logPerformance = (componentName: string, startTime: number) => {
  if (process.env.NODE_ENV === 'development') {
    const endTime = performance.now()
    const duration = endTime - startTime
    if (duration > 100) {
      console.warn(`Performance warning: ${componentName} took ${duration.toFixed(2)}ms to render`)
    }
  }
}