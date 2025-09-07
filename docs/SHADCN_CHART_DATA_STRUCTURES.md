# 📊 Estructuras de Datos para Gráficos Shadcn/UI

## 🎯 Documentación Técnica Crítica

**Fecha:** 2025-09-07  
**Investigado con:** MCP shadcn registry  
**Estado:** ✅ IMPLEMENTADO Y VERIFICADO

Esta documentación define las estructuras exactas de datos requeridas por los componentes de gráficos de shadcn/ui. **CRÍTICO**: El script Python `data_uploader.py` ha sido corregido para generar datos en estos formatos exactos.

---

## 📈 Line Charts

### Estructura Requerida:
```javascript
const chartData = [
  { month: "January", desktop: 186 },
  { month: "February", desktop: 305 },
  { month: "March", desktop: 237 }
]

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig
```

### Componente:
```tsx
<Line dataKey="desktop" stroke="var(--color-desktop)" strokeWidth={2} />
```

### Python Implementation:
```python
chart_data.append({
    str(period_col).lower(): str(row[period_col]),  # ej: "mes"
    str(metric_col).lower().replace('_', ''): float(value)  # ej: "ingresosventas"
})
```

---

## 📊 Bar Charts

### Estructura Requerida:
```javascript
// Single Bar
const chartData = [
  { month: "January", desktop: 186 },
  { month: "February", desktop: 305 }
]

// Multiple Bars
const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 }
]
```

### Componente:
```tsx
<Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
<Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
```

### Python Implementation:
```python
chart_data.append({
    'category': col.replace('_', ' ').title(),
    col.lower().replace('_', ''): total
})
```

---

## 🥧 Pie Charts

### Estructura Requerida (CRÍTICO - incluir 'fill'):
```javascript
const chartData = [
  { 
    category: "Chrome",     // ó browser, type, etc.
    visitors: 275,          // ó value, amount, etc. 
    fill: "var(--color-chrome)" 
  },
  { 
    category: "Safari", 
    visitors: 200, 
    fill: "var(--color-safari)" 
  }
]
```

### Componente:
```tsx
<Pie data={chartData} dataKey="visitors" nameKey="category" />
```

### Python Implementation:
```python
chart_data.append({
    'category': name,
    'value': total,
    'fill': f'var(--color-chart-{i+1})'
})
```

---

## 📈 Area Charts

### Estructura Requerida (igual que Line):
```javascript
const chartData = [
  { month: "January", desktop: 186 },
  { month: "February", desktop: 305 }
]
```

### Componente:
```tsx
<Area 
  dataKey="desktop" 
  fill="var(--color-desktop)" 
  fillOpacity={0.4}
  stroke="var(--color-desktop)" 
/>
```

---

## 🔀 Multi-Line Charts

### Estructura Requerida:
```javascript
const chartData = [
  { 
    month: "January", 
    desktop: 186, 
    mobile: 80,
    tablet: 120 
  },
  { 
    month: "February", 
    desktop: 305, 
    mobile: 200,
    tablet: 150
  }
]
```

### Componente:
```tsx
<Line dataKey="desktop" stroke="var(--color-desktop)" strokeWidth={2} />
<Line dataKey="mobile" stroke="var(--color-mobile)" strokeWidth={2} />
<Line dataKey="tablet" stroke="var(--color-tablet)" strokeWidth={2} />
```

### Python Implementation:
```python
chart_data.append({
    str(period_col).lower(): period,
    'ingresos': revenue_val,
    'costos': cost_val,
    'margen': revenue_val - cost_val
})
```

---

## 🎨 Variables CSS y Configuración

### Variables de Color Disponibles:
- `var(--chart-1)` - Azul primario
- `var(--chart-2)` - Verde secundario  
- `var(--chart-3)` - Amarillo terciario
- `var(--chart-4)` - Rojo cuaternario
- `var(--chart-5)` - Púrpura quinario

### ChartConfig Obligatorio:
```typescript
const chartConfig = {
  [dataKey]: {
    label: "Label Amigable",
    color: "var(--chart-X)",
  },
} satisfies ChartConfig
```

---

## ⚠️ Errores Comunes

### ❌ Formatos Incorrectos:
```javascript
// MAL - Genérico, shadcn/ui NO reconoce:
{ period: "Jan", value: 100 }
{ name: "Chrome", count: 50 }
{ time: "2025-01", amount: 1000 }
```

### ✅ Formatos Correctos:
```javascript
// BIEN - Específico, shadcn/ui SÍ reconoce:
{ mes: "Jan", ingresos: 100 }
{ category: "Chrome", visitors: 50, fill: "var(--color-chrome)" }
{ month: "January", desktop: 1000 }
```

---

## 🔍 Verificación en Base de Datos

### Consulta de Verificación:
```sql
SELECT 
  chart_name, 
  chart_type, 
  LEFT(chart_data::text, 200) as data_sample 
FROM chart_data 
WHERE organization_id = 'your-org-id' 
ORDER BY created_at DESC;
```

### Ejemplo de Datos Correctos:
```json
[
  {"mes": "2025-01", "ingresosventas": 35655.0}, 
  {"mes": "2025-02", "ingresosventas": 24018.0},
  {"mes": "2025-03", "ingresosventas": 37998.0}
]
```

---

## 📚 Referencias MCP

### Buscar Componentes:
```bash
# Buscar todos los gráficos disponibles:
mcp__shadcn__search_items_in_registries(["@shadcn"], "chart")

# Ver ejemplos específicos:
mcp__shadcn__get_item_examples_from_registries(["@shadcn"], "chart-line-default")
mcp__shadcn__get_item_examples_from_registries(["@shadcn"], "chart-bar-demo")
mcp__shadcn__get_item_examples_from_registries(["@shadcn"], "chart-pie-simple")
mcp__shadcn__get_item_examples_from_registries(["@shadcn"], "chart-area-default")
```

### Comandos de Instalación:
```bash
# Instalar componente base:
mcp__shadcn__get_add_command_for_items(["@shadcn/chart"])

# Ver detalles del componente:
mcp__shadcn__view_items_in_registries(["@shadcn/chart"])
```

---

## 🐍 Implementación Python Completa

### Archivo: `python/data_uploader.py`

El script ha sido corregido para generar datos en los formatos exactos requeridos:

#### Gráficos Temporales:
```python
def _create_temporal_charts(self, dataset_id, org_id, df, period_col, columns_by_semantic, category):
    chart_data = []
    for _, row in df.iterrows():
        chart_data.append({
            str(period_col).lower(): str(row[period_col]),
            str(revenue_col).lower().replace('_', ''): float(row[revenue_col]) if pd.notna(row[revenue_col]) else 0
        })
```

#### Gráficos Pie:
```python
def _create_composition_charts(self, dataset_id, org_id, df, numeric_cols, category):
    for i, col in enumerate(main_cols):
        chart_data.append({
            'category': col.replace('_', ' ').title(),
            'value': total,
            'fill': f'var(--color-chart-{i+1})'
        })
```

---

## 🧪 Testing

### Verificar Datos Generados:
```python
# Test script:
python3 python/data_uploader.py \
  --file "uploads/file.xlsx" \
  --org-id "org-id" \
  --user-id "user-id"

# Verificar en BD:
SELECT chart_data FROM chart_data ORDER BY created_at DESC LIMIT 1;
```

### Resultado Esperado:
```json
[
  {"mes": "2025-01", "ingresosventas": 35655.0},
  {"category": "Ingresos", "value": 151511, "fill": "var(--color-chart-1)"}
]
```

---

**🎯 CRÍTICO**: Esta documentación es esencial para que todos los gráficos funcionen correctamente con shadcn/ui. Los datos deben seguir exactamente estos formatos.