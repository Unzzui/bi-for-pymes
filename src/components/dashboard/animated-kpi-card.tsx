"use client"

import { motion, m } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { LucideIcon } from "lucide-react"

interface AnimatedKPICardProps {
  metric: {
    id: string
    dimension: string
    score: number
    trend: number
    icon?: LucideIcon
  }
  index?: number
}

export function AnimatedKPICard({ metric, index = 0 }: AnimatedKPICardProps) {
  const Icon = metric.icon
  const isPositive = metric.trend > 0
  const isNeutral = metric.trend === 0

  // Animation variants
  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.95 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        delay: index * 0.1,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  }

  const scoreVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8 
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: {
        duration: 0.6,
        delay: index * 0.1 + 0.3,
        type: "spring",
        bounce: 0.4
      }
    }
  }

  const iconVariants = {
    hidden: { 
      opacity: 0, 
      rotate: -10,
      scale: 0.8 
    },
    visible: { 
      opacity: 1, 
      rotate: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        delay: index * 0.1 + 0.2,
        type: "spring",
        stiffness: 200
      }
    }
  }

  const trendVariants = {
    hidden: { 
      opacity: 0, 
      x: isPositive ? -10 : 10 
    },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: {
        duration: 0.4,
        delay: index * 0.1 + 0.5
      }
    }
  }

  // Score color based on value
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-600 dark:text-emerald-400"
    if (score >= 80) return "text-green-600 dark:text-green-400" 
    if (score >= 70) return "text-yellow-600 dark:text-yellow-400"
    if (score >= 60) return "text-orange-600 dark:text-orange-400"
    return "text-red-600 dark:text-red-400"
  }

  const getBadgeVariant = (score: number) => {
    if (score >= 80) return "default"
    if (score >= 60) return "secondary" 
    return "destructive"
  }

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excelente"
    if (score >= 80) return "Bueno"
    if (score >= 70) return "Aceptable" 
    if (score >= 60) return "Regular"
    return "Deficiente"
  }

  return (
    <m.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ 
        y: -4,
        transition: { duration: 0.2 }
      }}
      whileTap={{ 
        scale: 0.98,
        transition: { duration: 0.1 }
      }}
    >
      <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
        {/* Gradient overlay for visual appeal */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5" />
        
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-muted-foreground capitalize">
            {metric.dimension || 'Metric'}
          </CardTitle>
          <m.div
            variants={iconVariants}
            whileHover={{ 
              scale: 1.1,
              rotate: 5,
              transition: { duration: 0.2 }
            }}
          >
            {Icon && (
              <div className="p-2 rounded-lg bg-primary/10 backdrop-blur-sm">
                <Icon className="h-4 w-4 text-primary" />
              </div>
            )}
          </m.div>
        </CardHeader>
        
        <CardContent className="relative z-10">
          <m.div 
            variants={scoreVariants}
            className={`text-3xl font-bold ${getScoreColor(metric.score)} mb-2`}
          >
            {metric.score}%
          </m.div>

          <div className="flex items-center justify-between">
            <m.div 
              variants={trendVariants}
              className="flex items-center space-x-2"
            >
              {isNeutral ? (
                <Minus className="h-3 w-3 text-muted-foreground" />
              ) : isPositive ? (
                <m.div
                  animate={{ y: [-1, -2, -1] }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 2,
                    ease: "easeInOut"
                  }}
                >
                  <TrendingUp className="h-3 w-3 text-green-500" />
                </m.div>
              ) : (
                <m.div
                  animate={{ y: [1, 2, 1] }}
                  transition={{ 
                    repeat: Infinity, 
                    duration: 2,
                    ease: "easeInOut"
                  }}
                >
                  <TrendingDown className="h-3 w-3 text-red-500" />
                </m.div>
              )}
              <span className={`text-xs ${
                isNeutral ? 'text-muted-foreground' :
                isPositive ? 'text-green-600 dark:text-green-400' : 
                'text-red-600 dark:text-red-400'
              }`}>
                {isNeutral ? 'Sin cambios' : `${Math.abs(metric.trend)}% vs anterior`}
              </span>
            </m.div>

            <m.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 + 0.6 }}
            >
              <Badge 
                variant={getBadgeVariant(metric.score)}
                className="text-xs font-medium"
              >
                {getScoreLabel(metric.score)}
              </Badge>
            </m.div>
          </div>

          {/* Progress bar */}
          <m.div 
            className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.1 + 0.7 }}
          >
            <m.div
              className={`h-full rounded-full ${
                metric.score >= 80 ? 'bg-green-500' :
                metric.score >= 60 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${metric.score}%` }}
              transition={{ 
                duration: 1,
                delay: index * 0.1 + 0.8,
                ease: "easeOut"
              }}
            />
          </m.div>
        </CardContent>
      </Card>
    </m.div>
  )
}