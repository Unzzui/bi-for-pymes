import { NextRequest, NextResponse } from 'next/server';
import { JWTService } from '@/services/auth/jwt';

export async function POST(request: NextRequest) {
  try {
    // Crear respuesta y limpiar cookie de autenticación
    const response = NextResponse.json({
      success: true,
      message: 'Logout exitoso'
    });
    
    JWTService.clearTokenCookie(response);

    return response;

  } catch (error) {
    console.error('Error en logout:', error);
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}