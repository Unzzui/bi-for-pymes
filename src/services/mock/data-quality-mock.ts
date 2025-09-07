// Mock data for DataQuality BI Platform Dashboard
// Context: PYME Chilean tech business selling DataQuality BI solutions

// Data Quality Evolution - 30 days of data quality metrics
export const dataQualityEvolution = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000)
  const dateString = date.getFullYear() + '-' + 
    String(date.getMonth() + 1).padStart(2, '0') + '-' + 
    String(date.getDate()).padStart(2, '0')
  const baseCompleteness = 85 + Math.sin(i * 0.2) * 8 + Math.random() * 6
  const baseAccuracy = 88 + Math.cos(i * 0.15) * 7 + Math.random() * 5  
  const baseConsistency = 82 + Math.sin(i * 0.1) * 9 + Math.random() * 7

  return {
    date: dateString,
    completeness: Math.max(70, Math.min(98, Math.round(baseCompleteness * 100) / 100)),
    accuracy: Math.max(75, Math.min(96, Math.round(baseAccuracy * 100) / 100)),
    consistency: Math.max(68, Math.min(95, Math.round(baseConsistency * 100) / 100))
  }
})

// Data Sources - typical PYME data sources
export const dataSources = [
  {
    source: "SAP Business One",
    records: 45820,
    quality_score: 92,
    status: 'connected' as const
  },
  {
    source: "Excel Ventas",
    records: 12350,
    quality_score: 67,
    status: 'error' as const
  },
  {
    source: "CRM Pipedrive",
    records: 8790,
    quality_score: 88,
    status: 'connected' as const
  },
  {
    source: "E-commerce DB",
    records: 23670,
    quality_score: 85,
    status: 'syncing' as const
  },
  {
    source: "Google Sheets",
    records: 5420,
    quality_score: 71,
    status: 'connected' as const
  },
  {
    source: "Facturación XML",
    records: 18940,
    quality_score: 94,
    status: 'connected' as const
  }
]

// Quality Trends - advanced metrics
export const qualityTrends = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000)
  const dateString = date.getFullYear() + '-' + 
    String(date.getMonth() + 1).padStart(2, '0') + '-' + 
    String(date.getDate()).padStart(2, '0')
  const baseTimeliness = 78 + Math.sin(i * 0.3) * 12 + Math.random() * 8
  const baseValidity = 84 + Math.cos(i * 0.2) * 9 + Math.random() * 6
  const baseUniqueness = 91 + Math.sin(i * 0.25) * 5 + Math.random() * 4

  return {
    date: dateString,
    timeliness: Math.max(60, Math.min(95, Math.round(baseTimeliness * 100) / 100)),
    validity: Math.max(70, Math.min(98, Math.round(baseValidity * 100) / 100)),
    uniqueness: Math.max(85, Math.min(98, Math.round(baseUniqueness * 100) / 100))
  }
})

// Data Issues Distribution
export const dataIssues = [
  {
    issue_type: "missing_data",
    count: 2340,
    severity: 'high' as const
  },
  {
    issue_type: "duplicates", 
    count: 890,
    severity: 'medium' as const
  },
  {
    issue_type: "format_errors",
    count: 1560,
    severity: 'high' as const
  },
  {
    issue_type: "outdated_records",
    count: 3200,
    severity: 'low' as const
  },
  {
    issue_type: "validation_failures",
    count: 670,
    severity: 'critical' as const
  }
]

// Data Quality Radar - 6 dimensions with targets
export const dataQualityRadar = [
  {
    dimension: "completeness",
    current_score: 87,
    target_score: 90,
    industry_avg: 82
  },
  {
    dimension: "accuracy", 
    current_score: 91,
    target_score: 88,
    industry_avg: 85
  },
  {
    dimension: "consistency",
    current_score: 84,
    target_score: 85,
    industry_avg: 78
  },
  {
    dimension: "timeliness",
    current_score: 79,
    target_score: 85,
    industry_avg: 76
  },
  {
    dimension: "validity",
    current_score: 89,
    target_score: 87,
    industry_avg: 81
  },
  {
    dimension: "uniqueness",
    current_score: 93,
    target_score: 90,
    industry_avg: 88
  }
]

// Overall Data Quality Score
export const overallScore = {
  score: 87,
  target: 85,
  label: "Calidad General"
}

// Revenue and Business Metrics (for context)
export const businessMetrics = {
  monthlyRevenue: 2890000, // CLP
  activeClients: 47,
  dataSourcesConnected: 6,
  recordsProcessed: 114990,
  qualityImprovementPercent: 12.8,
  alertsResolved: 89
}

// KPI Cards data
export const kpiCards = [
  {
    title: "Calidad Promedio",
    value: "87%",
    change: "+3.2%",
    trend: "up" as const,
    description: "vs mes anterior"
  },
  {
    title: "Fuentes Conectadas", 
    value: "6",
    change: "+1",
    trend: "up" as const,
    description: "nuevas este mes"
  },
  {
    title: "Registros Procesados",
    value: "115K",
    change: "+18%",
    trend: "up" as const,
    description: "últimos 30 días"
  },
  {
    title: "Alertas Críticas",
    value: "3",
    change: "-7",
    trend: "up" as const,
    description: "pendientes"
  },
  {
    title: "Tiempo Respuesta",
    value: "2.4min",
    change: "-15%", 
    trend: "up" as const,
    description: "promedio"
  },
  {
    title: "ROI Calidad",
    value: "+24%",
    change: "+8%",
    trend: "up" as const,
    description: "aumento eficiencia"
  }
]

// Client Success Stories (for landing page context)
export const clientSuccessStories = [
  {
    company: "TechnoCell SpA",
    industry: "Tecnología",
    improvement: 45,
    description: "Mejoró la calidad de datos de ventas en 45% en 3 meses"
  },
  {
    company: "Distribuidora Los Andes",
    industry: "Distribución", 
    improvement: 38,
    description: "Redujo errores de inventario en 38% automatizando validaciones"
  },
  {
    company: "Servicios Financieros Norte",
    industry: "Finanzas",
    improvement: 52,
    description: "Aumentó confiabilidad de reportes regulatorios en 52%"
  }
]
