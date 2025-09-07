'use client';

import React from 'react';
import { 
  Shield, 
  Zap, 
  BarChart3,
  Users,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { BlurFade } from '@/components/magicui/blur-fade';
import { NumberTicker } from '@/components/magicui/number-ticker';

interface MinimalistFeaturesSectionProps {
  className?: string;
}

const features = [
  {
    icon: <Zap className="h-8 w-8 text-primary" />,
    title: "Transformación Automática",
    description: "Sube tu Excel y obtén un dashboard profesional en minutos, sin programación."
  },
  {
    icon: <Shield className="h-8 w-8 text-primary" />,
    title: "Calidad de Datos",
    description: "Validación automática y métricas de confiabilidad para datos precisos."
  },
  {
    icon: <BarChart3 className="h-8 w-8 text-primary" />,
    title: "Dashboards Profesionales",
    description: "Visualizaciones elegantes que generan credibilidad empresarial."
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: "Para Todas las PYMEs",
    description: "Desde retail hasta manufactura, transformamos cualquier industria."
  }
];

const stats = [
  { value: "10,000+", label: "PYMEs transformadas" },
  { value: "98.3%", label: "Calidad de datos" },
  { value: "5min", label: "Setup promedio" },
  { value: "$45K", label: "Ahorro promedio/año" }
];

export function MinimalistFeaturesSection({ className }: MinimalistFeaturesSectionProps) {
  return (
    <section className={`py-24 px-4 sm:px-6 lg:px-8 ${className || ''}`} style={{ backgroundColor: '#FFFFFF' }}>
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6" style={{ color: '#1F2937' }}>
            BI profesional sin complejidad
          </h2>
          <p className="text-xl max-w-3xl mx-auto" style={{ color: '#374151' }}>
            Todo lo que necesitas para transformar datos caóticos en insights que generan confianza.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {features.map((feature, index) => (
            <BlurFade key={index} delay={0.25 + index * 0.1} inView>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-4">
                  <div className="mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg" style={{ color: '#1F2937' }}>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription style={{ color: '#374151' }}>
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </BlurFade>
          ))}
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <BlurFade key={index} delay={0.25 + index * 0.1} inView>
              <div className="text-center">
                <div className="text-3xl font-bold mb-2" style={{ color: '#1F2937' }}>
                  {stat.value}
                </div>
                <div className="text-sm" style={{ color: '#374151' }}>{stat.label}</div>
              </div>
            </BlurFade>
          ))}
        </div>

        {/* Professional CTA Section */}
        <BlurFade delay={0.25} inView>
          <div className="relative overflow-hidden rounded-3xl border" style={{ backgroundImage: 'linear-gradient(to bottom right, #F9F8F5, #FFFFFF)', borderColor: '#E5E7EB' }}>
            <div className="relative py-16 px-8 text-center">
              {/* Impact headline */}
              <div className="mb-12">
                <h3 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                  <span className="block" style={{ color: '#1F2937' }}>Es momento de </span>
                  <span className="block text-primary">profesionalizar tu PYME</span>
                </h3>
                <p className="text-xl max-w-3xl mx-auto leading-relaxed" style={{ color: '#374151' }}>
                  Transforma tus datos desordenados en dashboards que generen confianza y credibilidad empresarial.
                </p>
              </div>
              
              {/* Elegant stats */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-8 mb-12">
                <div className="text-center backdrop-blur-sm rounded-xl p-6 border" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderColor: 'rgba(229, 231, 235, 0.5)' }}>
                  <div className="text-3xl font-bold text-primary mb-2">
                    247
                  </div>
                  <div className="text-sm font-medium" style={{ color: '#374151' }}>PYMEs esta semana</div>
                </div>
                
                <div className="text-center backdrop-blur-sm rounded-xl p-6 border" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderColor: 'rgba(229, 231, 235, 0.5)' }}>
                  <div className="text-3xl font-bold text-primary mb-2">
                    14 días
                  </div>
                  <div className="text-sm font-medium" style={{ color: '#374151' }}>prueba gratuita</div>
                </div>
                
                <div className="text-center backdrop-blur-sm rounded-xl p-6 border" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', borderColor: 'rgba(229, 231, 235, 0.5)' }}>
                  <div className="text-3xl font-bold text-primary mb-2">$0</div>
                  <div className="text-sm font-medium" style={{ color: '#374151' }}>para empezar</div>
                </div>
              </div>
              
              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Button 
                  size="lg" 
                  className="bg-primary hover:bg-primary/90 text-white text-lg px-12 py-6 font-semibold shadow-lg hover:shadow-xl transition-all"
                  asChild
                >
                  <Link href="/auth/signup">
                    Transformar mi PYME
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-2 text-lg px-8 py-6 transition-all" style={{ borderColor: '#D1D5DB', color: '#374151' }}
                  asChild
                >
                  <Link href="/auth/signup">
                    Ver demo
                  </Link>
                </Button>
              </div>
              
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}