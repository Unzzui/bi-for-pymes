# 🎨 Sistema de Temas - DataQuality BI

## 📖 Descripción
Sistema de temas dinámico que permite cambiar los colores de toda la aplicación incluyendo los gráficos. Soporta modo claro/oscuro y múltiples esquemas de colores predefinidos.

## 🚀 Características

- ✅ **6 Temas Predefinidos**: Profesional, Monocromático, Ámbar, Océano, Bosque, Atardecer
- ✅ **Modo Claro/Oscuro**: Cada tema tiene variantes para ambos modos
- ✅ **Aplicación Instantánea**: Los cambios se aplican en tiempo real
- ✅ **Persistencia**: El tema seleccionado se guarda en localStorage
- ✅ **Preview Visual**: Selector con vista previa de colores
- ✅ **Integración Completa**: Afecta todos los componentes y gráficos

## 🎯 Ubicación de Archivos

```
src/
├── lib/
│   └── themes.json          # Definición de todos los temas
├── components/
│   └── theme-selector.tsx   # Componente selector de temas
└── hooks/
    └── useColorTheme.ts     # Hook para gestión de temas
```

## 📝 Cómo Agregar un Nuevo Tema

### 1. Editar `src/lib/themes.json`

Agrega un nuevo objeto al array `themes`:

```json
{
  "id": "purple",  // ID único del tema
  "name": "Púrpura",  // Nombre visible en el selector
  "description": "Elegante tema con tonos púrpuras",  // Descripción corta
  "preview": {
    "primary": "#9333ea",      // Color principal para preview
    "background": "#faf5ff",   // Color de fondo para preview
    "accent": "#7c3aed"        // Color de acento para preview
  },
  "colors": {
    "light": {  // Colores para modo claro
      "background": "270 100% 98%",         // HSL: Fondo principal
      "foreground": "270 30% 10%",          // HSL: Texto principal
      "card": "270 100% 99%",               // HSL: Fondo de tarjetas
      "card-foreground": "270 30% 10%",     // HSL: Texto en tarjetas
      "primary": "271 91% 65%",             // HSL: Color primario
      "primary-foreground": "0 0% 100%",    // HSL: Texto sobre primario
      "secondary": "270 20% 90%",           // HSL: Color secundario
      "secondary-foreground": "270 30% 20%",// HSL: Texto sobre secundario
      "muted": "270 18% 96%",               // HSL: Color muted
      "muted-foreground": "270 15% 40%",    // HSL: Texto muted
      "accent": "272 72% 55%",              // HSL: Color de acento
      "accent-foreground": "270 30% 10%",   // HSL: Texto sobre acento
      "destructive": "0 84% 60%",           // HSL: Color destructivo
      "destructive-foreground": "0 0% 100%",// HSL: Texto sobre destructivo
      "border": "270 20% 90%",              // HSL: Bordes
      "input": "270 20% 90%",               // HSL: Inputs
      "ring": "271 91% 65%",                // HSL: Focus ring
      // Colores para gráficos (5 colores mínimo)
      "chart-1": "271 91% 65%",  // Gráfico color 1
      "chart-2": "280 85% 60%",  // Gráfico color 2
      "chart-3": "290 80% 55%",  // Gráfico color 3
      "chart-4": "260 75% 65%",  // Gráfico color 4
      "chart-5": "250 70% 70%"   // Gráfico color 5
    },
    "dark": {  // Colores para modo oscuro
      "background": "270 20% 8%",
      "foreground": "270 20% 95%",
      "card": "270 20% 12%",
      "card-foreground": "270 20% 95%",
      "primary": "271 91% 65%",
      "primary-foreground": "0 0% 100%",
      "secondary": "270 20% 16%",
      "secondary-foreground": "270 20% 95%",
      "muted": "270 15% 20%",
      "muted-foreground": "270 15% 65%",
      "accent": "272 72% 45%",
      "accent-foreground": "270 20% 95%",
      "destructive": "0 62% 50%",
      "destructive-foreground": "0 0% 100%",
      "border": "270 15% 25%",
      "input": "270 15% 25%",
      "ring": "271 91% 65%",
      "chart-1": "271 91% 75%",
      "chart-2": "280 85% 70%",
      "chart-3": "290 80% 65%",
      "chart-4": "260 75% 55%",
      "chart-5": "250 70% 50%"
    }
  }
}
```

### 2. Formato de Colores

- **Todos los colores deben estar en formato HSL**: `"hue saturation% lightness%"`
- **Ejemplo**: `"271 91% 65%"` = hue: 271°, saturation: 91%, lightness: 65%
- **Convertidor online**: https://www.w3schools.com/colors/colors_hsl.asp

### 3. Variables CSS Disponibles

#### Colores Base
- `background`: Fondo principal de la aplicación
- `foreground`: Color de texto principal
- `card`: Fondo de las tarjetas
- `card-foreground`: Texto en tarjetas
- `popover`: Fondo de popovers (opcional, puede ser igual a card)
- `popover-foreground`: Texto en popovers (opcional)

#### Colores de Acción
- `primary`: Color principal (botones, links)
- `primary-foreground`: Texto sobre color primario
- `secondary`: Color secundario
- `secondary-foreground`: Texto sobre color secundario
- `accent`: Color de acento
- `accent-foreground`: Texto sobre color de acento
- `destructive`: Color para acciones destructivas
- `destructive-foreground`: Texto sobre color destructivo

#### Colores UI
- `muted`: Color suavizado para fondos sutiles
- `muted-foreground`: Texto suavizado
- `border`: Color de bordes
- `input`: Fondo de inputs
- `ring`: Color del focus ring

#### Colores de Gráficos
- `chart-1` hasta `chart-5`: Colores para los gráficos (mínimo 5)

## 🎨 Paletas de Ejemplo

### Tema Coral
```json
"light": {
  "primary": "0 72% 51%",        // Coral
  "chart-1": "0 72% 51%",        // Coral
  "chart-2": "15 80% 55%",       // Naranja coral
  "chart-3": "30 85% 60%",       // Melocotón
  "chart-4": "345 70% 55%",      // Rosa coral
  "chart-5": "355 75% 60%"       // Rosa salmón
}
```

### Tema Índigo
```json
"light": {
  "primary": "239 84% 67%",      // Índigo
  "chart-1": "239 84% 67%",      // Índigo
  "chart-2": "234 89% 62%",      // Azul índigo
  "chart-3": "243 75% 70%",      // Lavanda
  "chart-4": "230 70% 65%",      // Azul real
  "chart-5": "250 80% 75%"       // Violeta claro
}
```

## 🔧 Tips para Crear Temas

1. **Contraste**: Asegúrate de que `foreground` tenga suficiente contraste con `background`
2. **Armonía**: Los colores `chart-1` a `chart-5` deben ser distinguibles pero armoniosos
3. **Modo Oscuro**: En modo oscuro, reduce la saturación y ajusta la luminosidad
4. **Testing**: Prueba el tema en ambos modos y verifica la legibilidad
5. **Consistencia**: Mantén la misma familia de colores para una experiencia coherente

## 🚀 Uso del Selector

El selector de temas aparece en el header del dashboard:
1. Click en el botón de tema
2. Selecciona modo claro/oscuro/sistema
3. Elige el esquema de colores
4. Los cambios se aplican instantáneamente

## 📊 Impacto en Gráficos

Los colores de los gráficos se actualizan automáticamente:
- **KPI Cards**: Usan `chart-1` como color principal
- **Bar Charts**: Alternan entre `chart-1` y `chart-2`
- **Line Charts**: Usan la paleta completa `chart-1` a `chart-5`
- **Pie Charts**: Distribuyen todos los colores disponibles

## 🔄 Persistencia

El tema seleccionado se guarda en:
- `localStorage.getItem('color-theme')`: ID del tema de color
- `localStorage.getItem('theme')`: Modo (light/dark/system)

## 📱 Responsive

El selector se adapta a diferentes tamaños de pantalla:
- **Desktop**: Muestra nombre completo del tema
- **Mobile**: Solo muestra icono de paleta
- **Grid**: 2 columnas en todos los dispositivos

## 🐛 Troubleshooting

### El tema no se aplica
- Verifica que el ID sea único
- Revisa que todos los colores estén en formato HSL correcto
- Asegúrate de que el JSON sea válido

### Los gráficos no cambian de color
- Verifica que `chart-1` a `chart-5` estén definidos
- Revisa que los valores no tengan `hsl()` wrapper

### El tema no persiste al recargar
- Verifica que localStorage esté habilitado
- Revisa la consola del navegador por errores

## 📚 Recursos

- [HSL Color Picker](https://hslpicker.com/)
- [Coolors.co](https://coolors.co/) - Generador de paletas
- [Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Tailwind Color Palette](https://tailwindcss.com/docs/customizing-colors)