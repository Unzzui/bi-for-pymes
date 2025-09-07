'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { 
  LogIn,
  UserPlus, 
  Settings,
  Upload,
  BarChart3,
  ArrowRight
} from 'lucide-react';

export default function TestNavigationPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold">🧪 Testing del Flujo de Onboarding</h1>
            <p className="text-xl text-muted-foreground">
              Prueba todos los escenarios del sistema DataQuality BI
            </p>
          </div>

          {/* Flow Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Login Flow */}
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LogIn className="h-5 w-5" />
                  Flujo de Login
                </CardTitle>
                <CardDescription>
                  Prueba diferentes escenarios de usuarios existentes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <p><strong>existing@demo.com</strong> → Dashboard completo</p>
                  <p><strong>setup@demo.com</strong> → Página de carga Excel</p>
                  <p><strong>otro email</strong> → Onboarding completo</p>
                </div>
                <Button asChild className="w-full">
                  <Link href="/auth/login">
                    Ir a Login
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Signup Flow */}
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Flujo de Registro
                </CardTitle>
                <CardDescription>
                  Nuevo usuario → Onboarding completo
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <p>✓ Registro de cuenta</p>
                  <p>✓ Configuración inicial (4 pasos)</p>
                  <p>✓ Redirección a setup de datos</p>
                </div>
                <Button asChild className="w-full">
                  <Link href="/auth/signup">
                    Crear Cuenta
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Onboarding Direct */}
            <Card className="border-2 hover:border-green-500/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-green-600" />
                  Configuración Inicial
                </CardTitle>
                <CardDescription>
                  Proceso de onboarding de 4 pasos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <p>🏢 Información de empresa</p>
                  <p>🎯 Métricas de interés</p>
                  <p>📊 Fuentes de datos</p>
                  <p>✨ Confirmación</p>
                </div>
                <Button asChild className="w-full">
                  <Link href="/onboarding">
                    Iniciar Onboarding
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Setup Direct */}
            <Card className="border-2 hover:border-blue-500/50 transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-blue-600" />
                  Carga de Datos
                </CardTitle>
                <CardDescription>
                  Sube archivos Excel para crear dashboard
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <p>📁 Drag & drop de Excel</p>
                  <p>👀 Vista previa de datos</p>
                  <p>⚡ Procesamiento automático</p>
                  <p>🚀 Creación de dashboard</p>
                </div>
                <Button asChild className="w-full">
                  <Link href="/org/demo/setup">
                    Ir a Setup
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Dashboard Demo */}
            <Card className="border-2 hover:border-purple-500/50 transition-colors md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-purple-600" />
                  Dashboard Completo
                </CardTitle>
                <CardDescription>
                  Ver el dashboard final con datos y gráficos profesionales
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="font-medium">📊 Gráficos</p>
                    <p className="text-muted-foreground">Ventas, costos, inventario</p>
                  </div>
                  <div>
                    <p className="font-medium">🎨 Temas</p>
                    <p className="text-muted-foreground">6 esquemas de colores</p>
                  </div>
                  <div>
                    <p className="font-medium">📱 Layouts</p>
                    <p className="text-muted-foreground">4 vistas especializadas</p>
                  </div>
                  <div>
                    <p className="font-medium">⚡ Responsive</p>
                    <p className="text-muted-foreground">Mobile y desktop</p>
                  </div>
                </div>
                <Button asChild className="w-full" size="lg">
                  <Link href="/org/demo">
                    Ver Dashboard Demo
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* API Testing */}
          <Card className="bg-muted/30">
            <CardHeader>
              <CardTitle>🔧 API Endpoints</CardTitle>
              <CardDescription>
                Endpoints disponibles para testing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-mono">
                <div>
                  <p className="font-semibold">GET /api/test-db</p>
                  <p className="text-muted-foreground">Test conexión PostgreSQL</p>
                </div>
                <div>
                  <p className="font-semibold">POST /api/onboarding</p>
                  <p className="text-muted-foreground">Guardar datos onboarding</p>
                </div>
                <div>
                  <p className="font-semibold">GET /api/onboarding?orgId=X</p>
                  <p className="text-muted-foreground">Obtener estado onboarding</p>
                </div>
                <div>
                  <p className="font-semibold">GET /api/organizations</p>
                  <p className="text-muted-foreground">Listar organizaciones</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status */}
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-green-500"></div>
                <p className="font-semibold text-green-800">Sistema Funcionando</p>
              </div>
              <p className="text-sm text-green-700 mt-1">
                Servidor corriendo en <strong>http://localhost:3001</strong> - Todos los flujos disponibles para testing
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}