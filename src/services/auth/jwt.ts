import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'your-secret-key');

export interface JWTPayload {
  userId: string;
  email: string;
  organizationId: string;
  role: string;
  iat?: number;
  exp?: number;
}

export class JWTService {
  static async generateToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): Promise<string> {
    const jwt = new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d'); // Token válido por 7 días
    
    return await jwt.sign(JWT_SECRET);
  }

  static async verifyToken(token: string): Promise<JWTPayload | null> {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      return payload as JWTPayload;
    } catch (error) {
      console.error('Error verifying JWT:', error);
      return null;
    }
  }

  static setTokenCookie(response: NextResponse, token: string): void {
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 días en segundos
      path: '/',
    });
  }

  static getTokenFromRequest(request: NextRequest): string | null {
    // Primero intentar obtener desde las cookies
    const cookieToken = request.cookies.get('auth-token')?.value;
    if (cookieToken) {
      return cookieToken;
    }

    // Si no hay cookie, intentar desde el header Authorization
    const authHeader = request.headers.get('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    return null;
  }

  static clearTokenCookie(response: NextResponse): void {
    response.cookies.set('auth-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0, // Expira inmediatamente
      path: '/',
    });
  }

  static async getCurrentUser(request: NextRequest): Promise<JWTPayload | null> {
    const token = this.getTokenFromRequest(request);
    if (!token) {
      return null;
    }

    return await this.verifyToken(token);
  }
}

export function withAuth(handler: (request: NextRequest, user: JWTPayload) => Promise<NextResponse>) {
  return async (request: NextRequest): Promise<NextResponse> => {
    const user = await JWTService.getCurrentUser(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'No autorizado. Token requerido.' },
        { status: 401 }
      );
    }

    return handler(request, user);
  };
}