'use client';

import { useState } from 'react';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/language-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Utensils, LogIn, AlertCircle, ShieldAlert, Info, HelpCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
  const { t } = useLanguage();
  const auth = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [debugEmail, setDebugEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);
    setDebugEmail(null);

    // Sanitización robusta para evitar auth/invalid-email
    // 1. Minúsculas
    // 2. Eliminar espacios al inicio/final
    // 3. Reemplazar cualquier caracter no alfanumérico por un punto
    // 4. Colapsar múltiples puntos en uno solo
    // 5. Eliminar puntos al inicio o al final
    const sanitizedUsername = username
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '.')
      .replace(/\.+/g, '.')
      .replace(/^\.|\.$/g, '');

    if (!sanitizedUsername) {
      setError("El nombre de usuario no es válido.");
      setLoading(false);
      return;
    }

    const internalEmail = `${sanitizedUsername}@aurora.internal`;
    
    try {
      await signInWithEmailAndPassword(auth, internalEmail, password);
      router.push('/');
    } catch (err: any) {
      console.error('Login Error:', err.code);
      setDebugEmail(internalEmail);
      
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError("Usuario o contraseña incorrectos.");
      } else if (err.code === 'auth/invalid-email') {
        setError("El formato del usuario técnico generado es inválido. Intenta usar solo letras y números.");
      } else {
        setError(t.login.error || "Ocurrió un error inesperado al intentar acceder.");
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
              {t.login.title}
            </CardTitle>
            <CardDescription>
              {t.login.subtitle}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="space-y-3">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error de Acceso</AlertTitle>
                  <AlertDescription className="text-xs">{error}</AlertDescription>
                </Alert>
                
                <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg text-[11px] text-orange-900 leading-relaxed animate-in fade-in zoom-in duration-300">
                  <div className="flex items-center gap-2 mb-1 font-bold">
                    <HelpCircle className="h-3 w-3" />
                    ¿Cómo solucionarlo?
                  </div>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Verifica que el usuario <strong>{debugEmail}</strong> exista en la sección "Authentication" de tu Consola de Firebase.</li>
                    <li>Asegúrate de haber habilitado el método "Correo/Contraseña" en Firebase.</li>
                    <li>Si el email arriba parece incorrecto, usa un nombre de usuario más simple.</li>
                  </ol>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="username">{t.login.username}</Label>
              <Input 
                id="username" 
                placeholder="ej: juan.perez" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t.login.password}</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            <Button 
              type="submit"
              className="w-full h-12 text-lg font-bold mt-2 shadow-lg" 
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white" />
                  <span>Verificando...</span>
                </div>
              ) : (
                <><LogIn className="mr-2 h-5 w-5" /> {t.login.button}</>
              )}
            </Button>
          </form>

          <div className="mt-8 space-y-4 border-t pt-6">
            <div className="flex items-start gap-3 p-3 bg-blue-50/50 rounded-lg">
              <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-[10px] text-blue-800 leading-relaxed">
                <strong>Nota técnica:</strong> El sistema usa un dominio interno (@aurora.internal) para permitir accesos por nombre de usuario sin requerir emails reales.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
