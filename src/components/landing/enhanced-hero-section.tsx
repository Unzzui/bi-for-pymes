'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BarChart3, ArrowRight, Star, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text';
import { TypingAnimation } from '@/components/magicui/typing-animation';
import { Particles } from '@/components/magicui/particles';

interface EnhancedHeroSectionProps {
  className?: string;
}

export function EnhancedHeroSection({ className }: EnhancedHeroSectionProps) {
  const [particleColor, setParticleColor] = useState('#c1121f');
  
  useEffect(() => {
    // Dynamic particle color based on theme or other conditions
    setParticleColor('#c1121f'); // fire-brick color
  }, []);

  return (
    <section className={`relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden ${className || ''}`}>
      {/* Particles Background */}
      <Particles
        className="absolute inset-0 z-0"
        quantity={80}
        ease={70}
        color={particleColor}
        refresh
      />
      
      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header with Logo */}
        <header className="mb-16 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center shadow-lg">
              <BarChart3 className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">
              DataQuality BI
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              style={{ backgroundColor: 'transparent', color: '#003049', border: '1px solid #003049' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#003049'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#003049'; }}
              asChild>
              <Link href="/auth/login">
                Iniciar Sesión
              </Link>
            </Button>
            <Button 
              className="shadow-lg hover:shadow-xl transition-shadow"
              style={{ backgroundColor: '#FF520A', color: 'white' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e6470a'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FF520A'; }}
              asChild
            >
              <Link href="/auth/signup">
                Comenzar
              </Link>
            </Button>
          </div>
        </header>

        {/* Hero Content */}
        <div className="text-center">
          {/* Trust Badge */}
          <div className="flex justify-center mb-8">
            <Badge 
              variant="secondary" 
              className="text-sm px-6 py-3 shadow-md hover:shadow-lg transition-shadow"
            >
              <Star className="h-4 w-4 mr-2 fill-current" />
              Más de 10,000 organizaciones confían en nosotros
            </Badge>
          </div>

          {/* Main Title with Gradient Animation */}
          <div className="mb-8">
            <h1 className="text-hero-title text-5xl md:text-6xl lg:text-7xl mb-4 leading-tight">
              Transforma la Calidad de tus Datos
            </h1>
            <div className="flex justify-center">
              <AnimatedGradientText
                speed={2}
                colorFrom="#c1121f"
                colorTo="#003049"
                className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-tight"
              >
                en Inteligencia de Negocio
              </AnimatedGradientText>
            </div>
          </div>

          {/* Typing Animation Subtitle */}
          <div className="mb-12 max-w-4xl mx-auto">
            <TypingAnimation 
              startOnView={true}
              className="text-hero-subtitle text-xl md:text-2xl leading-relaxed"
            >
              Monitorea, analiza y mejora la calidad de datos en tu organización con dashboards profesionales, reportes automatizados y analíticas en tiempo real que generan confianza.
            </TypingAnimation>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            <Button 
              size="lg" 
              className="text-lg px-10 py-6 text-white font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 hover:scale-105"
              style={{ backgroundColor: '#FF520A', color: 'white' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e6470a'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#FF520A'; }}
              asChild
            >
              <Link href="/auth/signup">
                Prueba Gratuita
                <ArrowRight className="ml-2 h-5 w-5 icon-bounce" />
              </Link>
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="border-2 text-lg px-10 py-6 font-semibold transition-all duration-300"
              style={{ borderColor: '#003049', color: '#003049', backgroundColor: 'transparent' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#003049'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#003049'; }}
              asChild
            >
              <Link href="/auth/signup">
                <Play className="mr-2 h-5 w-5 icon-bounce" />
                Ver Demo
              </Link>
            </Button>
          </div>

          {/* Interactive Demo Preview */}
          <div className="relative max-w-5xl mx-auto">
            <div className="rounded-2xl border-2 border-border bg-background p-4 shadow-2xl hover:shadow-3xl transition-shadow duration-300">
              <div className="aspect-video bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-lg flex items-center justify-center relative overflow-hidden group cursor-pointer"
                   onClick={() => window.location.href = '/auth/signup'}>
                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-black/30 group-hover:bg-black/40 transition-colors">
                  <button 
                    className="w-20 h-20 rounded-full flex items-center justify-center transition-all transform group-hover:scale-110"
                    style={{ backgroundColor: '#FF520A' }}
                  >
                    <Play className="h-8 w-8 text-white ml-1" fill="white" />
                  </button>
                </div>
                {/* Dashboard Preview Content */}
                <div className="absolute inset-0 p-8 opacity-70">
                  <div className="grid grid-cols-3 gap-4 h-full">
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4"></div>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4"></div>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4"></div>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4 col-span-2"></div>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4"></div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating Elements for Visual Interest */}
            <div className="absolute -top-4 -left-4 w-8 h-8 bg-primary/20 rounded-full animate-pulse"></div>
            <div className="absolute -top-2 -right-8 w-6 h-6 bg-secondary/20 rounded-full animate-ping"></div>
            <div className="absolute -bottom-4 -right-4 w-10 h-10 bg-accent/20 rounded-full animate-bounce"></div>
          </div>
        </div>
      </div>
    </section>
  );
}