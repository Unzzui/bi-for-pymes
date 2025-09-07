import { SignJWT, jwtVerify } from 'jose';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'your-secret-key');

export interface RefreshTokenPayload {
  userId: string;
  tokenId: string; // Unique token identifier
  iat?: number;
  exp?: number;
}

export class RefreshTokenService {
  // Generate short-lived access token (15 minutes)
  static async generateAccessToken(payload: {
    userId: string;
    email: string;
    organizationId: string;
    role: string;
  }): Promise<string> {
    const jwt = new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('15m'); // Short-lived
    
    return await jwt.sign(JWT_SECRET);
  }

  // Generate long-lived refresh token (7 days)
  static async generateRefreshToken(payload: {
    userId: string;
    tokenId: string;
  }): Promise<string> {
    const jwt = new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d'); // Long-lived
    
    return await jwt.sign(JWT_SECRET);
  }

  static async verifyRefreshToken(token: string): Promise<RefreshTokenPayload | null> {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      return payload as RefreshTokenPayload;
    } catch (error) {
      console.error('Error verifying refresh token:', error);
      return null;
    }
  }

  // Set both tokens as HttpOnly cookies
  static setTokenCookies(
    response: NextResponse, 
    accessToken: string, 
    refreshToken: string
  ): void {
    // Access token (15 minutes)
    response.cookies.set('access-token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60, // 15 minutes
      path: '/',
    });

    // Refresh token (7 days)
    response.cookies.set('refresh-token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/api/auth', // Only accessible to auth endpoints
    });
  }

  // Example usage in signup/login:
  /*
  const tokenId = crypto.randomUUID();
  const accessToken = await RefreshTokenService.generateAccessToken({
    userId: user.id,
    email: user.email,
    organizationId: organization.id,
    role: profile.role
  });
  
  const refreshToken = await RefreshTokenService.generateRefreshToken({
    userId: user.id,
    tokenId: tokenId
  });

  RefreshTokenService.setTokenCookies(response, accessToken, refreshToken);
  */
}

// Example refresh endpoint: /api/auth/refresh
export async function refreshTokenHandler(request: NextRequest): Promise<NextResponse> {
  const refreshToken = request.cookies.get('refresh-token')?.value;
  
  if (!refreshToken) {
    return NextResponse.json({ error: 'Refresh token required' }, { status: 401 });
  }

  const payload = await RefreshTokenService.verifyRefreshToken(refreshToken);
  if (!payload) {
    return NextResponse.json({ error: 'Invalid refresh token' }, { status: 401 });
  }

  // Get user data from database using payload.userId
  // Generate new access token
  // Return new access token

  return NextResponse.json({ success: true });
}