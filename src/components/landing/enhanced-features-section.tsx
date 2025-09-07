'use client';

import React from 'react';
import { Shield, BarChart3, Eye, Zap, Users, CheckCircle, LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { NeonGradientCard } from '@/components/magicui/neon-gradient-card';

interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
  badge: string;
  badgeVariant: 'default' | 'secondary' | 'outline';
  gradient: string;
}

interface EnhancedFeaturesSectionProps {
  className?: string;
}

const features: FeatureItem[] = [
  {
    icon: Shield,
    title: 'Monitoreo de Calidad de Datos',
    description: 'Monitoreo en tiempo real de métricas de calidad de datos con alertas automáticas y notificaciones inteligentes.',
    badge: 'Tiempo Real',
    badgeVariant: 'default',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: BarChart3,
    title: 'Analíticas Avanzadas',
    description: 'Insights profundos sobre tendencias de datos, patrones y mejoras de calidad a lo largo del tiempo con IA integrada.',
    badge: 'IA Integrada',
    badgeVariant: 'secondary',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    icon: Eye,
    title: 'Dashboards Visuales',
    description: 'Dashboards interactivos con vistas personalizables para diferentes stakeholders y roles de negocio.',
    badge: 'Personalizable',
    badgeVariant: 'outline',
    gradient: 'from-green-500 to-emerald-500',
  },
  {
    icon: Zap,
    title: 'Reportes Automatizados',
    description: 'Programa y automatiza reportes de calidad de datos para actualizaciones regulares a interesados clave.',
    badge: 'Automático',
    badgeVariant: 'default',
    gradient: 'from-yellow-500 to-orange-500',
  },
  {
    icon: Users,
    title: 'Colaboración en Equipo',
    description: 'Acceso multiusuario con permisos basados en roles, gestión de equipos y workflows colaborativos.',
    badge: 'Multi-usuario',
    badgeVariant: 'secondary',
    gradient: 'from-indigo-500 to-purple-500',
  },
  {
    icon: CheckCircle,
    title: 'Validación de Datos',
    description: 'Reglas integrales de validación de datos y verificaciones de calidad automatizadas entre múltiples fuentes.',
    badge: 'Validado',
    badgeVariant: 'outline',
    gradient: 'from-teal-500 to-blue-500',
  },
];

export function EnhancedFeaturesSection({ className }: EnhancedFeaturesSectionProps) {
  return (
    <section className={`py-20 bg-muted/30 ${className || ''}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-20">
          <div className="flex justify-center mb-6">
            <Badge variant="outline" className="text-sm px-4 py-2">
              Funcionalidades Premium
            </Badge>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Todo lo que necesitas para
            <span className="block bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              calidad de datos profesional
            </span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Herramientas empresariales para monitorear, analizar y mejorar la calidad de tus datos
            con la confianza de miles de organizaciones
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <NeonGradientCard 
              key={index}
              className="group relative overflow-hidden transition-all duration-500 hover:scale-105"
            >
              <div className="relative z-10 p-8">
                {/* Header with Icon and Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className={`p-3 rounded-lg bg-gradient-to-r ${feature.gradient} shadow-lg`}>
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <Badge 
                    variant={feature.badgeVariant} 
                    className="text-xs shadow-sm"
                  >
                    {feature.badge}
                  </Badge>
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover Effect Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              </div>
            </NeonGradientCard>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <p className="text-lg text-muted-foreground mb-6">
            ¿Listo para transformar tu gestión de datos?
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              className="px-8 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 duration-300"
              style={{ backgroundColor: '#FF520A', color: 'white' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e6470a'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FF520A'; }}
            >
              Comenzar Prueba Gratuita
            </button>
            <button 
              className="border-2 px-8 py-3 rounded-lg font-semibold transition-all"
              style={{ borderColor: '#003049', color: '#003049', backgroundColor: 'transparent' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#003049'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#003049'; }}
            >
              Ver Más Funciones
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}