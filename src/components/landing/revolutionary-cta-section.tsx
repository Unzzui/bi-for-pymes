'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  Shield, 
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface RevolutionaryCTASectionProps {
  className?: string;
}

const testimonials = [
  {
    name: "María González",
    role: "CEO, TechnoVentas",
    content: "Pasé de enviar Excel por WhatsApp a presentar dashboards profesionales. Mis clientes ahora confían más en nuestros reportes.",
    rating: 5,
    company: "Retail",
    improvement: "+250% credibilidad"
  },
  {
    name: "Carlos Mendoza",
    role: "Director, ManufacturaPlus",
    content: "En 3 días teníamos BI profesional. Lo que antes nos tomaba semanas, ahora es automático y se ve increíble.",
    rating: 5,
    company: "Manufactura", 
    improvement: "+300% eficiencia"
  },
  {
    name: "Ana Torres",
    role: "Gerente, ServiExpress",
    content: "Nuestros inversionistas quedaron impresionados. DataQuality BI nos ayudó a cerrar la ronda de financiamiento.",
    rating: 5,
    company: "Servicios",
    improvement: "Financiamiento cerrado"
  },
  {
    name: "Roberto Silva",
    role: "Fundador, MedTech Solutions",
    content: "Ya no me da vergüenza mostrar nuestros datos. Los reportes automáticos nos dan una imagen súper profesional.",
    rating: 5,
    company: "Salud",
    improvement: "+180% confianza"
  }
];

const features = [
  { text: "Setup en menos de 5 minutos", icon: <Clock className="h-4 w-4" /> },
  { text: "Sin conocimiento técnico requerido", icon: <Users className="h-4 w-4" /> },
  { text: "Datos seguros y encriptados", icon: <Shield className="h-4 w-4" /> },
  { text: "Soporte 24/7 en español", icon: <Sparkles className="h-4 w-4" /> },
  { text: "Garantía de satisfacción 100%", icon: <CheckCircle className="h-4 w-4" /> },
  { text: "Cancela cuando quieras", icon: <TrendingUp className="h-4 w-4" /> },
];

const pricingFeatures = [
  "✅ Dashboards ilimitados",
  "✅ Conectores a Excel/Google Sheets", 
  "✅ Reportes automáticos",
  "✅ Métricas de calidad de datos",
  "✅ Exportación PDF/Excel",
  "✅ Colaboración en equipo",
  "✅ Alertas inteligentes",
  "✅ Soporte prioritario"
];

export function RevolutionaryCTASection({ className }: RevolutionaryCTASectionProps) {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className={`relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden ${className || ''}`}>
      {/* Professional Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900">
        {/* Minimal Background Elements */}
        <div className="absolute top-20 left-20 w-24 h-24 border border-blue-400/10 rounded-2xl" />
        <div className="absolute bottom-20 right-20 w-32 h-32 border border-purple-400/10 rounded-full" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(to right, white 1px, transparent 1px),
              linear-gradient(to bottom, white 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} />
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Main CTA Content */}
        <div className="text-center mb-16">
          <Badge className="mb-6 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white border-none">
            <Sparkles className="h-4 w-4 mr-2" />
            Oferta de Lanzamiento - 50% OFF
          </Badge>
          
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white leading-tight">
            Transforma tu PYME
            <br />
            <span className="bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
              en los Próximos 5 Minutos
            </span>
          </h2>
          
          <p className="text-xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            No más archivos Excel desordenados por WhatsApp. No más vergüenza al mostrar reportes. 
            Es hora de que tu PYME tenga la presencia profesional que merece.
          </p>
        </div>

        {/* Pricing Card */}
        <Card className="max-w-4xl mx-auto mb-16 bg-white/10 backdrop-blur-sm border-white/20">
          <CardContent className="p-8 md:p-12">
            
            <div className="relative z-10">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                {/* Left Column - Pricing */}
                <div className="text-center md:text-left">
                  <div className="mb-6">
                    <div className="text-sm text-slate-400 mb-2">Precio Normal: $199/mes</div>
                    <div className="text-6xl font-bold text-white mb-2">
                      $99<span className="text-2xl text-slate-400">/mes</span>
                    </div>
                    <div className="text-orange-400 font-semibold">
                      50% OFF - Solo este mes
                    </div>
                  </div>
                  
                  <div className="space-y-4 mb-8">
                    {features.map((feature, index) => (
                      <div 
                        key={index}
                        className="flex items-center space-x-3 text-slate-300"
                      >
                        <div className="text-emerald-400">
                          {feature.icon}
                        </div>
                        <span>{feature.text}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col space-y-4">
                    <Button 
                      size="lg"
                      className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-lg px-8 py-6 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300"
                      asChild
                    >
                      <Link href="/auth/signup">
                        Comenzar Prueba Gratuita 14 Días
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Link>
                    </Button>
                    
                    <Button 
                      size="lg"
                      variant="ghost"
                      className="text-white border-2 border-white/30 hover:bg-white/10 text-lg px-8 py-6"
                      asChild
                    >
                      <Link href="/auth/signup">
                        Ver Demo Interactiva
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Right Column - Features List */}
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-white mb-6">
                    Todo Incluido Sin Límites:
                  </h3>
                  {pricingFeatures.map((feature, index) => (
                    <div 
                      key={index}
                      className={`flex items-center space-x-3 text-slate-200 transition-all duration-500 ${
                        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
                      }`}
                      style={{ transitionDelay: `${index * 100}ms` }}
                    >
                      <span>{feature}</span>
                    </div>
                  ))}
                  
                  <div className="mt-8 p-6 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-2xl border border-emerald-400/30">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-emerald-400 mb-2">
                        Garantía Total
                      </div>
                      <div className="text-slate-300">
                        Si no mejoras la credibilidad de tu empresa en 30 días, 
                        te devolvemos el 100% de tu dinero.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Testimonials Grid */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-center text-white mb-8">
            PYMEs que ya Transformaron su Credibilidad
          </h3>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center mb-2">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-400/30 w-fit">
                    {testimonial.improvement}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-200 mb-4 leading-relaxed text-sm">
                    "{testimonial.content}"
                  </p>
                  <div>
                    <div className="text-white font-semibold text-sm">{testimonial.name}</div>
                    <div className="text-slate-400 text-xs">{testimonial.role}</div>
                    <div className="text-blue-400 text-xs">{testimonial.company}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center">
          <div className="text-lg text-slate-300 mb-4">
            ¿Qué estás esperando? Tu competencia no va a esperar.
          </div>
          <Button 
            size="lg"
            className="bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white text-xl px-12 py-8 shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300"
            asChild
          >
            <Link href="/auth/signup">
              <Zap className="mr-3 h-6 w-6" />
              Transformar Mi PYME Ahora
            </Link>
          </Button>
          
          <div className="mt-6 text-sm text-slate-400">
            Sin compromisos • Cancela cuando quieras • Soporte en español 24/7
          </div>
        </div>
      </div>
    </section>
  );
}