"use client"

import { motion, m } from "framer-motion"
import { AnimatedKPICard } from "./animated-kpi-card"
import { LucideIcon } from "lucide-react"

interface Metric {
  id: string
  dimension: string
  score: number
  trend: number
  icon?: LucideIcon
}

interface AnimatedMetricsGridProps {
  metrics: Metric[]
  className?: string
}

export function AnimatedMetricsGrid({ metrics, className = "" }: AnimatedMetricsGridProps) {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`grid gap-4 md:grid-cols-2 lg:grid-cols-4 ${className}`}
    >
      {metrics.map((metric, index) => (
        <AnimatedKPICard 
          key={metric.id} 
          metric={metric} 
          index={index}
        />
      ))}
    </m.div>
  )
}