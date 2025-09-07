/**
 * 🧠 Analizador Inteligente de Datos para Gráficos
 * 
 * Este sistema analiza automáticamente la estructura de datos y determina:
 * - Campos temporales (fechas, períodos, meses)
 * - Campos numéricos (valores, métricas)
 * - Campos categóricos (categorías, tipos, nombres)
 * - Campos de identificación (IDs, fills)
 */

export interface DataFieldAnalysis {
  field: string
  type: 'temporal' | 'numeric' | 'categorical' | 'identifier' | 'fill'
  confidence: number
  samples: any[]
  format?: string
}

export interface DataAnalysis {
  fields: DataFieldAnalysis[]
  temporalFields: DataFieldAnalysis[]
  numericFields: DataFieldAnalysis[]
  categoricalFields: DataFieldAnalysis[]
  fillFields: DataFieldAnalysis[]
  recommendedMappings: {
    x?: string  // Campo para eje X (temporal o categórico)
    y?: string  // Campo para eje Y (numérico)
    category?: string  // Campo de categoría
    fill?: string  // Campo de color/fill
    period?: string  // Campo temporal específico
    value?: string  // Campo de valor específico
  }
  dataCompatibility: {
    temporal: boolean
    categorical: boolean
    numeric: boolean
    multidimensional: boolean
    pie: boolean
    line: boolean
    bar: boolean
    area: boolean
    radar: boolean
  }
}

/**
 * Patrones para detectar diferentes tipos de campos
 */
const FIELD_PATTERNS = {
  temporal: {
    patterns: [
      /\b(mes|month|fecha|date|periodo|period|time|año|year|dia|day|semana|week)\b/i,
      /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/i,
      /^\d{4}-\d{2}(-\d{2})?$/,  // YYYY-MM o YYYY-MM-DD
      /^\d{2}\/\d{2}\/\d{4}$/,   // DD/MM/YYYY
    ],
    weight: 1.0
  },
  numeric: {
    patterns: [
      /\b(valor|value|monto|amount|total|sum|count|precio|price|costo|cost|ingreso|revenue|venta|sales|ganancia|profit)\b/i,
      /\b(numero|number|qty|cantidad|quantity|score|rating|porcentaje|percentage)\b/i
    ],
    weight: 0.8
  },
  categorical: {
    patterns: [
      /\b(categoria|category|tipo|type|clase|class|grupo|group|sector|area|region|division)\b/i,
      /\b(nombre|name|titulo|title|label|etiqueta|tag|marca|brand)\b/i
    ],
    weight: 0.9
  },
  fill: {
    patterns: [
      /^fill$/i,
      /color/i,
      /^var\(--/  // CSS variables
    ],
    weight: 1.0
  }
}

/**
 * Analiza un array de datos y determina la estructura y tipos
 */
export function analyzeData(data: any[]): DataAnalysis {
  if (!data || data.length === 0) {
    return createEmptyAnalysis()
  }

  // Obtener todos los campos únicos
  const allFields = new Set<string>()
  data.forEach(item => {
    if (item && typeof item === 'object') {
      Object.keys(item).forEach(key => allFields.add(key))
    }
  })

  const fields: DataFieldAnalysis[] = []

  // Analizar cada campo
  for (const field of allFields) {
    const analysis = analyzeField(field, data)
    fields.push(analysis)
  }

  // Clasificar campos por tipo
  const temporalFields = fields.filter(f => f.type === 'temporal')
  const numericFields = fields.filter(f => f.type === 'numeric')
  const categoricalFields = fields.filter(f => f.type === 'categorical')
  const fillFields = fields.filter(f => f.type === 'fill')

  // Generar mapeos recomendados
  const recommendedMappings = generateRecommendedMappings(fields, data)

  // Determinar compatibilidad
  const dataCompatibility = determineCompatibility(fields, data)

  return {
    fields,
    temporalFields,
    numericFields,
    categoricalFields,
    fillFields,
    recommendedMappings,
    dataCompatibility
  }
}

/**
 * Analiza un campo específico
 */
function analyzeField(field: string, data: any[]): DataFieldAnalysis {
  // Obtener muestras del campo
  const samples = data.slice(0, 10).map(item => item?.[field]).filter(val => val != null)
  
  if (samples.length === 0) {
    return {
      field,
      type: 'identifier',
      confidence: 0,
      samples: []
    }
  }

  // Detectar por patrón de nombre
  const typeByName = detectTypeByName(field)
  
  // Detectar por valores
  const typeByValue = detectTypeByValues(samples)
  
  // Combinar detecciones
  let finalType: DataFieldAnalysis['type']
  let confidence: number

  if (typeByName.confidence > 0.7 && typeByValue.confidence > 0.5) {
    finalType = typeByName.type
    confidence = (typeByName.confidence + typeByValue.confidence) / 2
  } else if (typeByName.confidence > typeByValue.confidence) {
    finalType = typeByName.type
    confidence = typeByName.confidence
  } else {
    finalType = typeByValue.type
    confidence = typeByValue.confidence
  }

  return {
    field,
    type: finalType,
    confidence,
    samples: samples.slice(0, 5),
    format: detectFormat(samples, finalType)
  }
}

/**
 * Detecta tipo por nombre del campo
 */
function detectTypeByName(fieldName: string): { type: DataFieldAnalysis['type'], confidence: number } {
  for (const [type, config] of Object.entries(FIELD_PATTERNS)) {
    for (const pattern of config.patterns) {
      if (pattern.test(fieldName)) {
        return {
          type: type as DataFieldAnalysis['type'],
          confidence: config.weight
        }
      }
    }
  }
  
  return { type: 'identifier', confidence: 0 }
}

/**
 * Detecta tipo por valores del campo
 */
function detectTypeByValues(samples: any[]): { type: DataFieldAnalysis['type'], confidence: number } {
  if (samples.length === 0) {
    return { type: 'identifier', confidence: 0 }
  }

  // Contadores
  let numericCount = 0
  let temporalCount = 0
  let fillCount = 0
  let categoricalCount = 0

  for (const sample of samples) {
    if (typeof sample === 'number') {
      numericCount++
    } else if (typeof sample === 'string') {
      // Check if it's a CSS variable (fill)
      if (sample.startsWith('var(--') || sample.startsWith('hsl(var(--')) {
        fillCount++
      }
      // Check if it's temporal
      else if (isTemporalValue(sample)) {
        temporalCount++
      }
      // Check if it's numeric string
      else if (!isNaN(Number(sample)) && sample.trim() !== '') {
        numericCount++
      }
      // Otherwise it's categorical
      else {
        categoricalCount++
      }
    }
  }

  const total = samples.length
  const numericRatio = numericCount / total
  const temporalRatio = temporalCount / total
  const fillRatio = fillCount / total
  const categoricalRatio = categoricalCount / total

  // Determinar tipo dominante
  if (fillRatio > 0.5) {
    return { type: 'fill', confidence: fillRatio }
  } else if (temporalRatio > 0.5) {
    return { type: 'temporal', confidence: temporalRatio }
  } else if (numericRatio > 0.5) {
    return { type: 'numeric', confidence: numericRatio }
  } else if (categoricalRatio > 0.3) {
    return { type: 'categorical', confidence: categoricalRatio }
  } else {
    return { type: 'identifier', confidence: 0.1 }
  }
}

/**
 * Verifica si un valor es temporal
 */
function isTemporalValue(value: string): boolean {
  // YYYY-MM or YYYY-MM-DD
  if (/^\d{4}-\d{2}(-\d{2})?$/.test(value)) return true
  
  // DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return true
  
  // Month names
  if (/^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/i.test(value)) return true
  
  // Try parsing as date
  const date = new Date(value)
  return !isNaN(date.getTime()) && date.getFullYear() > 1900 && date.getFullYear() < 2100
}

/**
 * Detecta formato específico
 */
function detectFormat(samples: any[], type: DataFieldAnalysis['type']): string | undefined {
  if (type === 'temporal' && samples.length > 0) {
    const sample = String(samples[0])
    if (/^\d{4}-\d{2}$/.test(sample)) return 'YYYY-MM'
    if (/^\d{4}-\d{2}-\d{2}$/.test(sample)) return 'YYYY-MM-DD'
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(sample)) return 'DD/MM/YYYY'
  }
  
  if (type === 'numeric' && samples.length > 0) {
    const nums = samples.filter(s => typeof s === 'number' || !isNaN(Number(s)))
    if (nums.length > 0) {
      const max = Math.max(...nums.map(n => Number(n)))
      if (max > 1000000) return 'millions'
      if (max > 1000) return 'thousands'
      if (max < 1 && max > 0) return 'decimal'
    }
  }
  
  return undefined
}

/**
 * Genera mapeos recomendados para gráficos
 */
function generateRecommendedMappings(fields: DataFieldAnalysis[], data: any[]): DataAnalysis['recommendedMappings'] {
  const mappings: DataAnalysis['recommendedMappings'] = {}

  // Buscar mejor campo temporal para X
  const bestTemporal = fields
    .filter(f => f.type === 'temporal')
    .sort((a, b) => b.confidence - a.confidence)[0]
  
  if (bestTemporal) {
    mappings.x = bestTemporal.field
    mappings.period = bestTemporal.field
  }

  // Si no hay temporal, usar categórico para X
  if (!mappings.x) {
    const bestCategorical = fields
      .filter(f => f.type === 'categorical')
      .sort((a, b) => b.confidence - a.confidence)[0]
    
    if (bestCategorical) {
      mappings.x = bestCategorical.field
      mappings.category = bestCategorical.field
    }
  }

  // Buscar mejor campo numérico para Y
  const bestNumeric = fields
    .filter(f => f.type === 'numeric')
    .sort((a, b) => b.confidence - a.confidence)[0]
  
  if (bestNumeric) {
    mappings.y = bestNumeric.field
    mappings.value = bestNumeric.field
  }

  // Buscar campo de fill
  const fillField = fields.find(f => f.type === 'fill')
  if (fillField) {
    mappings.fill = fillField.field
  }

  // Buscar campo categórico adicional
  if (!mappings.category) {
    const categoryField = fields.find(f => f.type === 'categorical')
    if (categoryField) {
      mappings.category = categoryField.field
    }
  }

  return mappings
}

/**
 * Determina compatibilidad con tipos de gráficos
 */
function determineCompatibility(fields: DataFieldAnalysis[], data: any[]): DataAnalysis['dataCompatibility'] {
  const hasTemporalField = fields.some(f => f.type === 'temporal' && f.confidence > 0.5)
  const hasNumericField = fields.some(f => f.type === 'numeric' && f.confidence > 0.5)
  const hasCategoricalField = fields.some(f => f.type === 'categorical' && f.confidence > 0.5)
  const hasFillField = fields.some(f => f.type === 'fill')
  const hasMultipleNumericFields = fields.filter(f => f.type === 'numeric' && f.confidence > 0.5).length > 1
  const fieldCount = fields.length

  return {
    temporal: hasTemporalField,
    categorical: hasCategoricalField,
    numeric: hasNumericField,
    multidimensional: fieldCount > 2,
    
    // Gráficos específicos
    line: hasTemporalField && hasNumericField,
    area: hasTemporalField && hasNumericField,
    bar: (hasCategoricalField || hasTemporalField) && hasNumericField,
    pie: hasCategoricalField && hasNumericField,
    radar: hasMultipleNumericFields || (fieldCount > 3 && hasNumericField)
  }
}

/**
 * Crea análisis vacío
 */
function createEmptyAnalysis(): DataAnalysis {
  return {
    fields: [],
    temporalFields: [],
    numericFields: [],
    categoricalFields: [],
    fillFields: [],
    recommendedMappings: {},
    dataCompatibility: {
      temporal: false,
      categorical: false,
      numeric: false,
      multidimensional: false,
      pie: false,
      line: false,
      bar: false,
      area: false,
      radar: false
    }
  }
}

/**
 * Transforma datos según los mapeos recomendados
 */
export function transformDataWithMappings(
  data: any[], 
  mappings: DataAnalysis['recommendedMappings'],
  targetFormat: 'recharts' | 'shadcn' = 'recharts'
): any[] {
  if (!data || data.length === 0) return []

  return data.map((item, index) => {
    const transformed: any = { ...item }

    // Para Recharts, normalizar campos estándar
    if (targetFormat === 'recharts') {
      // Campo X (temporal o categórico)
      if (mappings.x && item[mappings.x] != null) {
        transformed.x = item[mappings.x]
        transformed.date = item[mappings.x] // Para compatibilidad con LineChart
        transformed.category = item[mappings.x] // Para gráficos categóricos
      }

      // Campo Y (numérico)
      if (mappings.y && item[mappings.y] != null) {
        transformed.y = item[mappings.y]
        transformed.value = item[mappings.y] // Para compatibilidad con LineChart
      }

      // Campo de categoría
      if (mappings.category && item[mappings.category] != null) {
        transformed.category = item[mappings.category]
      }

      // Campo de fill para pie charts
      if (mappings.fill && item[mappings.fill] != null) {
        transformed.fill = item[mappings.fill]
      } else if (!item.fill && mappings.y) {
        // Generar fill automático para pie charts
        transformed.fill = `hsl(var(--chart-${(index % 5) + 1}))`
      }
    }

    return transformed
  })
}