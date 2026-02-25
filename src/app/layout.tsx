
'use client';

import './globals.css';
import { Roboto } from 'next/font/google';
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { LanguageProvider } from "@/context/language-context";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { Toaster } from "@/components/ui/toaster";
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { doc } from "firebase/firestore";
import { AIChatButton } from "@/components/inventory/ai-chat-button";

const roboto = Roboto({
  weight: ['100', '300', '400', '500', '700', '900'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto',
});

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const pathname = usePathname();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, isUserLoading, pathname, router]);

  useEffect(() => {
    if (user && pathname !== '/login') {
      const emailLower = user.email?.toLowerCase();
      const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';
      
      if (!isProfileLoading && !profile && !isSuperUser) {
        router.push('/login');
        return;
      }

      if (profile || isSuperUser) {
        const role = profile?.role || (isSuperUser ? 'SUPPORT' : 'WAITER');
        
        const restrictions: Record<string, string[]> = {
          '/settings/users': ['ADMIN', 'SUPPORT'],
          '/settings': ['ADMIN', 'SUPPORT'],
          '/marketplace': ['ADMIN', 'SUPPORT'],
          '/reports': ['ADMIN', 'SUPPORT', 'FINANCE'],
          '/inventory': ['ADMIN', 'SUPPORT', 'INVENTORY'],
          '/deliveries': ['ADMIN', 'SUPPORT', 'RECEPTIONIST'],
          '/fiscal-control': ['ADMIN', 'SUPPORT', 'CASHIER', 'FINANCE'],
          '/invoices': ['ADMIN', 'SUPPORT', 'CASHIER', 'FINANCE'],
          '/orders': ['ADMIN', 'SUPPORT', 'WAITER'],
          '/pos': ['ADMIN', 'SUPPORT', 'WAITER', 'CASHIER', 'RECEPTIONIST'],
          '/menu': ['ADMIN', 'SUPPORT', 'WAITER', 'CASHIER', 'RECEPTIONIST', 'FINANCE', 'INVENTORY'],
        };

        const allowedRoles = restrictions[pathname];
        if (allowedRoles && !allowedRoles.includes(role) && role !== 'SUPPORT') {
          if (pathname !== '/') router.push('/');
        }
      }
    }
  }, [user, profile, isProfileLoading, pathname, router]);

  if (!isMounted) return null;

  if (isUserLoading || (user && isProfileLoading && !profile)) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center gap-6 bg-white">
        <div className="relative h-20 w-20">
          <div className="absolute inset-0 rounded-full border-4 border-primary/10" />
          <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin" />
        </div>
        <div className="text-center space-y-2">
          <span className="text-xl font-bold text-slate-900 tracking-tighter uppercase font-body">Aurora OS</span>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Sincronizando Autoridad...</p>
        </div>
      </div>
    );
  }

  if (!user && pathname !== '/login') return null;
  if (pathname === '/login') return <>{children}</>;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/30">
        <AppSidebar />
        <main className="flex-1 overflow-auto relative">
          {children}
          <AIChatButton />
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
    <html lang="es" className={roboto.variable} suppressHydrationWarning>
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
