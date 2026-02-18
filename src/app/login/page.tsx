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
import { Utensils, LogIn, AlertCircle, ShieldAlert, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
  const { t } = useLanguage();
  const auth = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);

    try {
      // Transformamos el username exactamente igual que en la creación:
      // minúsculas, sin espacios al inicio/final y reemplazando espacios internos por puntos.
      const sanitizedUsername = username.toLowerCase().trim().replace(/\s+/g, '.');
      const internalEmail = `${sanitizedUsername}@aurora.internal`;
      
      await signInWithEmailAndPassword(auth, internalEmail, password);
      router.push('/');
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError("Usuario o contraseña incorrectos. Verifica que el usuario haya sido activado en la Consola de Firebase con el dominio @aurora.internal.");
      } else if (err.code === 'auth/invalid-email') {
        setError("El nombre de usuario tiene un formato no permitido.");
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
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error de Acceso</AlertTitle>
                <AlertDescription className="text-xs">{error}</AlertDescription>
              </Alert>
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
              className="w-full h-12 text-lg font-bold mt-2" 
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

          <div className="mt-8 space-y-4">
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg flex gap-3">
              <Info className="h-5 w-5 text-blue-600 shrink-0" />
              <div className="text-xs text-blue-800 leading-relaxed">
                <strong>¿No puedes entrar?</strong> El administrador debe crear tu usuario primero en la app y luego activarlo en la consola de soporte.
              </div>
            </div>

            <div className="p-4 bg-orange-50 border border-orange-100 rounded-lg flex gap-3">
              <ShieldAlert className="h-5 w-5 text-orange-600 shrink-0" />
              <div className="text-xs text-orange-800 leading-relaxed">
                <strong>Nota para Administrador:</strong> Asegúrate de haber habilitado "Correo/Contraseña" en Firebase Console &gt; Authentication.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
