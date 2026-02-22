
'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Utensils, LogIn, AlertCircle, ShieldCheck, Globe, BrainCircuit, Zap, Mail, Lock, UserPlus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentDomain, setCurrentDomain] = useState('');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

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
      await setPersistence(auth, browserLocalPersistence);
      await signInWithPopup(auth, provider);
      router.push('/');
    } catch (err: any) {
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

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);

    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/');
    } catch (err: any) {
      console.error('Email Login Error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError("Credenciales incorrectas. Verifica tu correo y contraseña.");
      } else {
        setError("Error al iniciar sesión. Intenta de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      toast({
        title: "Cuenta creada",
        description: "Tu cuenta ha sido creada. Si tu correo fue pre-autorizado, podrás entrar.",
      });
      router.push('/');
    } catch (err: any) {
      console.error('Register Error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError("Este correo ya está registrado.");
      } else if (err.code === 'auth/weak-password') {
        setError("La contraseña es muy débil. Usa al menos 6 caracteres.");
      } else {
        setError("Error al registrarse. Intenta de nuevo.");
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
        description: "Ingresa tu correo electrónico para enviarte el enlace de recuperación.",
      });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: "Correo enviado",
        description: "Revisa tu bandeja de entrada para restablecer tu contraseña.",
      });
    } catch (err: any) {
      console.error('Reset Error:', err);
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo enviar el correo de recuperación.",
      });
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
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8 h-12 p-1 bg-muted rounded-xl">
              <TabsTrigger value="login" className="font-bold uppercase text-[10px] tracking-widest">Iniciar Sesión</TabsTrigger>
              <TabsTrigger value="register" className="font-bold uppercase text-[10px] tracking-widest">Registrarse</TabsTrigger>
            </TabsList>

            {error === "unauthorized-domain" && (
              <Alert variant="destructive" className="bg-destructive/5 border-destructive/20 text-destructive rounded-2xl mb-6">
                <Globe className="h-4 w-4" />
                <AlertTitle className="font-black text-xs uppercase tracking-widest">Dominio no Autorizado</AlertTitle>
                <AlertDescription className="space-y-3 mt-2 text-[10px] font-bold">
                  <p>Firebase requiere que autorices este dominio:</p>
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
            )}

            {error && error !== "unauthorized-domain" && (
              <Alert variant="destructive" className="rounded-2xl mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="font-bold">Error</AlertTitle>
                <AlertDescription className="text-xs">{error}</AlertDescription>
              </Alert>
            )}

            <TabsContent value="login">
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Correo Electrónico</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      type="email" 
                      placeholder="nombre@gmail.com" 
                      className="pl-10 h-12 rounded-xl"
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
                      className="pl-10 h-12 rounded-xl"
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
                  />
                  <label htmlFor="remember" className="text-xs font-bold text-muted-foreground cursor-pointer">
                    Mantener sesión iniciada
                  </label>
                </div>

                <Button type="submit" className="w-full h-14 bg-primary hover:bg-primary/90 rounded-xl font-black uppercase tracking-widest shadow-lg" disabled={loading}>
                  {loading ? <Zap className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5 mr-2" />}
                  Entrar al Sistema
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Correo para Autorizar</Label>
                  <Input 
                    type="email" 
                    placeholder="nombre@gmail.com" 
                    className="h-12 rounded-xl"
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
                    className="h-12 rounded-xl"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full h-14 bg-secondary hover:bg-secondary/90 rounded-xl font-black uppercase tracking-widest shadow-lg" disabled={loading}>
                  {loading ? <Zap className="h-5 w-5 animate-spin" /> : <UserPlus className="h-5 w-5 mr-2" />}
                  Crear Mi Cuenta
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-dashed" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-4 font-black text-muted-foreground tracking-widest">O entrar con</span>
            </div>
          </div>

          <Button 
            onClick={handleGoogleLogin}
            className="w-full h-14 text-sm font-black uppercase tracking-widest shadow-xl flex items-center justify-center gap-4 bg-white text-slate-900 hover:bg-slate-50 border-2 border-slate-100 rounded-xl transition-all active:scale-95"
            disabled={loading}
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Cuenta de Google
          </Button>

          <div className="pt-6 border-t border-dashed">
            <div className="flex items-start gap-4 p-5 bg-primary/5 rounded-2xl border border-primary/10 shadow-inner">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div className="text-[10px] text-primary/80 leading-relaxed font-bold italic">
                <strong>Acceso Blindado:</strong> Solo el personal autorizado puede entrar. Si creas una cuenta con un correo no autorizado, Cero bloqueará tu acceso hasta que un administrador te habilite.
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
