import { NextRequest, NextResponse } from 'next/server';
import { PostgreSQLUserService } from '@/services/database/pg-users';
import { JWTService } from '@/services/auth/jwt';

interface LoginData {
  email: string;
  password: string;
}

const userService = new PostgreSQLUserService();

export async function POST(request: NextRequest) {
  try {
    const data: LoginData = await request.json();
    
    // Validaciones básicas
    if (!data.email || !data.password) {
      return NextResponse.json(
        { error: 'Email y contraseña son obligatorios' },
        { status: 400 }
      );
    }

    // Verificar credenciales
    const authResult = await userService.validateCredentials(data.email, data.password);
    
    if (!authResult) {
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      );
    }

    const { user, profile, organization } = authResult;

    // Generar JWT token
    const token = await JWTService.generateToken({
      userId: user.id,
      email: user.email,
      organizationId: profile.organization_id,
      role: profile.role
    });

    // Respuesta con datos seguros
    const responseData = {
      success: true,
      message: 'Login exitoso',
      user: {
        id: user.id,
        email: user.email,
        name: profile.name,
        role: profile.role
      },
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug
      },
      token: token
    };

    // Establecer cookie de autenticación
    const response = NextResponse.json(responseData, { status: 200 });
    JWTService.setTokenCookie(response, token);

    return response;

  } catch (error) {
    console.error('Error en login:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { 
          error: 'Error al iniciar sesión',
          details: error.message
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}