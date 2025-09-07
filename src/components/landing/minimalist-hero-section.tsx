'use client';

import React from 'react';
import Link from 'next/link';
import { BarChart3, ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PymeTransformationMetrics } from './pyme-transformation-metrics';
import { BlurFade } from '@/components/magicui/blur-fade';
import { NumberTicker } from '@/components/magicui/number-ticker';

interface MinimalistHeroSectionProps {
  className?: string;
}

export function MinimalistHeroSection({ className }: MinimalistHeroSectionProps) {
  return (
    <section className={`min-h-screen py-20 px-4 sm:px-6 lg:px-8 ${className || ''}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header with Logo */}
        <header className="mb-16 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold" style={{ color: '#1F2937' }}>
                DataQuality BI
              </span>
              <span className="text-xs font-medium" style={{ color: '#374151' }}>
                BI para PYMEs
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">
                Iniciar Sesión
              </Link>
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all" asChild>
              <Link href="/auth/signup">
                Comenzar
              </Link>
            </Button>
          </div>
        </header>

        {/* Hero Content */}
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column - Content */}
          <div className="space-y-8">
            {/* Trust Badge */}
            <BlurFade delay={0.25} inView>
              <Badge variant="secondary" className="w-fit">
                Transformamos PYMEs con BI profesional
              </Badge>
            </BlurFade>

            {/* Main Title */}
            <BlurFade delay={0.25 * 2} inView>
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold leading-tight" style={{ color: '#1F2937' }}>
                  De Excel caótico
                  <br />
                  <span className="text-primary">
                    a dashboard profesional
                  </span>
                </h1>
              </div>
            </BlurFade>

            {/* Subtitle */}
            <BlurFade delay={0.25 * 3} inView>
              <p className="text-xl leading-relaxed max-w-xl" style={{ color: '#374151' }}>
                Transforma datos desordenados en insights profesionales que generan credibilidad empresarial.
              </p>
            </BlurFade>

            {/* Value Props */}
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center space-x-2 text-sm" style={{ color: '#374151' }}>
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>Setup en 5 minutos</span>
              </div>
              <div className="flex items-center space-x-2 text-sm" style={{ color: '#374151' }}>
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>Sin conocimiento técnico</span>
              </div>
              <div className="flex items-center space-x-2 text-sm" style={{ color: '#374151' }}>
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>Datos seguros</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-white"
                asChild
              >
                <Link href="/auth/signup">
                  Prueba gratuita 14 días
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              
              <Button 
                variant="outline" 
                size="lg"
                asChild
              >
                <Link href="/auth/signup">
                  <Play className="mr-2 h-4 w-4" />
                  Ver demo
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Column - Animated Metrics */}
          <BlurFade delay={0.25 * 4} inView>
            <div className="relative">
              <PymeTransformationMetrics />
            </div>
          </BlurFade>
        </div>
      </div>
    </section>
  );
}