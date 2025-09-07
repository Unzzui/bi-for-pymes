/**
 * Color Palette Configuration
 * 
 * This file defines the color palettes that can be applied to the application.
 * To create a new palette, simply add it to the colorPalettes object.
 */

export interface ColorPalette {
  name: string;
  warmWhite: string;     // Main background color
  barnRed: string;       // Urgent/critical states
  fireBrick: string;     // Main brand/CTA color
  papayaWhip: string;    // Card backgrounds
  prussianBlue: string;  // Dark text/headers  
  airSuperiorityBlue: string; // Medium accents
}

export const colorPalettes: Record<string, ColorPalette> = {
  // Your custom palette (currently active)
  custom: {
    name: "Custom Warm & Red",
    warmWhite: "46 25% 97%",            // #F9F8F6 - your specified background
    barnRed: "0 100% 24%",              // #780000
    fireBrick: "356 83% 41%",           // #c1121f
    papayaWhip: "40 91% 91%",           // #fdf0d5 - card backgrounds
    prussianBlue: "201 100% 14%",       // #003049
    airSuperiorityBlue: "203 39% 57%",  // #669bbc
  },

  // Additional palette options
  blueCorporate: {
    name: "Blue Corporate",
    warmWhite: "220 50% 98%",           // Cool white background
    barnRed: "0 70% 35%",
    fireBrick: "220 100% 50%",          // Bright corporate blue
    papayaWhip: "220 50% 95%",          // Light blue cards
    prussianBlue: "220 100% 15%",       // Dark navy
    airSuperiorityBlue: "220 60% 60%",  // Medium blue
  },

  greenNature: {
    name: "Green Nature",
    warmWhite: "120 20% 98%",           // Cool green-tinted white
    barnRed: "0 70% 35%",
    fireBrick: "120 60% 45%",           // Forest green
    papayaWhip: "120 30% 95%",          // Light green cards
    prussianBlue: "120 100% 15%",       // Dark forest
    airSuperiorityBlue: "120 40% 60%",  // Medium green
  },

  purpleProfessional: {
    name: "Purple Professional",
    warmWhite: "280 15% 98%",           // Purple-tinted white
    barnRed: "0 70% 35%",
    fireBrick: "280 65% 60%",           // Professional purple
    papayaWhip: "280 20% 95%",          // Light purple cards
    prussianBlue: "280 100% 15%",       // Dark purple
    airSuperiorityBlue: "280 40% 60%",  // Medium purple
  },

  orangeVibrant: {
    name: "Orange Vibrant",
    warmWhite: "25 30% 98%",            // Warm orange-tinted white
    barnRed: "0 70% 35%",
    fireBrick: "25 95% 53%",            // Vibrant orange
    papayaWhip: "25 40% 95%",           // Light orange cards
    prussianBlue: "25 100% 15%",        // Dark brown
    airSuperiorityBlue: "25 40% 60%",   // Medium orange
  },
};

/**
 * Apply a color palette to the document
 */
export function applyColorPalette(paletteKey: string) {
  const palette = colorPalettes[paletteKey];
  if (!palette) {
    console.warn(`Color palette "${paletteKey}" not found`);
    return;
  }

  const root = document.documentElement;
  root.style.setProperty('--warm-white', palette.warmWhite);
  root.style.setProperty('--barn-red', palette.barnRed);
  root.style.setProperty('--fire-brick', palette.fireBrick);
  root.style.setProperty('--papaya-whip', palette.papayaWhip);
  root.style.setProperty('--prussian-blue', palette.prussianBlue);
  root.style.setProperty('--air-superiority-blue', palette.airSuperiorityBlue);

  // Save to localStorage for persistence
  localStorage.setItem('selectedColorPalette', paletteKey);
}

/**
 * Get the currently active palette key from localStorage
 */
export function getCurrentPalette(): string {
  if (typeof window === 'undefined') return 'custom'; // Server-side default
  return localStorage.getItem('selectedColorPalette') || 'custom';
}

/**
 * Initialize palette from localStorage on page load
 */
export function initializePalette() {
  if (typeof window === 'undefined') return;
  
  const savedPalette = getCurrentPalette();
  applyColorPalette(savedPalette);
}

/**
 * Hook to use color palette functionality in React components
 */
export function useColorPalette() {
  return {
    palettes: colorPalettes,
    currentPalette: getCurrentPalette(),
    applyPalette: applyColorPalette,
  };
}