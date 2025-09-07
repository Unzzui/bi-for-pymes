'use client';

import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Shield, 
  Zap, 
  Target,
  Users,
  Clock,
  BarChart3,
  PieChart,
  LineChart,
  Database,
  CheckCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface RevolutionaryFeaturesSectionProps {
  className?: string;
}

// Mock Data for Real-time Updates
const mockNotifications = [
  {
    id: 1,
    name: "Reporte Ventas Q4",
    description: "Datos procesados automáticamente",
    time: "2m",
    icon: <BarChart3 className="h-4 w-4" />,
    color: "#00C9A7",
  },
  {
    id: 2,
    name: "Alerta Calidad",
    description: "98.5% completitud alcanzada",
    time: "5m",
    icon: <CheckCircle className="h-4 w-4" />,
    color: "#FFB800",
  },
  {
    id: 3,
    name: "Dashboard Actualizado",
    description: "Métricas en tiempo real",
    time: "8m",
    icon: <Clock className="h-4 w-4" />,
    color: "#FF3D71",
  },
];

const industries = [
  { name: "Retail", growth: "+45%", icon: <Users className="h-4 w-4" />, color: "#FF6B6B" },
  { name: "Manufactura", growth: "+38%", icon: <BarChart3 className="h-4 w-4" />, color: "#4ECDC4" },
  { name: "Servicios", growth: "+52%", icon: <Target className="h-4 w-4" />, color: "#45B7D1" },
  { name: "Salud", growth: "+41%", icon: <Shield className="h-4 w-4" />, color: "#96CEB4" },
];

// Simple Chart Component
const SimpleChart = ({ type }: { type: 'line' | 'bar' | 'pie' }) => {
  if (type === 'pie') {
    return (
      <div className="w-24 h-24 mx-auto relative">
        <svg className="w-full h-full">
          <circle cx="48" cy="48" r="40" fill="none" stroke="#E5E7EB" strokeWidth="6" />
          <circle 
            cx="48" 
            cy="48" 
            r="40" 
            fill="none" 
            stroke="url(#gradient)" 
            strokeWidth="6"
            strokeDasharray="200 314"
            strokeLinecap="round"
            transform="rotate(-90 48 48)"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold text-slate-700">98.5%</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-24 flex items-center justify-center">
      <PieChart className="h-12 w-12 text-blue-500" />
    </div>
  );
};

export function RevolutionaryFeaturesSection({ className }: RevolutionaryFeaturesSectionProps) {
  return (
    <section className={`py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-blue-950 dark:to-purple-950 ${className || ''}`}>
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 px-6 py-2 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 border-blue-200">
            <Sparkles className="h-4 w-4 mr-2" />
            Transforma tu PYME Ahora
          </Badge>
          
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-center mb-6">
            <span className="bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
              No Más
            </span>
            <br />
            <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
              Excuses de WhatsApp
            </span>
          </h2>
          
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
            Convierte archivos Excel desordenados en dashboards que generan credibilidad empresarial. 
            Tu competencia ya no tendrá ventaja en presentación de datos.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-16">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-orange-500" />
                Transformación Automática
              </CardTitle>
              <CardDescription>
                Sube tu Excel caótico y obtén un dashboard profesional en minutos. Sin programación, sin complejidad técnica.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-6 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-950/20 dark:to-orange-950/20 rounded-lg">
                <div className="space-y-2">
                  <div className="w-20 h-3 bg-red-300 rounded" />
                  <div className="w-16 h-3 bg-red-200 rounded" />
                  <div className="w-24 h-3 bg-red-100 rounded" />
                </div>
                <ArrowRight className="h-8 w-8 text-orange-500" />
                <div className="space-y-2">
                  <div className="w-20 h-3 bg-emerald-400 rounded" />
                  <div className="w-16 h-3 bg-blue-400 rounded" />
                  <div className="w-24 h-3 bg-purple-400 rounded" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-emerald-500" />
                Calidad de Datos Real
              </CardTitle>
              <CardDescription>
                No más datos incorrectos que arruinen tu reputación. Validación automática y métricas de confiabilidad.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-center p-6 bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-emerald-950/20 dark:to-blue-950/20 rounded-lg">
                <SimpleChart type="pie" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-purple-500" />
                Industrias que Confiamos
              </CardTitle>
              <CardDescription>
                Desde retail hasta manufactura, transformamos PYMEs en todas las industrias con resultados medibles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg">
                {industries.slice(0, 4).map((industry, index) => (
                  <div 
                    key={industry.name}
                    className="flex items-center space-x-2 p-2 rounded-lg bg-white/50 dark:bg-slate-800/50"
                  >
                    <div className="text-blue-600">{industry.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                        {industry.name}
                      </div>
                      <div className="text-xs text-emerald-600 font-bold">
                        {industry.growth}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-500" />
                Actualizaciones en Tiempo Real
              </CardTitle>
              <CardDescription>
                Mientras tu competencia envía PDFs obsoletos, tú compartes dashboards que se actualizan solos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg">
                {mockNotifications.slice(0, 3).map((notification, index) => (
                  <div
                    key={notification.id}
                    className="flex items-center space-x-3 p-3 rounded-lg bg-white/80 dark:bg-slate-800/80"
                  >
                    <div className="text-blue-600">{notification.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate">
                        {notification.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {notification.description}
                      </div>
                    </div>
                    <div className="text-xs text-slate-400">{notification.time}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Feature Cards Section */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
              <CardTitle>ROI Inmediato</CardTitle>
              <CardDescription>
                Clients ve un 300% de mejora en credibilidad empresarial. Tu inversión se recupera en el primer contrato.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-slate-500">Credibilidad</span>
                  <span className="text-sm font-bold text-emerald-600">+300%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-emerald-400 to-blue-500 h-2 rounded-full" style={{width: '85%'}}></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4">
                <Users className="h-8 w-8 text-white" />
              </div>
              <CardTitle>Para Cualquier PYME</CardTitle>
              <CardDescription>
                No importa tu industria o tamaño. Desde 5 empleados hasta 500, todos pueden tener BI profesional.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                  <span>Retail</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                  <span>Servicios</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                  <span>Manufactura</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle className="h-3 w-3 text-emerald-500" />
                  <span>Salud</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-4">
                <Database className="h-8 w-8 text-white" />
              </div>
              <CardTitle>Datos Siempre Seguros</CardTitle>
              <CardDescription>
                Tus datos permanecen en tu control. Encriptación de nivel bancario y cumplimiento total de privacidad.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Seguridad</span>
                  <span className="text-sm font-bold text-purple-600">Nivel Bancario</span>
                </div>
                <div className="flex space-x-2 justify-center">
                  <Badge variant="outline" className="text-xs border-purple-200 text-purple-700">GDPR</Badge>
                  <Badge variant="outline" className="text-xs border-purple-200 text-purple-700">ISO 27001</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <Card className="text-center bg-gradient-to-r from-slate-900 to-slate-800 border-none">
          <CardHeader className="text-white">
            <CardTitle className="text-3xl md:text-4xl font-bold">
              ¿Listo para Impresionar a tus Clientes?
            </CardTitle>
            <CardDescription className="text-xl text-slate-300 max-w-2xl mx-auto">
              Únete a las miles de PYMEs que ya no se avergüenzan de sus reportes.
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-12">
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-lg px-8 py-6"
                asChild
              >
                <Link href="/auth/signup">
                  Comenzar Transformación
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="border-2 border-slate-300 text-slate-300 hover:bg-slate-300 hover:text-slate-900 text-lg px-8 py-6"
                asChild
              >
                <Link href="/auth/signup">
                  Ver Demo
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}