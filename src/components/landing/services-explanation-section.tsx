'use client';

import React from 'react';
import { 
  Users, 
  BarChart3, 
  FileSpreadsheet,
  CheckCircle,
  ArrowRight,
  Shield,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { BlurFade } from '@/components/magicui/blur-fade';

interface ServicesExplanationSectionProps {
  className?: string;
}

const serviceOptions = [
  {
    type: 'Plan Gratis',
    title: 'Freemium',
    price: '$0/mes',
    description: 'Prueba la plataforma con 1 dashboard básico para conocer el potencial.',
    features: [
      '1 dashboard automático',
      'Conexión a Google Sheets',
      'Enlace compartible básico',
      'Actualizaciones diarias',
      'Soporte por email'
    ],
    highlight: false,
    icon: <Shield className="h-8 w-8 text-primary" />
  },
  {
    type: 'Plan Pro',
    title: 'Dashboard Ilimitado',
    price: '$20/mes',
    description: 'Dashboards ilimitados automáticos, perfectos para impresionar todos tus clientes.',
    features: [
      'Dashboards ilimitados',
      'Enlaces compartibles sin límite',
      'Branding personalizado',
      'Actualizaciones en tiempo real',
      'Métricas avanzadas',
      'Soporte prioritario'
    ],
    highlight: true,
    icon: <BarChart3 className="h-8 w-8 text-primary" />
  },
  {
    type: 'Plan Premium',
    title: 'Con Asesoría',
    price: '$99/mes',
    description: 'Todo lo anterior + asesoría para optimizar tus datos y dashboards.',
    features: [
      'Todo del Plan Pro incluido',
      'Asesoría mensual 1-on-1',
      'Setup personalizado de datos',
      'Optimización de métricas',
      'Consultoría estratégica',
      'Soporte 24/7 prioritario'
    ],
    highlight: false,
    icon: <Users className="h-8 w-8 text-primary" />
  }
];

const valueProps = [
  {
    title: 'Dashboards automáticos',
    description: 'Se generan solos conectando tus Google Sheets, sin configuración manual',
    icon: <Zap className="h-6 w-6 text-primary" />
  },
  {
    title: 'Enlaces compartibles',
    description: 'Crea links públicos para mostrar métricas a clientes e impresionar',
    icon: <FileSpreadsheet className="h-6 w-6 text-primary" />
  },
  {
    title: 'SaaS mensual accesible',
    description: 'Sin inversión inicial alta, pago mensual que se adapta a tu PYME',
    icon: <Shield className="h-6 w-6 text-primary" />
  }
];

export function ServicesExplanationSection({ className }: ServicesExplanationSectionProps) {
  return (
    <section className={`py-24 px-4 sm:px-6 lg:px-8 ${className || ''}`} style={{ backgroundColor: '#F9F8F5' }}>
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <BlurFade delay={0.25} inView>
            <Badge variant="secondary" className="mb-6">
              Cómo funciona nuestro servicio
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-6" style={{ color: '#1F2937' }}>
              Dashboards que impresionan clientes
            </h2>
            <p className="text-xl max-w-3xl mx-auto" style={{ color: '#374151' }}>
              Modelo freemium accesible: empieza gratis, escala con $20/mes para dashboards ilimitados, o agrega asesoría por $99/mes.
            </p>
          </BlurFade>
        </div>

        {/* Value Propositions */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {valueProps.map((prop, index) => (
            <BlurFade key={index} delay={0.25 * (index + 2)} inView>
              <div className="text-center p-6 rounded-xl" style={{ backgroundColor: '#FFFFFF' }}>
                <div className="mb-4 flex justify-center">
                  {prop.icon}
                </div>
                <h3 className="font-semibold mb-2" style={{ color: '#1F2937' }}>
                  {prop.title}
                </h3>
                <p className="text-sm" style={{ color: '#374151' }}>
                  {prop.description}
                </p>
              </div>
            </BlurFade>
          ))}
        </div>

        {/* Service Options */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {serviceOptions.map((service, index) => (
            <BlurFade key={index} delay={0.25 * (index + 5)} inView>
              <Card className={`relative ${service.highlight ? 'border-primary shadow-lg scale-105' : 'border-slate-200 dark:border-slate-800'}`}>
                {service.highlight && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-white">
                      Más Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3 mb-2">
                    {service.icon}
                    <div>
                      <div className="text-sm" style={{ color: '#374151' }}>
                        {service.type}
                      </div>
                      <CardTitle className="text-xl" style={{ color: '#1F2937' }}>{service.title}</CardTitle>
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-primary mb-2">
                    {service.price}
                  </div>
                  <CardDescription style={{ color: '#374151' }}>
                    {service.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {service.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    className={`w-full ${service.highlight ? 'bg-primary hover:bg-primary/90 text-white' : 'variant-outline'}`}
                    asChild
                  >
                    <Link href="/auth/signup">
                      Solicitar {service.title}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </BlurFade>
          ))}
        </div>

        {/* Process Explanation */}
        <BlurFade delay={0.25 * 7} inView>
          <div className="rounded-2xl p-8" style={{ backgroundColor: '#FFFFFF' }}>
            <h3 className="text-2xl font-bold mb-6 text-center" style={{ color: '#1F2937' }}>
              ¿Cómo funcionan los dashboards compartibles?
            </h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">1</span>
                </div>
                <h4 className="font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Conecta tus datos
                </h4>
                <p className="text-sm" style={{ color: '#374151' }}>
                  Vincula Google Sheets y nuestro sistema genera dashboards automáticamente
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">2</span>
                </div>
                <h4 className="font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Dashboard automático
                </h4>
                <p className="text-sm" style={{ color: '#374151' }}>
                  Se crean visualizaciones profesionales con tu branding, sin programación
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold">3</span>
                </div>
                <h4 className="font-semibold mb-2" style={{ color: '#1F2937' }}>
                  Comparte con clientes
                </h4>
                <p className="text-sm" style={{ color: '#374151' }}>
                  Genera links públicos para mostrar métricas y resultados a tus clientes
                </p>
              </div>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}