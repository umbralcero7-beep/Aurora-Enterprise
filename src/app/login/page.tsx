
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Utensils, LogIn, AlertCircle, ShieldCheck, Globe } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md shadow-2xl border-primary/10">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto bg-primary p-3 rounded-2xl w-fit">
            <Utensils className="h-8 w-8 text-primary-foreground" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl font-headline font-bold text-primary">
              Aurora POS
            </CardTitle>
            <CardDescription>
              Accede al sistema usando tu cuenta de Gmail.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {error === "unauthorized-domain" ? (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
              <Globe className="h-4 w-4" />
              <AlertTitle className="font-bold">Dominio no Autorizado</AlertTitle>
              <AlertDescription className="space-y-3 mt-2 text-xs">
                <p>Firebase no permite el login desde este dominio todavía.</p>
                <div className="p-2 bg-background/50 rounded border border-destructive/20 font-mono break-all select-all">
                  {currentDomain}
                </div>
                <p className="font-bold">Instrucciones:</p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Ve a la <b>Consola de Firebase</b>.</li>
                  <li>Sección <b>Authentication</b> &gt; <b>Settings</b>.</li>
                  <li>Busca <b>Authorized domains</b>.</li>
                  <li>Haz clic en <b>Add domain</b> y pega el dominio de arriba.</li>
                </ol>
              </AlertDescription>
            </Alert>
          ) : error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error de Acceso</AlertTitle>
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          <Button 
            onClick={handleGoogleLogin}
            className="w-full h-14 text-lg font-bold shadow-lg flex items-center justify-center gap-3 bg-white text-black hover:bg-gray-50 border border-gray-200"
            disabled={loading}
          >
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
            {loading ? "Iniciando..." : "Continuar con Google"}
          </Button>

          <div className="pt-6 border-t">
            <div className="flex items-start gap-3 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
              <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-[10px] text-blue-800 leading-relaxed">
                <strong>Importante:</strong> Tu administrador debe haber autorizado tu email de Gmail en el sistema para permitirte el acceso.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
