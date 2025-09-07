import { NextRequest, NextResponse } from 'next/server';
import { PostgreSQLUserService } from '@/services/database/pg-users';
import { pgOrganizationService } from '@/services/database/pg-organizations';
import { JWTService } from '@/services/auth/jwt';

interface SignupData {
  firstName: string;
  lastName: string;
  email: string;
  organizationName: string;
  password: string;
  confirmPassword: string;
}

const userService = new PostgreSQLUserService();

export async function POST(request: NextRequest) {
  try {
    const data: SignupData = await request.json();
    
    // Validaciones básicas
    if (!data.email || !data.password || !data.firstName || !data.lastName || !data.organizationName) {
      return NextResponse.json(
        { error: 'Todos los campos son obligatorios' },
        { status: 400 }
      );
    }

    if (data.password !== data.confirmPassword) {
      return NextResponse.json(
        { error: 'Las contraseñas no coinciden' },
        { status: 400 }
      );
    }

    if (data.password.length < 8) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 8 caracteres' },
        { status: 400 }
      );
    }

    // Verificar si el email ya existe
    const existingUser = await userService.getUserByEmail(data.email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'Ya existe una cuenta con este email' },
        { status: 400 }
      );
    }

    // Crear slug para la organización
    const slug = data.organizationName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remover acentos
      .replace(/[^a-z0-9\s-]/g, '') // Solo letras, números, espacios y guiones
      .replace(/\s+/g, '-') // Reemplazar espacios con guiones
      .replace(/-+/g, '-') // Múltiples guiones consecutivos a uno solo
      .trim();

    // Verificar si el slug ya existe
    const existingOrg = await pgOrganizationService.getBySlug(slug);
    if (existingOrg) {
      return NextResponse.json(
        { error: `El nombre de organización "${data.organizationName}" ya está en uso` },
        { status: 400 }
      );
    }

    // Crear la organización primero
    const organization = await pgOrganizationService.create({
      name: data.organizationName,
      slug: slug,
      // Valores por defecto para nueva organización
      settings: {
        allowRegistration: true,
        requireEmailVerification: false,
        theme: {
          mode: 'system',
          primaryColor: '#3b82f6',
          secondaryColor: '#64748b',
          fontFamily: 'Inter, sans-serif'
        },
        features: {
          dashboard: true,
          reports: true,
          dataQuality: true,
          userManagement: true,
          apiAccess: false
        },
        onboarding: {
          welcomeCompleted: false,
          companyInfoCompleted: false,
          dataSourcesSetup: false,
          dashboardPreferences: false,
          teamInvitations: false
        }
      }
    });

    // Crear el usuario con perfil
    const { user, profile } = await userService.createUser({
      email: data.email,
      password: data.password,
      name: `${data.firstName} ${data.lastName}`,
      organization_id: organization.id,
      role: 'admin' // El primer usuario de la organización es admin
    });

    // Generar JWT token para autenticación automática
    const token = await JWTService.generateToken({
      userId: user.id,
      email: user.email,
      organizationId: organization.id,
      role: profile.role
    });

    // Crear respuesta con datos seguros
    const responseData = {
      success: true,
      message: 'Cuenta creada exitosamente',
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
      // Incluir token en respuesta para que el frontend pueda usarlo
      token: token
    };

    // Crear respuesta y establecer cookie de autenticación
    const response = NextResponse.json(responseData, { status: 201 });
    JWTService.setTokenCookie(response, token);

    return response;

  } catch (error) {
    console.error('Error en signup:', error);
    
    // Manejar errores específicos
    if (error instanceof Error) {
      if (error.message.includes('duplicate key') || error.message.includes('already exists')) {
        return NextResponse.json(
          { error: 'Ya existe una cuenta con este email o nombre de organización' },
          { status: 400 }
        );
      }
      
      return NextResponse.json(
        { 
          error: 'Error al crear la cuenta',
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