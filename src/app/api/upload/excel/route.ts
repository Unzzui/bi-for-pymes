import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { JWTService } from '@/services/auth/jwt';
import { pgOrganizationService } from '@/services/database/pg-organizations';

const execAsync = promisify(exec);

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

export async function POST(request: NextRequest) {
  try {
    // Get current user from JWT
    const currentUser = await JWTService.getCurrentUser(request);
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'No autorizado. Se requiere autenticación.' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const organizationId = currentUser.organizationId;

    if (!file || !organizationId) {
      return NextResponse.json(
        { error: 'File and organization ID are required' },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv' // .csv
    ];

    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls|csv)$/i)) {
      return NextResponse.json(
        { error: 'Solo se permiten archivos Excel (.xlsx, .xls) y CSV' },
        { status: 400 }
      );
    }

    // Validar tamaño (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'El archivo es demasiado grande (máximo 10MB)' },
        { status: 400 }
      );
    }

    // Verificar que el usuario tenga acceso a la organización
    const hasAccess = await pgOrganizationService.hasAccess(organizationId, currentUser.userId);
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'No tienes acceso a esta organización' },
        { status: 403 }
      );
    }

    // Create upload directory if it doesn't exist
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `${timestamp}_${organizationId}_${cleanName}`;
    const filePath = path.join(UPLOAD_DIR, fileName);

    // Save file to disk
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    console.log('File saved:', {
      fileName,
      filePath,
      size: file.size,
      organizationId: currentUser.organizationId,
      userId: currentUser.userId
    });

    // Procesar archivo con Python y subir a PostgreSQL de forma asíncrona
    processFileWithPostgreSQL(filePath, organizationId, currentUser.userId, fileName)
      .catch(error => console.error('Error en procesamiento con PostgreSQL:', error));

    return NextResponse.json({
      success: true,
      file: {
        id: fileName,
        name: file.name,
        size: file.size,
        path: filePath,
        status: 'processing'
      },
      message: 'Archivo subido exitosamente. Analizando contenido y generando dashboards...'
    });

  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { 
        error: 'Error al subir archivo',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// Función de procesamiento inteligente con Python y PostgreSQL
async function processFileWithPostgreSQL(filePath: string, organizationId: string, userId: string, fileId: string) {
  try {
    console.log(`🚀 Iniciando procesamiento completo con PostgreSQL: ${filePath}`);
    
    // Usar nuevo script que parsea TODO y sube directamente a PostgreSQL
    const uploadCommand = `cd ${process.cwd()} && python3 python/data_uploader.py --file "${filePath}" --org-id "${organizationId}" --user-id "${userId}"`;
    console.log('Ejecutando upload completo:', uploadCommand);
    
    // Establecer variables de entorno para PostgreSQL
    const env = {
      ...process.env,
      PGHOST: process.env.PGHOST || 'aws-1-sa-east-1.pooler.supabase.com',
      PGPORT: process.env.PGPORT || '6543',
      PGDATABASE: process.env.PGDATABASE || 'postgres',
      PGUSER: process.env.PGUSER || 'postgres.jvqeuhavoybrepbejaly',
      PGPASSWORD: process.env.PGPASSWORD || 'ktshHkni6V1kJKNd'
    };
    
    const { stdout, stderr } = await execAsync(uploadCommand, {
      cwd: process.cwd(),
      timeout: 120000, // 2 minutos timeout
      env: env
    });

    if (stderr) {
      console.warn('⚠️ Advertencias en procesamiento:', stderr);
    }

    const processingResult = JSON.parse(stdout);
    console.log('📊 Procesamiento completado:', processingResult);

    if (!processingResult.success) {
      throw new Error(processingResult.error || 'Error en procesamiento de archivo');
    }

    console.log(`✅ Procesamiento PostgreSQL completado para ${fileId}`);
    console.log(`📄 Datasets creados: ${processingResult.datasets_created?.length || 0}`);
    console.log(`📊 KPIs calculados: ${processingResult.kpis_calculated?.length || 0}`);
    console.log(`📈 Gráficos generados: ${processingResult.charts_generated?.length || 0}`);
    console.log(`📋 Filas insertadas: ${processingResult.total_rows_inserted || 0}`);
    console.log(`🎯 Dashboards creados: ${processingResult.dashboards_created?.length || 0}`);
    
  } catch (error) {
    console.error(`❌ Error en procesamiento inteligente de ${fileId}:`, error);
    
    // Guardar error para debugging
    const errorFile = `/tmp/error_${fileId}.json`;
    await writeFile(errorFile, JSON.stringify({
      fileId,
      organizationId,
      userId,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
      status: 'error'
    }, null, 2));
  }
}


