'use client';

import React, { useEffect, useState } from 'react';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { LanguageProvider } from "@/context/language-context";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { Toaster } from "@/components/ui/toaster";
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { usePathname, useRouter } from "next/navigation";
import { doc } from "firebase/firestore";
import { WifiOff, Loader2, Menu, UserCircle } from "lucide-react";
import { Logo } from '@/components/ui/logo';

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const pathname = usePathname();
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsMounted(true);
    if (typeof navigator !== 'undefined') {
      setIsOnline(navigator.onLine);
      const handleStatus = () => setIsOnline(navigator.onLine);
      window.addEventListener('online', handleStatus);
      window.addEventListener('offline', handleStatus);
      return () => {
        window.removeEventListener('online', handleStatus);
        window.removeEventListener('offline', handleStatus);
      };
    }
  }, []);

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userProfileRef);

  useEffect(() => {
    if (isMounted && !isUserLoading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, isUserLoading, pathname, router, isMounted]);

  useEffect(() => {
    if (isMounted && user && pathname === '/') {
      if (isSuperUser) {
        router.push('/reports');
        return;
      }
      
      if (profile) {
        const role = profile.role || 'WAITER';
        const landingPages: Record<string, string> = {
          'WAITER': '/pos?tab=menu',
          'INVENTORY': '/inventory',
          'CHEF': '/orders',
          'RECEPTIONIST': '/deliveries',
          'FINANCE': '/fiscal-control',
          'CASHIER': '/pos?tab=billing',
          'ADMIN': '/reports',
          'SUPPORT': '/reports'
        };
        const target = landingPages[role] || '/pos';
        router.push(target);
      } else {
        // Redirección de seguridad si el perfil no carga rápido
        router.push('/pos');
      }
    }
  }, [user, profile, pathname, router, isMounted, isSuperUser]);

  if (!isMounted) return null;

  if (isUserLoading || (user && !isSuperUser && isProfileLoading && !profile)) {
    return (
      <div className="h-svh w-full flex flex-col items-center justify-center gap-6 bg-white overflow-hidden">
        <div className="relative h-20 w-20">
          <div className="absolute inset-0 rounded-full border-4 border-primary/10" />
          <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin" />
        </div>
        <div className="text-center space-y-2 px-6">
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
      <div className="flex min-h-svh w-full bg-slate-50/30 overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-x-hidden overflow-y-auto relative flex flex-col">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between px-6 h-16 bg-white border-b border-slate-100 shrink-0 z-40 sticky top-0">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center">
                <Menu className="h-5 w-5 text-slate-600" />
              </SidebarTrigger>
              <Logo iconOnly className="scale-75" />
            </div>
            <button onClick={() => router.push('/settings/profile')} className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center">
              <UserCircle className="h-5 w-5 text-slate-400" />
            </button>
          </div>

          {!isOnline && (
            <div className="bg-orange-500 text-white px-4 md:px-10 py-3 flex items-center justify-between animate-in slide-in-from-top duration-500 sticky top-16 lg:top-0 z-50 shadow-lg">
              <div className="flex items-center gap-4">
                <WifiOff className="h-4 w-4 md:h-5 md:w-5 animate-pulse" />
                <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em]">Modo Offline Activo • Resguardo Local</span>
              </div>
            </div>
          )}
          <div className="flex-1 w-full max-w-[1600px] mx-auto p-0 md:p-0">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
      <LanguageProvider>
        <AuthWrapper>
          {children}
        </AuthWrapper>
      </LanguageProvider>
      <Toaster />
    </FirebaseClientProvider>
  );
}
