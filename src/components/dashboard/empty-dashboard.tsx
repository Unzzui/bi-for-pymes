'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Upload, 
  FileSpreadsheet, 
  TrendingUp, 
  BarChart3, 
  PieChart,
  CheckCircle,
  AlertCircle 
} from 'lucide-react';

interface EmptyDashboardProps {
  organizationName: string;
  industry: string;
  size: string;
}

export function EmptyDashboard({ organizationName, industry, size }: EmptyDashboardProps) {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);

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
    setUploadStatus('Subiendo y procesando archivo...');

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
        setUploadStatus('✅ ¡Archivo subido exitosamente! Analizando y creando dashboards...');
        
        // Show processing status with more detail
        setTimeout(() => {
          setUploadStatus('🧠 Detectando tipo de datos y categorías...');
        }, 1000);
        
        setTimeout(() => {
          setUploadStatus('📊 Calculando KPIs y generando gráficos...');
        }, 2500);
        
        setTimeout(() => {
          setUploadStatus('🎯 ¡Dashboards listos! Recargando página...');
        }, 4000);
        
        // Reload page to show new dashboard
        setTimeout(() => {
          window.location.reload();
        }, 5000);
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

  const goToSetup = () => {
    router.push(`/org/${slug}/setup`);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur-sm">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold">Dashboard - {organizationName}</h1>
            <p className="text-muted-foreground mt-1">
              {industry} • {size} empresa
            </p>
          </div>
          <Button variant="outline" onClick={goToSetup}>
            Configurar organización
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Section */}
          <div className="text-center mb-8">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-2">¡Comencemos con tus Datos!</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Sube tu primer archivo Excel o CSV y te crearemos dashboards profesionales automáticamente según el tipo de datos que contenga.
            </p>
          </div>

          {/* Upload Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Sube tu primer archivo de datos
              </CardTitle>
              <CardDescription>
                Sube un archivo Excel o CSV para generar automáticamente métricas, gráficos y análisis personalizados para tu {industry === 'other' ? 'empresa' : industry}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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

              <div className="space-y-2">
                <Label htmlFor="file-upload">Selecciona tu archivo</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                    disabled={uploadLoading}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className={`cursor-pointer block ${uploadLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <FileSpreadsheet className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <div>
                      <p className="text-lg font-medium">
                        {uploadLoading ? '🔄 Subiendo y procesando...' : 'Haz clic para seleccionar archivo'}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {uploadLoading ? 'Por favor espera mientras procesamos tus datos' : 'O arrastra y suelta tu archivo aquí'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Soporta: Excel (.xlsx, .xls), CSV (.csv) • Max 10MB
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold mb-2">KPIs Automáticos</h3>
                <p className="text-sm text-muted-foreground">
                  Métricas clave calculadas automáticamente basadas en tus datos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Gráficos Inteligentes</h3>
                <p className="text-sm text-muted-foreground">
                  Visualizaciones adaptadas a tu industria y tipo de datos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 text-center">
                <PieChart className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold mb-2">Análisis Sectorial</h3>
                <p className="text-sm text-muted-foreground">
                  Comparativas y benchmarks específicos para {industry === 'other' ? 'tu sector' : industry}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Help Section */}
          <Card className="border-muted">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">💡 Consejos para mejores resultados:</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• <strong>Primera fila:</strong> Asegúrate de que contenga los nombres de las columnas</li>
                <li>• <strong>Datos limpios:</strong> Evita celdas combinadas o formato complejo</li>
                <li>• <strong>Información clave:</strong> Incluye fechas, montos, categorías y cantidades</li>
                <li>• <strong>Formato tabular:</strong> Organiza los datos en filas y columnas</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}