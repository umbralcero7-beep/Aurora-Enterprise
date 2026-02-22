'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Utensils, LogIn, AlertCircle, ShieldCheck, Globe, BrainCircuit, Zap } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentDomain, setCurrentDomain] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentDomain(window.location.hostname);
    }
  }, []);

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    setError(null);

    const provider = new GoogleAuthProvider();
    
    try {
      await signInWithPopup(auth, provider);
      router.push('/');
    } catch (err: any) {
      // Don't show error if user just closed the popup
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        setLoading(false);
        return;
      }

      console.error('Login Error:', err);
      if (err.code === 'auth/unauthorized-domain') {
        setError("unauthorized-domain");
      } else {
        setError("No se pudo iniciar sesión con Google. Intenta de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md shadow-2xl border-primary/10 rounded-3xl overflow-hidden bg-white">
        <div className="bg-primary p-8 text-center space-y-4">
          <div className="mx-auto bg-white/10 p-4 rounded-2xl w-fit backdrop-blur-sm border border-white/20">
            <Utensils className="h-10 w-10 text-white" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-black tracking-tighter text-white uppercase italic">
              AURORA <span className="text-secondary font-black">HÍBRIDO</span>
            </CardTitle>
            <CardDescription className="text-white/70 font-bold text-xs uppercase tracking-widest">
              ERP + CRM + IA Cero
            </CardDescription>
          </div>
        </div>
        
        <CardContent className="p-8 space-y-6">
          <div className="bg-secondary/10 p-4 rounded-2xl border border-secondary/20 flex items-center gap-3">
            <BrainCircuit className="h-5 w-5 text-secondary animate-pulse" />
            <p className="text-[10px] font-black uppercase text-secondary tracking-tighter leading-tight">
              Cero está listo para analizar tu rentabilidad operativa y lealtad de clientes.
            </p>
          </div>

          {error === "unauthorized-domain" ? (
            <Alert variant="destructive" className="bg-destructive/5 border-destructive/20 text-destructive rounded-2xl">
              <Globe className="h-4 w-4" />
              <AlertTitle className="font-black text-xs uppercase tracking-widest">Dominio no Autorizado</AlertTitle>
              <AlertDescription className="space-y-3 mt-2 text-[10px] font-bold">
                <p>Firebase requiere que autorices este dominio para permitir el login de Google:</p>
                <div className="p-2 bg-white rounded border border-destructive/20 font-mono break-all select-all text-destructive">
                  {currentDomain}
                </div>
                <div className="space-y-1">
                  <p>1. Ve a Consola de Firebase &gt; Authentication.</p>
                  <p>2. Settings &gt; Authorized domains.</p>
                  <p>3. Agrega el dominio de arriba.</p>
                </div>
              </AlertDescription>
            </Alert>
          ) : error && (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="font-bold">Error de Acceso</AlertTitle>
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          <Button 
            onClick={handleGoogleLogin}
            className="w-full h-16 text-sm font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-4 bg-white text-slate-900 hover:bg-slate-50 border-2 border-slate-100 rounded-2xl transition-all active:scale-95"
            disabled={loading}
          >
            {loading ? (
              <Zap className="h-5 w-5 animate-spin text-secondary" />
            ) : (
              <svg className="h-6 w-6" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            {loading ? "Iniciando Sistemas..." : "Identificarse con Google"}
          </Button>

          <div className="pt-6 border-t border-dashed">
            <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-2xl border border-primary/10 shadow-inner">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-[10px] text-primary/80 leading-relaxed font-bold italic">
                <strong>Acceso Blindado:</strong> Solo el personal autorizado con una cuenta de Gmail válida puede acceder al núcleo estratégico Aurora.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}