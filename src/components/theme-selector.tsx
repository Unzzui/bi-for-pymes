"use client"

import * as React from "react"
import { Check, Palette, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useColorTheme } from "@/hooks/useColorTheme"

export function ThemeSelector() {
  const { 
    colorTheme, 
    changeColorTheme, 
    availableThemes, 
    isDark,
    mounted 
  } = useColorTheme()

  if (!mounted) return null

  const currentTheme = availableThemes.find(t => t.id === colorTheme)

  // Función para convertir HSL string a formato CSS
  const hslToColor = (hslString: string) => {
    return `hsl(${hslString})`
  }

  // Obtener los colores del tema actual para la vista previa dinámica
  const getThemeChartColors = (theme: any) => {
    const colors = theme.colors.light // Siempre usar light ya que isDark es false
    return [
      colors['chart-1'],
      colors['chart-2'],
      colors['chart-3'],
      colors['chart-4'],
      colors['chart-5']
    ].filter(Boolean)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className="gap-2 transition-all duration-200 hover:scale-105"
        >
          <Palette className="h-4 w-4" />
          <span className="hidden sm:inline-block">{currentTheme?.name || 'Tema'}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80 bg-background/95 backdrop-blur-sm" align="end">
        <DropdownMenuLabel className="flex items-center gap-2">
          <Palette className="h-4 w-4" />
          Personalizar Apariencia
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* Grid de temas con preview */}
        <div className="p-2">
          <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Seleccionar esquema de colores
          </p>
          <div className="grid grid-cols-2 gap-2">
            {availableThemes.map((theme) => {
              const chartColors = getThemeChartColors(theme)
              return (
                <button
                  key={theme.id}
                  onClick={() => changeColorTheme(theme.id)}
                  className={cn(
                    "relative group flex flex-col gap-2 p-3 rounded-lg border-2 transition-all duration-200",
                    "hover:scale-105 hover:shadow-md bg-card",
                    colorTheme === theme.id
                      ? "border-primary shadow-sm"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  {/* Preview de los 5 colores de charts */}
                  <div className="flex gap-0.5 mb-2 justify-center">
                    {chartColors.map((color, index) => (
                      <div
                        key={index}
                        className="w-5 h-5 rounded border border-border/50 shadow-sm transition-transform group-hover:scale-110"
                        style={{ 
                          backgroundColor: hslToColor(color),
                          transitionDelay: `${index * 50}ms`
                        }}
                      />
                    ))}
                  </div>
                  
                  {/* Nombre y descripción */}
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-medium">{theme.name}</span>
                      {colorTheme === theme.id && (
                        <Check className="h-3 w-3 text-primary" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {theme.description}
                    </p>
                  </div>

                  {/* Indicador de selección */}
                  {colorTheme === theme.id && (
                    <div className="absolute top-1 right-1">
                      <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <DropdownMenuSeparator />
        
        {/* Preview en vivo del tema actual */}
        {currentTheme && (
          <div className="p-3 bg-card rounded-md mx-2 mb-2 border">
            <p className="text-xs text-muted-foreground mb-2">Colores activos del tema</p>
            <div className="flex gap-1">
              {getThemeChartColors(currentTheme).map((color, index) => (
                <div 
                  key={index}
                  className="flex-1 h-8 rounded border border-border/50 shadow-inner" 
                  style={{ backgroundColor: hslToColor(color) }}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Información adicional */}
        <div className="px-3 pb-2">
          <p className="text-xs text-muted-foreground">
            Los cambios se aplican inmediatamente a todos los gráficos y componentes
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}