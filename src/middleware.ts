/**
 * Middleware for authentication and organization routing
 * Uses JWT authentication with direct PostgreSQL connection
 */

import { NextRequest, NextResponse } from 'next/server'
import { JWTService } from '@/services/auth/jwt'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Skip middleware for static files and API routes (except auth APIs)
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/icons') ||
    pathname.endsWith('.svg') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.jpeg') ||
    pathname.endsWith('.gif') ||
    pathname.endsWith('.ico')
  ) {
    return NextResponse.next()
  }
  
  // Define public routes
  const publicRoutes = [
    '/',
    '/auth/login',
    '/auth/signup',
    '/auth/forgot-password',
    '/privacy',
    '/terms',
    '/help',
  ];

  // Define public API routes
  const publicApiRoutes = [
    '/api/auth/signup',
    '/api/auth/login',
    '/api/test-db',
  ];

  // Define protected API routes
  const protectedApiRoutes = [
    '/api/auth/me',
    '/api/auth/logout',
    '/api/user/',
    '/api/organization/',
    '/api/dashboard/',
  ];

  // Check if the current path is public
  const isPublicRoute = publicRoutes.includes(pathname);
  const isPublicApiRoute = publicApiRoutes.some(route => pathname.startsWith(route));
  const isProtectedApiRoute = protectedApiRoutes.some(route => pathname.startsWith(route));

  // Handle API routes authentication
  if (pathname.startsWith('/api/')) {
    // Allow public API routes
    if (isPublicApiRoute) {
      return NextResponse.next();
    }

    // Protect specific API routes
    if (isProtectedApiRoute) {
      const user = await JWTService.getCurrentUser(request);
      
      if (!user) {
        return NextResponse.json(
          { error: 'No autorizado. Se requiere autenticación.' },
          { status: 401 }
        );
      }

      // Add user info to headers for protected API routes
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', user.userId);
      requestHeaders.set('x-user-email', user.email);
      requestHeaders.set('x-organization-id', user.organizationId);
      requestHeaders.set('x-user-role', user.role);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    // Allow other API routes to handle their own auth
    return NextResponse.next();
  }
  
  // Allow public web pages
  if (isPublicRoute) {
    return NextResponse.next();
  }

  // Redirect authenticated users away from auth pages
  if (pathname.startsWith('/auth/') && !pathname.includes('logout')) {
    const user = await JWTService.getCurrentUser(request);
    
    if (user) {
      // User already authenticated, redirect to onboarding
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
    
    return NextResponse.next();
  }
  
  // Handle organization routes /org/[slug]/* (protected)
  if (pathname.startsWith('/org/')) {
    const user = await JWTService.getCurrentUser(request);
    
    if (!user) {
      // Not authenticated, redirect to login with return URL
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    const segments = pathname.split('/');
    const orgSlug = segments[2];
    
    if (!orgSlug) {
      // Redirect to onboarding if no org slug
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
    
    // TODO: In production, verify user has access to this organization
    // For now, we trust the JWT token contains the correct organization info
    
    // Add user and organization info to headers for use in components
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-org-slug', orgSlug);
    requestHeaders.set('x-user-id', user.userId);
    requestHeaders.set('x-user-email', user.email);
    requestHeaders.set('x-organization-id', user.organizationId);
    requestHeaders.set('x-user-role', user.role);
    requestHeaders.set('x-pathname', pathname);
    
    return NextResponse.next({
      request: {
        headers: requestHeaders
      }
    });
  }

  // Handle onboarding and other protected routes
  if (pathname.startsWith('/onboarding') || pathname.startsWith('/profile') || pathname.startsWith('/settings')) {
    const user = await JWTService.getCurrentUser(request);
    
    if (!user) {
      // Not authenticated, redirect to login
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Add user info to headers
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', user.userId);
    requestHeaders.set('x-user-email', user.email);
    requestHeaders.set('x-organization-id', user.organizationId);
    requestHeaders.set('x-user-role', user.role);
    
    return NextResponse.next({
      request: {
        headers: requestHeaders
      }
    });
  }
  
  // Default: continue
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ]
}