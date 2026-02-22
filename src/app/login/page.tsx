'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Utensils, LogIn, AlertCircle, ShieldCheck, Zap, Mail, Lock, UserPlus } from 'lucide-react';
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

  // Form states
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

            {error && (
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
