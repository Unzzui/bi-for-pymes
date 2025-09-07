import Link from 'next/link';
import { BarChart3 } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-muted/20 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Logo */}
        <div className="flex justify-center">
          <Link href="/" className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-primary rounded-lg flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">
              DataQuality BI
            </span>
          </Link>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-background py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {children}
        </div>
      </div>

      {/* Footer Links */}
      <div className="mt-8 text-center">
        <div className="flex justify-center space-x-6 text-sm text-muted-foreground">
          <Link 
            href="/help" 
            className="hover:text-foreground transition-colors"
          >
            Ayuda
          </Link>
          <Link 
            href="/privacy" 
            className="hover:text-foreground transition-colors"
          >
            Privacidad
          </Link>
          <Link 
            href="/terms" 
            className="hover:text-foreground transition-colors"
          >
            Términos
          </Link>
        </div>
      </div>
    </div>
  );
}