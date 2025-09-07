"use client"

import { m } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GlareCard } from "@/components/ui/glare-card"

interface AnimatedChartContainerProps {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
  useGlare?: boolean
  index?: number
}

export function AnimatedChartContainer({ 
  title, 
  description, 
  children, 
  className = "", 
  useGlare = true,
  index = 0 
}: AnimatedChartContainerProps) {
  const containerVariants = {
    hidden: { 
      opacity: 0, 
      y: 20,
      scale: 0.98
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        delay: index * 0.15,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  }

  const contentVariants = {
    hidden: { 
      opacity: 0, 
      y: 10
    },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.4,
        delay: index * 0.15 + 0.3,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  }

  const chartVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.9
    },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: {
        duration: 0.8,
        delay: index * 0.15 + 0.5,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  }

  if (useGlare) {
    return (
      <m.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        whileHover={{ 
          y: -2,
          transition: { duration: 0.2 }
        }}
        className={className}
      >
        <GlareCard className="flex flex-col items-start justify-end py-8 px-6 relative w-full overflow-hidden">
          <m.div
            variants={contentVariants}
            className="w-full space-y-2 mb-4"
          >
            <h3 className="font-bold text-white text-xl">{title}</h3>
            {description && (
              <p className="text-white/80 text-sm">{description}</p>
            )}
          </m.div>
          
          <m.div
            variants={chartVariants}
            className="w-full"
          >
            {children}
          </m.div>
        </GlareCard>
      </m.div>
    )
  }

  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ 
        y: -2,
        transition: { duration: 0.2 }
      }}
      className={className}
    >
      <Card className="relative overflow-hidden border-0 shadow-lg bg-gradient-to-br from-card to-card/80 backdrop-blur-sm">
        {/* Subtle gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5" />
        
        <CardHeader className="relative z-10">
          <m.div variants={contentVariants}>
            <CardTitle>{title}</CardTitle>
            {description && (
              <CardDescription>{description}</CardDescription>
            )}
          </m.div>
        </CardHeader>
        
        <CardContent className="relative z-10">
          <m.div
            variants={chartVariants}
            className="w-full"
          >
            {children}
          </m.div>
        </CardContent>
      </Card>
    </m.div>
  )
}