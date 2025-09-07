'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, CheckCircle, AlertCircle, BarChart3, Settings, Building2, ArrowRight, ArrowLeft } from 'lucide-react';

export default function OrganizationSetupPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;

  const [organization, setOrganization] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  
  // Organization data form state
  const [orgData, setOrgData] = useState({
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
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setOrganization(data.organization);
            
            // Verify user has access to this organization
            if (data.organization.slug !== slug) {
              router.replace(`/org/${data.organization.slug}/setup`);
              return;
            }

            // If onboarding is already completed, redirect to dashboard
            if (data.organization.onboarding_completed) {
              router.replace(`/org/${slug}`);
              return;
            }
          } else {
            router.replace('/auth/login');
            return;
          }
        } else {
          router.replace('/auth/login');
          return;
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        setError('Error de autenticación');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [slug, router]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    
    // Validate file type
    const allowedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      setError('Por favor selecciona un archivo Excel (.xlsx, .xls) o CSV (.csv)');
      return;
    }

    setUploadLoading(true);
    setError(null);
    setUploadStatus('Subiendo archivo...');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload/excel', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (response.ok) {
        const result = await response.json();
        setUploadStatus('¡Archivo procesado exitosamente!');
        
        // Redirect to dashboard after successful upload
        setTimeout(() => {
          router.push(`/org/${slug}`);
        }, 2000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error procesando archivo');
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError(error instanceof Error ? error.message : 'Error subiendo archivo');
      setUploadStatus(null);
    } finally {
      setUploadLoading(false);
    }
  };

  const handleOrgDataChange = (field: string, value: string) => {
    setOrgData(prev => ({ ...prev, [field]: value }));
  };

  const saveOrganizationData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/organization/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(orgData),
      });

      if (response.ok) {
        setCurrentStep(2); // Move to file upload step
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error actualizando organización');
      }
    } catch (error) {
      console.error('Error saving organization data:', error);
      setError(error instanceof Error ? error.message : 'Error guardando información');
    } finally {
      setLoading(false);
    }
  };

  const skipSetup = () => {
    // Go directly to dashboard without uploading data
    router.push(`/org/${slug}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Cargando configuración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="h-16 w-16 bg-primary rounded-full flex items-center justify-center mx-auto">
              <Settings className="h-8 w-8 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">¡Bienvenido a DataQuality BI!</h1>
              <p className="text-xl text-muted-foreground mt-2">
                Configuremos tu dashboard para <span className="font-semibold text-foreground">{organization?.name}</span>
              </p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 1: Organization Info */}
            <Card className={`border-2 ${currentStep === 1 ? 'border-primary/50 bg-primary/5' : 'border-border'}`}>
              <CardHeader className="text-center">
                <div className={`h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  currentStep === 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}>
                  <Building2 className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">1. Información de tu empresa</CardTitle>
                <CardDescription>
                  Configuración inicial de la organización
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Step 2: Upload Data */}
            <Card className={`border-2 ${currentStep === 2 ? 'border-primary/50 bg-primary/5' : 'border-border'}`}>
              <CardHeader className="text-center">
                <div className={`h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  currentStep === 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}>
                  <Upload className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">2. Sube tus datos</CardTitle>
                <CardDescription>
                  Arrastra tu archivo Excel o CSV
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Step 3: Dashboard */}
            <Card className={`border-2 ${currentStep === 3 ? 'border-primary/50 bg-primary/5' : 'border-border'}`}>
              <CardHeader className="text-center">
                <div className={`h-12 w-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
                  currentStep === 3 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                }`}>
                  <BarChart3 className="h-6 w-6" />
                </div>
                <CardTitle className="text-lg">3. Tu Dashboard</CardTitle>
                <CardDescription>
                  Dashboard personalizado listo
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          {/* Step 1: Organization Information */}
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Información de tu organización</CardTitle>
                <CardDescription>
                  Completar estos datos nos ayudará a personalizar tu dashboard y generar insights más precisos para tu industria.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Industry */}
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industria</Label>
                    <Select value={orgData.companyIndustry} onValueChange={(value) => handleOrgDataChange('companyIndustry', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona tu industria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="technology">Tecnología</SelectItem>
                        <SelectItem value="healthcare">Salud</SelectItem>
                        <SelectItem value="finance">Finanzas</SelectItem>
                        <SelectItem value="retail">Retail/Comercio</SelectItem>
                        <SelectItem value="manufacturing">Manufactura</SelectItem>
                        <SelectItem value="education">Educación</SelectItem>
                        <SelectItem value="consulting">Consultoría</SelectItem>
                        <SelectItem value="construction">Construcción</SelectItem>
                        <SelectItem value="food">Alimentación</SelectItem>
                        <SelectItem value="other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Company Size */}
                  <div className="space-y-2">
                    <Label htmlFor="size">Tamaño de empresa</Label>
                    <Select value={orgData.companySize} onValueChange={(value) => handleOrgDataChange('companySize', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona el tamaño" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="micro">Micro (1-10 empleados)</SelectItem>
                        <SelectItem value="small">Pequeña (11-50 empleados)</SelectItem>
                        <SelectItem value="medium">Mediana (51-200 empleados)</SelectItem>
                        <SelectItem value="large">Grande (200+ empleados)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Website */}
                  <div className="space-y-2">
                    <Label htmlFor="website">Sitio web</Label>
                    <Input
                      id="website"
                      type="url"
                      placeholder="https://tuempresa.com"
                      value={orgData.companyWebsite}
                      onChange={(e) => handleOrgDataChange('companyWebsite', e.target.value)}
                    />
                  </div>

                  {/* Phone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone">Teléfono</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+56 9 1234 5678"
                      value={orgData.companyPhone}
                      onChange={(e) => handleOrgDataChange('companyPhone', e.target.value)}
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Descripción de la empresa</Label>
                  <Textarea
                    id="description"
                    placeholder="Cuéntanos qué hace tu empresa y cuáles son sus principales actividades..."
                    value={orgData.companyDescription}
                    onChange={(e) => handleOrgDataChange('companyDescription', e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Business Model */}
                  <div className="space-y-2">
                    <Label htmlFor="businessModel">Modelo de negocio</Label>
                    <Select value={orgData.businessModel} onValueChange={(value) => handleOrgDataChange('businessModel', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona tu modelo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="b2b">B2B (Business to Business)</SelectItem>
                        <SelectItem value="b2c">B2C (Business to Consumer)</SelectItem>
                        <SelectItem value="b2b2c">B2B2C (Business to Business to Consumer)</SelectItem>
                        <SelectItem value="saas">SaaS (Software as a Service)</SelectItem>
                        <SelectItem value="marketplace">Marketplace</SelectItem>
                        <SelectItem value="ecommerce">E-commerce</SelectItem>
                        <SelectItem value="other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Revenue Source */}
                  <div className="space-y-2">
                    <Label htmlFor="revenueSource">Principal fuente de ingresos</Label>
                    <Select value={orgData.mainRevenueSource} onValueChange={(value) => handleOrgDataChange('mainRevenueSource', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona la fuente" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="product_sales">Venta de productos</SelectItem>
                        <SelectItem value="service_fees">Servicios/Consultoría</SelectItem>
                        <SelectItem value="subscriptions">Suscripciones</SelectItem>
                        <SelectItem value="advertising">Publicidad</SelectItem>
                        <SelectItem value="commissions">Comisiones</SelectItem>
                        <SelectItem value="licensing">Licencias</SelectItem>
                        <SelectItem value="other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="city">Ciudad</Label>
                    <Input
                      id="city"
                      placeholder="Santiago, Valparaíso, etc."
                      value={orgData.companyCity}
                      onChange={(e) => handleOrgDataChange('companyCity', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country">País</Label>
                    <Select value={orgData.companyCountry} onValueChange={(value) => handleOrgDataChange('companyCountry', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona el país" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Chile">Chile</SelectItem>
                        <SelectItem value="Argentina">Argentina</SelectItem>
                        <SelectItem value="Peru">Perú</SelectItem>
                        <SelectItem value="Colombia">Colombia</SelectItem>
                        <SelectItem value="Mexico">México</SelectItem>
                        <SelectItem value="Other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={skipSetup}>
                    Saltar configuración
                  </Button>
                  <Button onClick={saveOrganizationData} disabled={loading}>
                    {loading ? 'Guardando...' : 'Continuar'}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: File Upload */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Sube tu primer archivo de datos</CardTitle>
                <CardDescription>
                  Acepta archivos Excel (.xlsx, .xls) y CSV (.csv). Nuestro sistema analizará automáticamente 
                  la calidad de tus datos y creará métricas personalizadas.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {uploadStatus && (
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>{uploadStatus}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-4">
                  <Label htmlFor="file-upload" className="text-base font-medium">
                    Selecciona tu archivo
                  </Label>
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                    <Input
                      id="file-upload"
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileUpload}
                      disabled={uploadLoading}
                      className="hidden"
                    />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer block"
                    >
                      <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <div>
                        <p className="text-lg font-medium">
                          {uploadLoading ? 'Procesando...' : 'Haz clic para seleccionar archivo'}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          O arrastra y suelta aquí
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          Soporta: Excel (.xlsx, .xls), CSV (.csv)
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-between pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(1)}
                    disabled={uploadLoading}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={skipSetup}
                      disabled={uploadLoading}
                    >
                      Saltar y ir al dashboard
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Help Section */}
          <Card className="border-muted">
            <CardContent className="p-6">
              {currentStep === 1 ? (
                <div>
                  <h3 className="font-semibold mb-4">💡 ¿Por qué necesitamos esta información?</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• <strong>Industria y tamaño:</strong> Para comparar con benchmarks de tu sector</li>
                    <li>• <strong>Modelo de negocio:</strong> Para personalizar métricas de calidad relevantes</li>
                    <li>• <strong>Descripción:</strong> Para generar insights específicos con IA</li>
                    <li>• <strong>Ubicación:</strong> Para reportes regulatorios y comparaciones regionales</li>
                  </ul>
                </div>
              ) : (
                <div>
                  <h3 className="font-semibold mb-4">💡 Consejos para mejores resultados:</h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Asegúrate de que la primera fila contenga los nombres de las columnas</li>
                    <li>• Los datos deben estar en formato tabular (filas y columnas)</li>
                    <li>• Evita celdas combinadas o formato complejo</li>
                    <li>• Incluye fechas, números y categorías para análisis más rico</li>
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}