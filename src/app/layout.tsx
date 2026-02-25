
'use client';

import './globals.css';
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { LanguageProvider } from "@/context/language-context";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { Toaster } from "@/components/ui/toaster";
import { useUser, useDoc, useFirestore } from "@/firebase";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { doc } from "firebase/firestore";

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const pathname = usePathname();
  const router = useRouter();

  const userProfileRef = useMemo(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, isUserLoading, pathname, router]);

  // Protección de rutas basada en roles (RBAC)
  useEffect(() => {
    if (user && profile && pathname !== '/login') {
      const role = profile.role || 'WAITER';
      
      // Mapeo simple de rutas restringidas
      const restrictions: Record<string, string[]> = {
        '/settings/users': ['ADMIN', 'SUPPORT'],
        '/settings': ['ADMIN', 'SUPPORT'],
        '/reports': ['ADMIN', 'SUPPORT', 'FINANCE'],
        '/inventory': ['ADMIN', 'SUPPORT', 'INVENTORY'],
        '/fiscal-control': ['ADMIN', 'SUPPORT', 'CASHIER', 'FINANCE'],
        '/invoices': ['ADMIN', 'SUPPORT', 'CASHIER', 'FINANCE'],
      };

      const allowedRoles = restrictions[pathname];
      if (allowedRoles && !allowedRoles.includes(role)) {
        // Redirigir al dashboard si no tiene permiso
        if (pathname !== '/') router.push('/');
      }
    }
  }, [user, profile, pathname, router]);

  if (isUserLoading || (user && isProfileLoading)) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center gap-6 bg-white">
        <div className="relative h-20 w-20">
          <div className="absolute inset-0 rounded-full border-4 border-primary/10" />
          <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin" />
        </div>
        <div className="text-center space-y-2">
          <span className="font-michroma text-xl font-black text-slate-900 tracking-tighter uppercase">Aurora OS</span>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Sincronizando Autoridad...</p>
        </div>
      </div>
    );
  }

  if (!user && pathname !== '/login') {
    return null;
  }

  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/30">
        <AppSidebar />
        <main className="flex-1 overflow-auto relative">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Michroma&family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <FirebaseClientProvider>
          <LanguageProvider>
            <AuthWrapper>
              {children}
            </AuthWrapper>
          </LanguageProvider>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
