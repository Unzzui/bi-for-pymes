'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import {
  Building2,
  Users,
  BarChart3,
  Upload,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Target,
  Database,
  Globe,
  Phone,
  MapPin
} from 'lucide-react';

interface OnboardingData {
  // Paso 1: Información de la empresa
  companyName: string;
  companyIndustry: string;
  companySize: string;
  companyDescription: string;
  companyWebsite: string;
  companyPhone: string;
  companyAddress: string;
  companyCity: string;
  companyCountry: string;
  businessModel: string;
  mainRevenueSource: string;
  
  // Paso 2: Objetivos y métricas
  targetMetrics: string[];
  businessGoals: string[];
  
  // Paso 3: Fuentes de datos actuales
  currentDataSources: string[];
  dataFrequency: string;
  dataVolume: string;
  dataQualityConcerns: string[];
}

const TOTAL_STEPS = 4;

const INDUSTRIES = [
  'Retail y Comercio',
  'Manufactura',
  'Servicios',
  'Tecnología',
  'Salud',
  'Educación',
  'Finanzas',
  'Inmobiliario',
  'Turismo y Hospitalidad',
  'Agricultura',
  'Construcción',
  'Transporte y Logística',
  'Otro'
];

const COMPANY_SIZES = [
  { value: 'micro', label: 'Micro (1-9 empleados)' },
  { value: 'small', label: 'Pequeña (10-49 empleados)' },
  { value: 'medium', label: 'Mediana (50-249 empleados)' },
  { value: 'large', label: 'Grande (250+ empleados)' }
];

const BUSINESS_MODELS = [
  'B2B (Business to Business)',
  'B2C (Business to Consumer)', 
  'B2B2C (Business to Business to Consumer)',
  'Marketplace',
  'SaaS (Software as a Service)',
  'E-commerce',
  'Servicios profesionales',
  'Manufactura',
  'Distribución',
  'Otro'
];

const TARGET_METRICS = [
  { id: 'ventas', label: 'Ventas y Ingresos', icon: '💰' },
  { id: 'costos', label: 'Costos y Gastos', icon: '📊' },
  { id: 'inventario', label: 'Gestión de Inventario', icon: '📦' },
  { id: 'clientes', label: 'Satisfacción del Cliente', icon: '👥' },
  { id: 'marketing', label: 'ROI de Marketing', icon: '📈' },
  { id: 'operaciones', label: 'Eficiencia Operacional', icon: '⚙️' },
  { id: 'financiero', label: 'Salud Financiera', icon: '🏦' },
  { id: 'personal', label: 'Productividad del Personal', icon: '👨‍💼' },
  { id: 'calidad', label: 'Calidad de Datos', icon: '🎯' }
];

const DATA_SOURCES = [
  { id: 'excel', label: 'Archivos Excel', icon: '📊' },
  { id: 'google_sheets', label: 'Google Sheets', icon: '📋' },
  { id: 'crm', label: 'CRM (Salesforce, HubSpot)', icon: '👥' },
  { id: 'erp', label: 'ERP (SAP, Oracle)', icon: '🏢' },
  { id: 'ecommerce', label: 'E-commerce (Shopify, WooCommerce)', icon: '🛒' },
  { id: 'accounting', label: 'Contabilidad (QuickBooks, Xero)', icon: '🧮' },
  { id: 'database', label: 'Base de Datos (MySQL, PostgreSQL)', icon: '🗄️' },
  { id: 'analytics', label: 'Google Analytics', icon: '📈' },
  { id: 'social', label: 'Redes Sociales', icon: '📱' },
  { id: 'manual', label: 'Registros Manuales', icon: '✍️' }
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  
  const [formData, setFormData] = useState<OnboardingData>({
    companyName: '',
    companyIndustry: '',
    companySize: '',
    companyDescription: '',
    companyWebsite: '',
    companyPhone: '',
    companyAddress: '',
    companyCity: '',
    companyCountry: 'Chile',
    businessModel: '',
    mainRevenueSource: '',
    targetMetrics: [],
    businessGoals: [],
    currentDataSources: [],
    dataFrequency: '',
    dataVolume: '',
    dataQualityConcerns: []
  });

  // Check authentication and redirect if user already has organization setup
  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setUser(data);
            // If user has an organization, redirect to setup page
            if (data.organization) {
              console.log('✅ Usuario autenticado con organización:', data.organization.slug);
              router.replace(`/org/${data.organization.slug}/setup`);
              return;
            }
            // Pre-fill form with existing organization data if available
            if (data.organization?.name) {
              updateFormData('companyName', data.organization.name);
            }
          } else {
            // Not authenticated, redirect to login
            router.replace('/auth/login?redirect=/onboarding');
            return;
          }
        } else {
          // Not authenticated, redirect to login
          router.replace('/auth/login?redirect=/onboarding');
          return;
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        router.replace('/auth/login?redirect=/onboarding');
        return;
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuthStatus();
  }, [router]);

  const updateFormData = (field: keyof OnboardingData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayField = (field: keyof OnboardingData, value: string) => {
    setFormData(prev => {
      const currentArray = prev[field] as string[];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      return { ...prev, [field]: newArray };
    });
  };

  const handleNext = () => {
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    try {
      // Crear slug a partir del nombre de la empresa
      const slug = formData.companyName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remover acentos
        .replace(/[^a-z0-9\s-]/g, '') // Solo letras, números, espacios y guiones
        .replace(/\s+/g, '-') // Reemplazar espacios con guiones
        .replace(/-+/g, '-') // Múltiples guiones consecutivos a uno solo
        .trim();

      const onboardingData = {
        companyName: formData.companyName,
        slug: slug,
        companyIndustry: formData.companyIndustry,
        companySize: formData.companySize,
        companyDescription: formData.companyDescription,
        companyWebsite: formData.companyWebsite,
        companyPhone: formData.companyPhone,
        companyAddress: formData.companyAddress,
        companyCity: formData.companyCity,
        companyCountry: formData.companyCountry,
        businessModel: formData.businessModel,
        mainRevenueSource: formData.mainRevenueSource,
        targetMetrics: formData.targetMetrics,
        currentDataSources: formData.currentDataSources,
        dataFrequency: formData.dataFrequency,
        dataVolume: formData.dataVolume,
        step: 4,
        completed: true
      };

      const response = await fetch('/api/onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(onboardingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error guardando datos de onboarding');
      }

      const result = await response.json();
      console.log('Onboarding completado:', result);
      
      // Redirigir al dashboard de setup con el slug de la organización creada
      router.push(`/org/${slug}/setup`);
    } catch (error) {
      console.error('Error completando onboarding:', error);
      // TODO: Mostrar mensaje de error al usuario
      alert('Error guardando la configuración. Por favor, inténtalo nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Building2 className="h-12 w-12 text-primary mx-auto" />
        <h2 className="text-2xl font-bold">Cuéntanos sobre tu empresa</h2>
        <p className="text-muted-foreground">
          Esta información nos ayudará a personalizar tu experiencia
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="companyName">Nombre de la empresa *</Label>
          <Input
            id="companyName"
            value={formData.companyName}
            onChange={(e) => updateFormData('companyName', e.target.value)}
            placeholder="Mi Empresa LTDA"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="industry">Industria *</Label>
          <Select value={formData.companyIndustry} onValueChange={(value) => updateFormData('companyIndustry', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona una industria" />
            </SelectTrigger>
            <SelectContent>
              {INDUSTRIES.map((industry) => (
                <SelectItem key={industry} value={industry}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="size">Tamaño de la empresa *</Label>
          <Select value={formData.companySize} onValueChange={(value) => updateFormData('companySize', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona el tamaño" />
            </SelectTrigger>
            <SelectContent>
              {COMPANY_SIZES.map((size) => (
                <SelectItem key={size.value} value={size.value}>
                  {size.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="businessModel">Modelo de negocio *</Label>
          <Select value={formData.businessModel} onValueChange={(value) => updateFormData('businessModel', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona el modelo" />
            </SelectTrigger>
            <SelectContent>
              {BUSINESS_MODELS.map((model) => (
                <SelectItem key={model} value={model}>
                  {model}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="website">Sitio web</Label>
          <div className="relative">
            <Globe className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="website"
              value={formData.companyWebsite}
              onChange={(e) => updateFormData('companyWebsite', e.target.value)}
              placeholder="https://miempresa.com"
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Teléfono</Label>
          <div className="relative">
            <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="phone"
              value={formData.companyPhone}
              onChange={(e) => updateFormData('companyPhone', e.target.value)}
              placeholder="+56 9 1234 5678"
              className="pl-10"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descripción breve de tu empresa</Label>
        <Textarea
          id="description"
          value={formData.companyDescription}
          onChange={(e) => updateFormData('companyDescription', e.target.value)}
          placeholder="Describe brevemente qué hace tu empresa, tus productos o servicios principales..."
          rows={3}
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Target className="h-12 w-12 text-primary mx-auto" />
        <h2 className="text-2xl font-bold">¿Qué métricas te interesan más?</h2>
        <p className="text-muted-foreground">
          Selecciona las áreas donde necesitas mejor visibilidad
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TARGET_METRICS.map((metric) => (
          <Card
            key={metric.id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              formData.targetMetrics.includes(metric.id)
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            }`}
            onClick={() => toggleArrayField('targetMetrics', metric.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{metric.icon}</span>
                <div className="flex-1">
                  <h3 className="font-medium">{metric.label}</h3>
                </div>
                {formData.targetMetrics.includes(metric.id) && (
                  <CheckCircle className="h-5 w-5 text-primary" />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-2">
        <Label htmlFor="revenueSource">Principal fuente de ingresos</Label>
        <Input
          id="revenueSource"
          value={formData.mainRevenueSource}
          onChange={(e) => updateFormData('mainRevenueSource', e.target.value)}
          placeholder="Ej: Venta de productos, servicios de consultoría, suscripciones..."
        />
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Database className="h-12 w-12 text-primary mx-auto" />
        <h2 className="text-2xl font-bold">¿Dónde tienes tus datos actualmente?</h2>
        <p className="text-muted-foreground">
          Selecciona todas las fuentes que usas para manejar información de tu negocio
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DATA_SOURCES.map((source) => (
          <Card
            key={source.id}
            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
              formData.currentDataSources.includes(source.id)
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            }`}
            onClick={() => toggleArrayField('currentDataSources', source.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{source.icon}</span>
                <div className="flex-1">
                  <h3 className="font-medium text-sm">{source.label}</h3>
                </div>
                {formData.currentDataSources.includes(source.id) && (
                  <CheckCircle className="h-5 w-5 text-primary" />
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="dataFrequency">¿Con qué frecuencia actualizas tus datos?</Label>
          <Select value={formData.dataFrequency} onValueChange={(value) => updateFormData('dataFrequency', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona frecuencia" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Diario</SelectItem>
              <SelectItem value="weekly">Semanal</SelectItem>
              <SelectItem value="monthly">Mensual</SelectItem>
              <SelectItem value="quarterly">Trimestral</SelectItem>
              <SelectItem value="manual">Solo cuando es necesario</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="dataVolume">¿Qué cantidad de datos manejas?</Label>
          <Select value={formData.dataVolume} onValueChange={(value) => updateFormData('dataVolume', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona volumen" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="small">Pequeña (menos de 1,000 registros)</SelectItem>
              <SelectItem value="medium">Mediana (1,000 - 10,000 registros)</SelectItem>
              <SelectItem value="large">Grande (10,000 - 100,000 registros)</SelectItem>
              <SelectItem value="very_large">Muy grande (más de 100,000 registros)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Sparkles className="h-12 w-12 text-primary mx-auto" />
        <h2 className="text-2xl font-bold">¡Casi listo!</h2>
        <p className="text-muted-foreground">
          Vamos a crear tu dashboard personalizado
        </p>
      </div>

      <Card className="border-dashed border-2 border-primary/50 bg-primary/5">
        <CardContent className="p-6 text-center space-y-4">
          <Upload className="h-16 w-16 text-primary mx-auto" />
          <div>
            <h3 className="text-lg font-semibold">Próximo paso: Carga tus datos</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Una vez que completes esta configuración, podrás subir tus archivos Excel
              y crearemos automáticamente un dashboard personalizado para tu negocio.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="bg-muted/50 rounded-lg p-4 space-y-3">
        <h4 className="font-semibold text-sm">Resumen de tu configuración:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium">Empresa:</span> {formData.companyName || 'No especificado'}
          </div>
          <div>
            <span className="font-medium">Industria:</span> {formData.companyIndustry || 'No especificado'}
          </div>
          <div>
            <span className="font-medium">Tamaño:</span> {COMPANY_SIZES.find(s => s.value === formData.companySize)?.label || 'No especificado'}
          </div>
          <div>
            <span className="font-medium">Métricas de interés:</span> {formData.targetMetrics.length}
          </div>
        </div>
      </div>
    </div>
  );

  const progress = (currentStep / TOTAL_STEPS) * 100;

  // Show loading screen while checking authentication
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Progress Header */}
          <div className="mb-8 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Configuración Inicial</h1>
                <p className="text-muted-foreground">
                  Paso {currentStep} de {TOTAL_STEPS}
                </p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">{Math.round(progress)}%</div>
                <div className="text-sm text-muted-foreground">Completado</div>
              </div>
            </div>
            <Progress value={progress} className="w-full" />
          </div>

          {/* Step Content */}
          <Card className="mb-8">
            <CardContent className="p-8">
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
              {currentStep === 4 && renderStep4()}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Anterior
            </Button>

            <div className="flex gap-2">
              {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                <div
                  key={i}
                  className={`h-2 w-8 rounded-full transition-colors ${
                    i + 1 <= currentStep ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              ))}
            </div>

            <Button
              onClick={handleNext}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              {currentStep === TOTAL_STEPS ? (
                isLoading ? (
                  'Completando...'
                ) : (
                  <>
                    Completar
                    <CheckCircle className="h-4 w-4" />
                  </>
                )
              ) : (
                <>
                  Siguiente
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}