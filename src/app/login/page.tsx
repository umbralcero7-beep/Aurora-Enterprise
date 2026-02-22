
'use client';

import { useState } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LogIn, AlertCircle, ShieldCheck, Zap, Mail, Lock, UserPlus, ArrowLeft, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from "@/hooks/use-toast";
import { Logo } from '@/components/ui/logo';

export default function LoginPage() {
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);

    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push('/');
    } catch (err: any) {
      console.error("Firebase Auth Error:", err.code, err.message);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError("Credenciales incorrectas. Verifica tu correo y contraseña.");
      } else if (err.code === 'auth/network-request-failed') {
        setError("Error de red: No se pudo conectar al servidor de autenticación.");
      } else if (err.code === 'auth/too-many-requests') {
        setError("Demasiados intentos fallidos. Tu cuenta ha sido bloqueada temporalmente.");
      } else if (err.code === 'auth/invalid-api-key') {
        setError("Error de configuración: La clave de API es inválida o no tiene permisos de Auth.");
      } else {
        setError(`Error de acceso (${err.code}): Intenta de nuevo o contacta a soporte.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;
    setLoading(true);
    setError(null);

    try {
      const emailLower = email.toLowerCase().trim();
      const userDoc = await getDoc(doc(db, 'users', emailLower));
      const isSuperUser = emailLower === 'umbralcero7@gmail.com';

      if (!userDoc.exists() && !isSuperUser) {
        setError("Este correo no ha sido autorizado en el sistema. Contacta a tu administrador.");
        setLoading(false);
        return;
      }

      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({
        title: "Acceso Activado",
        description: "Tu cuenta ha sido creada y verificada con éxito.",
      });
      router.push('/');
    } catch (err: any) {
      console.error("Registration Error:", err.code);
      if (err.code === 'auth/email-already-in-use') {
        setError("Este correo ya tiene una cuenta activa. Intenta iniciar sesión.");
      } else if (err.code === 'auth/weak-password') {
        setError("La contraseña debe tener al menos 6 caracteres.");
      } else {
        setError(`Error al registrarse: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!auth || !email) {
      toast({
        variant: "destructive",
        title: "Correo requerido",
        description: "Ingresa tu email para enviarte el enlace de recuperación.",
      });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
      toast({
        title: "Correo enviado",
        description: "Revisa tu bandeja de entrada para restablecer tu contraseña.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error de Recuperación",
        description: `No se pudo enviar el correo: ${err.message}`,
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-body">
      <Card className="w-full max-w-md shadow-2xl border-primary/10 rounded-3xl overflow-hidden bg-white">
        <div className="bg-primary p-12 text-center space-y-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
          <div className="mx-auto flex justify-center">
            <Logo className="scale-125" />
          </div>
          <CardDescription className="text-white/60 font-black text-[10px] uppercase tracking-[0.4em] pt-4">
            AURORA HÍBRIDO • ERP + CRM
          </CardDescription>
        </div>
        
        <CardContent className="p-8 space-y-6">
          {error && (
            <Alert variant="destructive" className="rounded-2xl mb-2">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="font-bold">Error de Acceso</AlertTitle>
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          {!showRegister ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Correo Electrónico</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="email" 
                    placeholder="ejemplo@gmail.com" 
                    className="pl-10 h-12 rounded-xl border-primary/10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Contraseña</Label>
                  <button 
                    type="button" 
                    onClick={handleForgotPassword}
                    className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-10 h-12 rounded-xl border-primary/10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2 py-2">
                <Checkbox 
                  id="remember" 
                  checked={rememberMe} 
                  onCheckedChange={(checked) => setRememberMe(!!checked)}
                  className="rounded-md"
                />
                <label htmlFor="remember" className="text-xs font-bold text-muted-foreground cursor-pointer">
                  Mantener sesión iniciada
                </label>
              </div>

              <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/90 rounded-xl font-black uppercase tracking-widest shadow-lg transition-all active:scale-95" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5 mr-2" />}
                Entrar al Sistema
              </Button>

              <div className="text-center pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowRegister(true)}
                  className="text-[10px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
                >
                  ¿Primer acceso? Crear mi contraseña de empleado
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4 animate-in fade-in slide-in-from-right-4">
              <div className="flex items-center gap-2 mb-4">
                <Button variant="ghost" size="icon" onClick={() => setShowRegister(false)} className="rounded-full">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-black uppercase tracking-widest text-xs text-primary">Registro de Personal Autorizado</h3>
              </div>
              
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Correo Corporativo / Gmail</Label>
                <Input 
                  type="email" 
                  placeholder="Ingresa tu correo de trabajo" 
                  className="h-12 rounded-xl border-primary/10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Nueva Contraseña</Label>
                <Input 
                  type="password" 
                  placeholder="Mínimo 6 caracteres" 
                  className="h-12 rounded-xl border-primary/10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full h-14 bg-secondary hover:bg-secondary/90 rounded-xl font-black uppercase tracking-widest shadow-lg transition-all active:scale-95" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <UserPlus className="h-5 w-5 mr-2" />}
                Activar mi Acceso
              </Button>
              <p className="text-[9px] text-center text-muted-foreground font-bold italic">
                El registro solo funcionará si tu administrador ya te dio de alta en el ERP.
              </p>
            </form>
          )}

          <div className="pt-6 border-t border-dashed">
            <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-2xl border border-primary/10 shadow-inner">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-[10px] text-primary/80 leading-relaxed font-bold italic">
                <strong>Umbral Cero Control:</strong> Solo el personal autorizado puede operar Aurora. Cada acción queda registrada para auditoría del ERP.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
