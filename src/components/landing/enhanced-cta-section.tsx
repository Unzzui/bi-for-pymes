'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Play, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text';
import { Particles } from '@/components/magicui/particles';

interface EnhancedCTASectionProps {
  className?: string;
}

const benefits = [
  'Setup en menos de 5 minutos',
  'Soporte 24/7 incluido',
  'Garantía de satisfacción',
  'Integración sin interrupciones'
];

export function EnhancedCTASection({ className }: EnhancedCTASectionProps) {
  return (
    <section className={`relative py-24 bg-gradient-to-br from-primary via-primary/90 to-secondary overflow-hidden ${className || ''}`}>
      {/* Background Particles */}
      <Particles
        className="absolute inset-0 z-0"
        quantity={60}
        ease={90}
        color="#ffffff"
        refresh
      />
      
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Main Headline */}
        <div className="mb-8">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">
            ¿Listo para mejorar la calidad
          </h2>
          <AnimatedGradientText
            speed={1.5}
            colorFrom="#FF520A"
            colorTo="#ffffff"
            className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight"
          >
            de tus datos?
          </AnimatedGradientText>
        </div>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-primary-foreground/90 mb-12 max-w-4xl mx-auto leading-relaxed">
          Únete a <strong>más de 10,000 organizaciones</strong> que confían en DataQuality BI para 
          monitorear y mejorar sus datos con confianza.
        </p>

        {/* Benefits Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12 max-w-4xl mx-auto">
          {benefits.map((benefit, index) => (
            <div 
              key={index}
              className="flex items-center justify-center sm:justify-start text-primary-foreground/80 bg-white/10 backdrop-blur-sm rounded-lg p-4 hover:bg-white/20 transition-colors"
            >
              <CheckCircle className="h-5 w-5 mr-3 text-green-400 flex-shrink-0" />
              <span className="text-sm font-medium">{benefit}</span>
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
          <Button 
            size="lg" 
            className="text-lg px-12 py-6 shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105"
            style={{ backgroundColor: '#FF520A', color: 'white' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e6470a'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FF520A'; }}
            asChild
          >
            <Link href="/auth/signup">
              Comenzar Prueba Gratuita
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>

          <Button 
            size="lg" 
            className="text-lg px-12 py-6 border-2 transition-all duration-300 backdrop-blur-sm"
            style={{ borderColor: 'white', color: 'white', backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.color = '#FF520A'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'; e.currentTarget.style.color = 'white'; }}
            asChild
          >
            <Link href="/auth/signup">
              <Play className="mr-2 h-5 w-5" />
              Ver Demo Completo
            </Link>
          </Button>
        </div>

        {/* Trust Indicators */}
        <div className="border-t border-primary-foreground/20 pt-12">
          <p className="text-primary-foreground/60 text-sm mb-6">
            Usado por equipos en empresas de todos los tamaños
          </p>
          
          {/* Mock Company Logos */}
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            {[1, 2, 3, 4, 5].map((i) => (
              <div 
                key={i}
                className="w-24 h-12 bg-primary-foreground/20 rounded-lg flex items-center justify-center"
              >
                <div className="w-16 h-6 bg-primary-foreground/40 rounded"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Note */}
        <div className="mt-12 text-center">
          <p className="text-primary-foreground/70 text-sm">
            Sin tarjeta de crédito requerida • Setup instantáneo • Soporte 24/7
          </p>
        </div>
      </div>
    </section>
  );
}