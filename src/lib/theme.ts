/**
 * Theme utilities for white-label support
 */

export interface ThemeColors {
  primary: string
  primaryForeground: string
  secondary?: string
  secondaryForeground?: string
}

export interface WhiteLabelTheme {
  name: string
  colors: ThemeColors
  logo?: string
  favicon?: string
  fontFamily?: string
}

/**
 * Apply theme colors to CSS custom properties
 * @param theme - Theme configuration
 */
export function applyTheme(theme: ThemeColors): void {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  
  // Convert hex to HSL for CSS custom properties
  const primaryHsl = hexToHsl(theme.primary)
  const primaryForegroundHsl = hexToHsl(theme.primaryForeground)
  
  root.style.setProperty('--theme-primary', primaryHsl)
  root.style.setProperty('--theme-primary-foreground', primaryForegroundHsl)
  
  if (theme.secondary) {
    root.style.setProperty('--theme-secondary', hexToHsl(theme.secondary))
  }
  
  if (theme.secondaryForeground) {
    root.style.setProperty('--theme-secondary-foreground', hexToHsl(theme.secondaryForeground))
  }
  
  // Apply theme data attribute for CSS targeting
  root.setAttribute('data-theme', 'custom')
}

/**
 * Reset to default theme
 */
export function resetTheme(): void {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  root.removeAttribute('data-theme')
  
  // Remove custom theme properties
  root.style.removeProperty('--theme-primary')
  root.style.removeProperty('--theme-primary-foreground')
  root.style.removeProperty('--theme-secondary')
  root.style.removeProperty('--theme-secondary-foreground')
}

/**
 * Convert hex color to HSL string
 * @param hex - Hex color code
 * @returns HSL string in format "h s% l%"
 */
function hexToHsl(hex: string): string {
  // Remove hash if present
  hex = hex.replace('#', '')
  
  // Parse RGB values
  const r = parseInt(hex.substr(0, 2), 16) / 255
  const g = parseInt(hex.substr(2, 2), 16) / 255
  const b = parseInt(hex.substr(4, 2), 16) / 255
  
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h: number, s: number
  
  const l = (max + min) / 2
  
  if (max === min) {
    h = s = 0 // achromatic
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
      default: h = 0
    }
    
    h /= 6
  }
  
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

/**
 * Generate a theme from a primary color
 * @param primaryColor - Primary color in hex format
 * @returns Complete theme configuration
 */
export function generateThemeFromColor(primaryColor: string): ThemeColors {
  // For simplicity, we'll use white/black as foreground based on luminance
  const luminance = getLuminance(primaryColor)
  const primaryForeground = luminance > 0.5 ? '#000000' : '#ffffff'
  
  return {
    primary: primaryColor,
    primaryForeground,
  }
}

/**
 * Calculate luminance of a hex color
 * @param hex - Hex color code
 * @returns Luminance value between 0 and 1
 */
function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex)
  if (!rgb) return 0
  
  const { r, g, b } = rgb
  
  // Convert to linear RGB
  const linearRgb = [r, g, b].map(c => {
    c = c / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  
  // Calculate luminance
  return 0.2126 * (linearRgb[0] || 0) + 0.7152 * (linearRgb[1] || 0) + 0.0722 * (linearRgb[2] || 0)
}

/**
 * Convert hex to RGB
 * @param hex - Hex color code
 * @returns RGB object or null if invalid
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1] || '0', 16),
    g: parseInt(result[2] || '0', 16),
    b: parseInt(result[3] || '0', 16)
  } : null
}

// Pre-defined theme presets
export const themePresets: Record<string, ThemeColors> = {
  blue: {
    primary: '#3B82F6',
    primaryForeground: '#ffffff',
  },
  green: {
    primary: '#10B981',
    primaryForeground: '#ffffff',
  },
  purple: {
    primary: '#8B5CF6',
    primaryForeground: '#ffffff',
  },
  red: {
    primary: '#EF4444',
    primaryForeground: '#ffffff',
  },
  orange: {
    primary: '#F59E0B',
    primaryForeground: '#ffffff',
  },
  pink: {
    primary: '#EC4899',
    primaryForeground: '#ffffff',
  },
}