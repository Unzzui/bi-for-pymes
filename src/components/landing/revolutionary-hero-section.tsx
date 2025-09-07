'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BarChart3, 
  ArrowRight, 
  Star, 
  Play, 
  TrendingUp, 
  Shield, 
  Zap,
  Database,
  LineChart,
  PieChart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text';
import { TypingAnimation } from '@/components/magicui/typing-animation';
import { Safari } from '@/components/magicui/safari';
import { BorderBeam } from '@/components/magicui/border-beam';

interface RevolutionaryHeroSectionProps {
  className?: string;
}

export function RevolutionaryHeroSection({ className }: RevolutionaryHeroSectionProps) {
  const [particleColor, setParticleColor] = useState('#0EA5E9');
  const [currentDataExample, setCurrentDataExample] = useState(0);
  
  const dataExamples = [
    {
      title: "Excel Caótico",
      data: {
        "nombre_cliente": "Juan Perez",
        "fecha_venta": "2024/01/15",
        "producto": "Laptop HP",
        "precio": "1500000",
        "vendedor": "Maria",
        "region": "Santiago"
      },
      type: "chaos"
    },
    {
      title: "Dashboard Profesional",
      data: {
        "customer": {
          "id": "C001",
          "name": "Juan Pérez",
          "segment": "Enterprise"
        },
        "sale": {
          "date": "2024-01-15T10:30:00Z",
          "product": "Laptop HP ProBook 450",
          "amount": 1500000,
          "currency": "CLP"
        },
        "metrics": {
          "data_quality_score": 98.5,
          "completeness": 100,
          "accuracy": 97
        }
      },
      type: "professional"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDataExample(prev => (prev + 1) % dataExamples.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className={`min-h-screen py-20 px-4 sm:px-6 lg:px-8 ${className || ''}`}>
      <div className="max-w-4xl mx-auto">
        {/* Header with Logo */}
        <header className="mb-16 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="h-12 w-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <BarChart3 className="h-7 w-7 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                DataQuality BI
              </span>
              <span className="text-xs text-muted-foreground font-medium">
                BI para PYMEs
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              className="border-2 border-slate-300 hover:border-slate-600 hover:bg-slate-50"
              asChild>
              <Link href="/auth/login">
                Iniciar Sesión
              </Link>
            </Button>
            <Button 
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl transition-all"
              asChild
            >
              <Link href="/auth/signup">
                Comenzar Ahora
              </Link>
            </Button>
          </div>
        </header>

        {/* Hero Content */}
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column - Content */}
          <div className="space-y-8">
            {/* Trust Badge */}
            <div className="flex">
              <Badge 
                variant="secondary" 
                className="text-sm px-6 py-3 shadow-md bg-gradient-to-r from-emerald-50 to-blue-50 border-emerald-200"
              >
                <Star className="h-4 w-4 mr-2 fill-yellow-400 text-yellow-400" />
                Democratizamos la BI para PYMEs
              </Badge>
            </div>

            {/* Main Title */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                <span className="text-slate-900 dark:text-slate-100">De</span>
                <br />
                <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                  Excel Vergonzoso
                </span>
                <br />
                <span className="text-slate-900 dark:text-slate-100">a</span>
                <br />
                <AnimatedGradientText
                  speed={3}
                  colorFrom="#0EA5E9"
                  colorTo="#8B5CF6"
                  className="text-5xl md:text-6xl lg:text-7xl font-bold"
                >
                  Dashboard Profesional
                </AnimatedGradientText>
              </h1>
            </div>

            {/* Subtitle */}
            <div className="max-w-2xl">
              <TypingAnimation 
                startOnView={true}
                className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 leading-relaxed"
              >
                Transforma datos caóticos en insights profesionales que generan credibilidad empresarial. La BI ya no es solo para grandes corporaciones.
              </TypingAnimation>
            </div>

            {/* Value Props */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
                <Zap className="h-6 w-6 text-blue-600" />
                <span className="text-sm font-medium">Setup en Minutos</span>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-lg bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950 dark:to-green-950">
                <Shield className="h-6 w-6 text-emerald-600" />
                <span className="text-sm font-medium">Datos Seguros</span>
              </div>
              <div className="flex items-center space-x-3 p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
                <TrendingUp className="h-6 w-6 text-purple-600" />
                <span className="text-sm font-medium">ROI Inmediato</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                size="lg" 
                className="text-lg px-8 py-6 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
                asChild
              >
                <Link href="/auth/signup">
                  Prueba Gratuita 14 Días
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 text-lg px-8 py-6 border-slate-300 hover:border-slate-600 hover:bg-slate-50"
                asChild
              >
                <Link href="/auth/signup">
                  <Play className="mr-2 h-5 w-5" />
                  Ver Demo Interactiva
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Column - Mac Browser Windows */}
          <div className="relative">
            {/* Main Safari Window */}
            <div className="relative">
              <Safari
                className="w-full max-w-2xl mx-auto"
                url={dataExamples[currentDataExample].type === 'chaos' ? 
                  "excel-caotico.xlsx" : 
                  "dashboard.dataqualitybi.com"
                }
              >
                <div className="p-6 min-h-[400px]">
                  {dataExamples[currentDataExample].type === 'chaos' ? (
                    // Chaotic Excel View
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-red-600">
                          📊 {dataExamples[currentDataExample].title}
                        </h3>
                        <Badge variant="destructive">Datos Desordenados</Badge>
                      </div>
                      <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                        <pre className="text-sm text-red-800 whitespace-pre-wrap font-mono">
                          {JSON.stringify(dataExamples[currentDataExample].data, null, 2)}
                        </pre>
                      </div>
                      <div className="flex space-x-2">
                        <Badge variant="destructive" className="text-xs">Sin Validación</Badge>
                        <Badge variant="destructive" className="text-xs">Formato Inconsistente</Badge>
                        <Badge variant="destructive" className="text-xs">Errores Manuales</Badge>
                      </div>
                    </div>
                  ) : (
                    // Professional Dashboard View
                    <div className="space-y-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-emerald-600">
                          ✨ {dataExamples[currentDataExample].title}
                        </h3>
                        <Badge className="bg-emerald-100 text-emerald-800">Calidad: 98.5%</Badge>
                      </div>
                      <div className="bg-gradient-to-br from-emerald-50 to-blue-50 p-4 rounded-lg border border-emerald-200">
                        <pre className="text-sm text-slate-700 whitespace-pre-wrap font-mono">
                          {JSON.stringify(dataExamples[currentDataExample].data, null, 2)}
                        </pre>
                      </div>
                      <div className="flex space-x-2">
                        <Badge className="bg-emerald-100 text-emerald-800 text-xs">Validado</Badge>
                        <Badge className="bg-blue-100 text-blue-800 text-xs">Estructura Estándar</Badge>
                        <Badge className="bg-purple-100 text-purple-800 text-xs">Auto-Procesado</Badge>
                      </div>
                    </div>
                  )}
                </div>
              </Safari>
              
              {/* Border Beam Effect */}
              <BorderBeam size={250} duration={12} delay={9} />
            </div>

            {/* Quality Indicator */}
            <div className="absolute -top-2 -right-2 opacity-90">
              <div className="flex items-center space-x-1 bg-emerald-100 px-2 py-1 rounded-full text-xs font-semibold text-emerald-700">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                <span>98.5%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">10,000+</div>
            <div className="text-sm text-muted-foreground">PYMEs Transformadas</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-emerald-600">98.5%</div>
            <div className="text-sm text-muted-foreground">Calidad de Datos</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">5 Min</div>
            <div className="text-sm text-muted-foreground">Setup Promedio</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">300%</div>
            <div className="text-sm text-muted-foreground">ROI Típico</div>
          </div>
        </div>
      </div>
    </section>
  );
}