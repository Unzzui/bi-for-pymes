import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface OrganizationData {
  id: string;
  slug: string;
  onboarding_completed: boolean;
  onboarding_step: number;
  name: string;
}

interface UseOnboardingRedirectProps {
  user: any; // TODO: Type this properly with your user type
  organization?: OrganizationData | null;
  isLoading?: boolean;
}

/**
 * Hook para manejar redirecciones después del login/registro
 * según el estado del onboarding de la organización
 */
export function useOnboardingRedirect({ 
  user, 
  organization, 
  isLoading = false 
}: UseOnboardingRedirectProps) {
  const router = useRouter();

  useEffect(() => {
    // No hacer nada si está cargando o no hay usuario
    if (isLoading || !user) {
      return;
    }

    // Si no hay organización, redirigir al onboarding para crear una
    if (!organization) {
      router.push('/onboarding');
      return;
    }

    // Si la organización no ha completado el onboarding
    if (!organization.onboarding_completed) {
      // Si está en step 0, redirigir al onboarding principal
      if (organization.onboarding_step === 0) {
        router.push('/onboarding');
        return;
      }
      
      // Si completó el onboarding pero no ha configurado datos, ir a setup
      router.push(`/org/${organization.slug}/setup`);
      return;
    }

    // Si todo está completo, redirigir al dashboard principal
    router.push(`/org/${organization.slug}`);
  }, [user, organization, isLoading, router]);

  return {
    shouldRedirect: !isLoading && user && (
      !organization || 
      !organization.onboarding_completed || 
      organization.onboarding_step === 0
    ),
    redirectPath: !organization 
      ? '/onboarding'
      : !organization.onboarding_completed 
        ? organization.onboarding_step === 0 
          ? '/onboarding' 
          : `/org/${organization.slug}/setup`
        : `/org/${organization.slug}`
  };
}

/**
 * Utility function para determinar la ruta de redirección
 * después del login basado en el estado del onboarding
 */
export function getPostLoginRedirect(organization?: OrganizationData | null): string {
  // Sin organización = onboarding inicial
  if (!organization) {
    return '/onboarding';
  }

  // Onboarding no completado
  if (!organization.onboarding_completed) {
    // Si está en step 0, onboarding principal
    if (organization.onboarding_step === 0) {
      return '/onboarding';
    }
    
    // Si completó onboarding básico pero no datos, setup
    return `/org/${organization.slug}/setup`;
  }

  // Todo completado, dashboard principal
  return `/org/${organization.slug}`;
}

/**
 * Hook para verificar si una ruta requiere onboarding completado
 */
export function useRequireOnboarding(requiredStep: number = 1) {
  const router = useRouter();

  const checkOnboardingAccess = (organization?: OrganizationData | null) => {
    if (!organization) {
      router.push('/onboarding');
      return false;
    }

    if (!organization.onboarding_completed || organization.onboarding_step < requiredStep) {
      router.push(getPostLoginRedirect(organization));
      return false;
    }

    return true;
  };

  return { checkOnboardingAccess };
}