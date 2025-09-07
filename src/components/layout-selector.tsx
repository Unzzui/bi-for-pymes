"use client"

import * as React from "react"
import { 
  LayoutGrid, 
  BarChart3, 
  Settings2, 
  DollarSign,
  Briefcase,
  TrendingUp,
  Package,
  Wallet
} from "lucide-react"
import { cn } from "@/lib/utils"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export type LayoutType = 'executive' | 'analytics' | 'operations' | 'financial'

interface LayoutOption {
  value: LayoutType
  label: string
  description: string
  icon: React.ElementType
  color: string
}

const layoutOptions: LayoutOption[] = [
  {
    value: 'executive',
    label: 'Ejecutivo',
    description: 'Vista general para directivos',
    icon: Briefcase,
    color: 'text-blue-600'
  },
  {
    value: 'analytics',
    label: 'Análisis',
    description: 'Métricas detalladas y tendencias',
    icon: TrendingUp,
    color: 'text-green-600'
  },
  {
    value: 'operations',
    label: 'Operaciones',
    description: 'Control de procesos y operaciones',
    icon: Package,
    color: 'text-orange-600'
  },
  {
    value: 'financial',
    label: 'Financiero',
    description: 'Indicadores financieros clave',
    icon: Wallet,
    color: 'text-purple-600'
  }
]

interface LayoutSelectorProps {
  value: LayoutType
  onChange: (value: LayoutType) => void
  className?: string
  variant?: 'default' | 'compact'
}

export function LayoutSelector({ 
  value, 
  onChange, 
  className,
  variant = 'default'
}: LayoutSelectorProps) {
  const isCompact = variant === 'compact'
  
  return (
    <TooltipProvider>
      <div className={cn("flex items-center gap-2", className)}>
        {!isCompact && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LayoutGrid className="h-4 w-4" />
            <span className="hidden lg:inline">Layout:</span>
          </div>
        )}
        
        <ToggleGroup 
          type="single" 
          value={value} 
          onValueChange={(newValue) => newValue && onChange(newValue as LayoutType)}
          className={cn(
            "flex gap-1",
            isCompact ? "p-0.5 bg-muted/50 rounded-lg" : ""
          )}
        >
          {layoutOptions.map((option) => {
            const Icon = option.icon
            
            return (
              <Tooltip key={option.value}>
                <TooltipTrigger asChild>
                  <ToggleGroupItem
                    value={option.value}
                    aria-label={option.label}
                    className={cn(
                      "data-[state=on]:bg-background data-[state=on]:shadow-sm",
                      "transition-all duration-200",
                      isCompact 
                        ? "h-8 w-8 p-0" 
                        : "h-9 px-3 gap-2",
                      value === option.value && !isCompact && option.color
                    )}
                  >
                    <Icon className={cn(
                      "h-4 w-4 transition-colors",
                      value === option.value ? option.color : ""
                    )} />
                    {!isCompact && (
                      <span className="text-sm hidden sm:inline">
                        {option.label}
                      </span>
                    )}
                  </ToggleGroupItem>
                </TooltipTrigger>
                <TooltipContent 
                  side="bottom" 
                  className="max-w-[200px]"
                >
                  <div className="space-y-1">
                    <p className="font-semibold">{option.label}</p>
                    <p className="text-xs text-muted-foreground">
                      {option.description}
                    </p>
                  </div>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </ToggleGroup>
      </div>
    </TooltipProvider>
  )
}

// Componente alternativo con diseño de tarjetas
export function LayoutSelectorCards({ 
  value, 
  onChange,
  className 
}: Omit<LayoutSelectorProps, 'variant'>) {
  return (
    <div className={cn("grid grid-cols-2 sm:grid-cols-4 gap-2", className)}>
      {layoutOptions.map((option) => {
        const Icon = option.icon
        const isSelected = value === option.value
        
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative p-3 rounded-lg border-2 transition-all duration-200",
              "hover:scale-105 hover:shadow-md",
              "flex flex-col items-center gap-2 text-center",
              isSelected
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-border hover:border-primary/50 bg-card"
            )}
          >
            <Icon className={cn(
              "h-6 w-6 transition-colors",
              isSelected ? option.color : "text-muted-foreground"
            )} />
            <div>
              <p className="text-sm font-medium">{option.label}</p>
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                {option.description}
              </p>
            </div>
            {isSelected && (
              <div className="absolute top-1 right-1">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}