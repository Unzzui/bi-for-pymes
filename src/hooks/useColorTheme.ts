import { useEffect, useState } from 'react';
import themes from '@/lib/themes.json';

export interface ColorTheme {
  id: string;
  name: string;
  description: string;
  preview: {
    primary: string;
    background: string;
    accent: string;
  };
  colors: {
    light: Record<string, string>;
    dark: Record<string, string>;
  };
}

export function useColorTheme() {
  const [colorTheme, setColorTheme] = useState<string>('default');
  const [mounted, setMounted] = useState(false);

  // Siempre usar light mode (no más dark mode)
  const isDark = false;

  useEffect(() => {
    setMounted(true);
    // Cargar tema guardado al montar
    const savedTheme = localStorage.getItem('color-theme') || 'default';
    setColorTheme(savedTheme);
  }, []);

  useEffect(() => {
    if (mounted) {
      applyColorTheme(colorTheme);
    }
  }, [colorTheme, mounted]);

  const applyColorTheme = (themeId: string) => {
    const theme = themes.themes.find(t => t.id === themeId);
    if (!theme) return;

    const colors = theme.colors.light;
    const root = document.documentElement;

    // Aplicar SOLO los colores de gráficos, no todos los colores del tema
    Object.entries(colors).forEach(([key, value]) => {
      // Solo aplicar colores de gráficos, no sobreescribir colores base del tema
      if (key.startsWith('chart-')) {
        root.style.setProperty(`--${key}`, value as string);
        root.style.setProperty(`--color-${key}`, `hsl(${value})`);
      }
    });

    // Guardar en localStorage
    localStorage.setItem('color-theme', themeId);
  };

  const changeColorTheme = (themeId: string) => {
    setColorTheme(themeId);
    applyColorTheme(themeId);
  };

  const availableThemes = themes.themes as ColorTheme[];

  return {
    colorTheme,
    changeColorTheme,
    availableThemes,
    isDark,
    mounted
  };
}