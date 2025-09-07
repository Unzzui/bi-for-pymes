import { NextRequest, NextResponse } from 'next/server';
import { JWTService } from '@/services/auth/jwt';
import { PostgreSQLUserService } from '@/services/database/pg-users';

const userService = new PostgreSQLUserService();

export async function GET(request: NextRequest) {
  try {
    // Obtener usuario desde JWT
    const currentUser = await JWTService.getCurrentUser(request);
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      );
    }

    // Obtener datos actuales del usuario desde la base de datos
    const userData = await userService.getUserWithProfile(currentUser.userId);
    
    if (!userData) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    const { user, profile, organization } = userData;

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: profile.name,
        role: profile.role
      },
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        onboarding_completed: organization.onboarding_completed,
        onboarding_step: organization.onboarding_step
      }
    });

  } catch (error) {
    console.error('Error getting current user:', error);
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}