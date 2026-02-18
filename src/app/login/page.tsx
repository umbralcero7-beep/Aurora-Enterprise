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
import { Utensils, LogIn, AlertCircle, Info, HelpCircle, ShieldAlert } from 'lucide-react';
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

    // Sanitización para asegurar formato de email técnico válido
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
        setError("Formato de usuario técnico inválido.");
      } else if (err.code === 'auth/operation-not-allowed') {
        setError("El método de Correo/Contraseña no está habilitado en Firebase.");
      } else {
        setError(t.login.error || "Ocurrió un error inesperado al acceder.");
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
                
                {debugEmail && (
                  <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg text-[11px] text-orange-900 leading-relaxed animate-in fade-in zoom-in duration-300">
                    <div className="flex items-center gap-2 mb-1 font-bold">
                      <HelpCircle className="h-3 w-3" />
                      ¿Cómo solucionarlo?
                    </div>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>Verifica que el usuario <strong>{debugEmail}</strong> exista en la sección "Authentication" de tu Consola de Firebase.</li>
                      <li>Asegúrate de haber habilitado "Correo/Contraseña" en los Sign-in methods de Firebase.</li>
                      <li>La contraseña debe coincidir exactamente con la que pusiste en la consola.</li>
                    </ol>
                  </div>
                )}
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
            <div className="flex items-start gap-3 p-3 bg-blue-50/50 rounded-lg border border-blue-100">
              <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-[10px] text-blue-800 leading-relaxed">
                <strong>Nota técnica:</strong> Si eres administrador, recuerda que para que un usuario nuevo funcione, debes realizar el <strong>Paso 1</strong> (en el panel de Usuarios) y el <strong>Paso 2</strong> (en la Consola de Firebase).
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}