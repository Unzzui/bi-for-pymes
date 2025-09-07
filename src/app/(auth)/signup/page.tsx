'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff, Mail, Lock, User, Building, AlertCircle } from 'lucide-react';

export default function SimpleSignupPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    organizationName: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('🚀 INICIANDO SIGNUP SIMPLE');
    
    setIsLoading(true);
    setError('');

    // Basic validation
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setIsLoading(false);
      return;
    }

    try {
      console.log('📡 Enviando datos a API...');
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // ✅ IMPORTANTE: Incluir cookies en request/response
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      console.log('📨 Respuesta API:', result);

      if (!response.ok) {
        console.log('❌ Error API:', result.error);
        setError(result.error || 'Error al crear la cuenta');
        return;
      }

      // Success!
      console.log('✅ Signup exitoso!');
      console.log('🔄 Usuario:', result.user);
      console.log('🏢 Organización:', result.organization);
      
      // Dar tiempo para que la cookie se establezca antes de redirigir
      setTimeout(() => {
        if (result.organization?.slug) {
          console.log('🔄 Redirigiendo al setup de la organización...');
          window.location.href = `/org/${result.organization.slug}/setup`;
        } else {
          console.log('🔄 Redirigiendo al onboarding...');
          window.location.href = '/onboarding';
        }
      }, 500); // 500ms delay para establecer cookie

    } catch (err) {
      console.error('❌ Error catch:', err);
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div>
        <h2 className="text-3xl font-bold text-foreground text-center">
          Crea tu cuenta
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Comienza a monitorear la calidad de tus datos hoy
        </p>
      </div>

      <form className="space-y-6 mt-8" onSubmit={handleSubmit}>
        {error && (
          <div className="rounded-md bg-destructive/10 p-4">
            <div className="flex">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <div className="ml-3">
                <p className="text-sm font-medium text-destructive">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* First Name */}
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-foreground">
            Nombre
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            required
            value={formData.firstName}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            placeholder="Juan"
          />
        </div>

        {/* Last Name */}
        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-foreground">
            Apellido
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            required
            value={formData.lastName}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            placeholder="Pérez"
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={formData.email}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            placeholder="juan@empresa.com"
          />
        </div>

        {/* Organization */}
        <div>
          <label htmlFor="organizationName" className="block text-sm font-medium text-foreground">
            Nombre de la organización
          </label>
          <input
            id="organizationName"
            name="organizationName"
            type="text"
            required
            value={formData.organizationName}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            placeholder="Mi Empresa S.A."
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-foreground">
            Contraseña
          </label>
          <div className="mt-1 relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              value={formData.password}
              onChange={handleInputChange}
              className="block w-full px-3 py-2 pr-10 border border-border rounded-md bg-background text-foreground"
              placeholder="Mínimo 8 caracteres"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Eye className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground">
            Confirmar contraseña
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            required
            value={formData.confirmPassword}
            onChange={handleInputChange}
            className="mt-1 block w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
            placeholder="Confirma tu contraseña"
          />
        </div>

        {/* Submit Button */}
        <div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Creando cuenta...' : 'Crear cuenta'}
          </button>
        </div>

        {/* Login Link */}
        <div className="mt-6 text-center">
          <Link
            href="/auth/login"
            className="font-medium text-primary hover:text-primary/80 transition-colors"
          >
            ¿Ya tienes cuenta? Inicia sesión
          </Link>
        </div>
      </form>
    </>
  );
}