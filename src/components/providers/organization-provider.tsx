'use client';

import React, { createContext, useContext } from 'react';

interface Organization {
  id: string;
  slug: string;
  name: string;
  logo?: string;
  theme: {
    primary: string;
    secondary: string;
    accent: string;
  };
  settings: {
    features: string[];
    plan: string;
  };
}

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user' | 'viewer';
  organizations: string[];
}

interface OrganizationContextValue {
  organization: Organization;
  user: User;
}

const OrganizationContext = createContext<OrganizationContextValue | null>(null);

interface OrganizationProviderProps {
  children: React.ReactNode;
  organization: Organization;
  user: User;
}

export function OrganizationProvider({
  children,
  organization,
  user,
}: OrganizationProviderProps) {
  // Apply organization theme to CSS variables
  React.useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', organization.theme.primary);
    root.style.setProperty('--color-secondary', organization.theme.secondary);
    root.style.setProperty('--color-accent', organization.theme.accent);
  }, [organization.theme]);

  return (
    <OrganizationContext.Provider value={{ organization, user }}>
      {children}
    </OrganizationContext.Provider>
  );
}

export function useOrganization() {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error('useOrganization must be used within an OrganizationProvider');
  }
  return context;
}