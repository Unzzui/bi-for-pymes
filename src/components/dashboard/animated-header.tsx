"use client"

import { motion, m } from "framer-motion"
import { TypingAnimation } from "@/components/magicui/typing-animation"

interface AnimatedHeaderProps {
  title?: string
  subtitle?: string
  className?: string
}

export function AnimatedHeader({ 
  title = "Panel de Calidad de Datos", 
  subtitle = "Monitorea las métricas y tendencias de calidad de datos de tu organización en tiempo real",
  className = ""
}: AnimatedHeaderProps) {
  const containerVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.4, 0.0, 0.2, 1],
        staggerChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.4, 0.0, 0.2, 1]
      }
    }
  }

  return (
    <m.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`mb-8 ${className}`}
    >
      <div className="relative">
        {/* Background gradient blur effect */}
        <m.div 
          className="absolute -inset-4 bg-gradient-to-r from-primary/10 via-transparent to-secondary/10 rounded-lg blur-xl"
          animate={{
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        <div className="relative">
          <m.div variants={itemVariants}>
            <TypingAnimation
              className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent"
              text={title}
              duration={50}
            />
          </m.div>
          
          <m.p
            variants={itemVariants}
            className="text-muted-foreground mt-2 max-w-2xl"
          >
            {subtitle}
          </m.p>

          {/* Decorative elements */}
          <m.div
            className="absolute -top-2 -right-2 w-12 h-12 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-md"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          
          <m.div
            className="absolute -bottom-2 -left-2 w-8 h-8 bg-gradient-to-tr from-secondary/20 to-primary/20 rounded-full blur-sm"
            animate={{
              scale: [1.2, 1, 1.2],
              rotate: [360, 180, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1
            }}
          />
        </div>
      </div>
    </m.div>
  )
}