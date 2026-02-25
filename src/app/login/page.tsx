
'use client';

import { useState } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { 
  AlertCircle, 
  Loader2, 
  ChevronDown,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from '@/context/language-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export default function LoginPage() {
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { language, setLanguage, t } = useLanguage();
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [keepSession, setKeepSession] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);

    try {
      // Establecer persistencia según la elección del usuario
      await setPersistence(
        auth, 
        keepSession ? browserLocalPersistence : browserSessionPersistence
      );
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.push('/');
    } catch (err: any) {
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError(language === 'es' 
          ? "Credenciales no válidas. Asegúrate de que tu cuenta esté registrada e intenta de nuevo." 
          : "Invalid credentials. Please make sure your account is registered and try again.");
      } else {
        setError(language === 'es' ? "Error de conexión. Intenta más tarde." : "Connection error. Try again later.");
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
      const userDocRef = doc(db, 'users', emailLower);
      const userDoc = await getDoc(userDocRef);

      const isSuperUser = emailLower === 'umbralcero7@gmail.com';

      if (!userDoc.exists() && !isSuperUser) {
        setError(language === 'es' ? "Este correo no está en la lista blanca de Aurora." : "This email is not in Aurora's whitelist.");
        setLoading(false);
        return;
      }

      await setPersistence(
        auth, 
        keepSession ? browserLocalPersistence : browserSessionPersistence
      );
      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({ 
        title: language === 'es' ? "Acceso Concedido" : "Access Granted", 
        description: language === 'es' ? "Bienvenido a Aurora." : "Welcome to Aurora." 
      });
      router.push('/');
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError(language === 'es' ? "Este correo ya está registrado. Intenta iniciar sesión." : "This email is already in use. Try signing in.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#050b1a] relative overflow-hidden font-body selection:bg-emerald-500/30">
      {/* Aurora Boreal Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[#020617]" />
        <div className="absolute -top-[20%] -left-[10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.12)_0%,transparent_50%)] animate-pulse" />
        <div className="absolute top-[10%] left-[-20%] w-[140%] h-[140%] bg-[conic-gradient(from_230deg_at_50%_50%,transparent_0%,rgba(139,92,246,0.08)_20%,transparent_40%)] blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[100%] h-[100%] bg-[radial-gradient(circle_at_70%_70%,rgba(16,185,129,0.08)_0%,transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      </div>

      <div className="relative z-10 w-full max-w-[420px] px-6 flex flex-col items-center">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="h-24 w-24 bg-white/10 backdrop-blur-2xl rounded-[2.5rem] flex items-center justify-center mb-6 shadow-[0_0_60px_rgba(16,185,129,0.15)] border border-white/20">
             <svg viewBox="0 0 24 24" fill="none" className="w-14 h-14 text-emerald-400">
              <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z" fill="currentColor" />
            </svg>
          </div>
          <h1 className="text-5xl font-michroma text-white tracking-[0.2em] uppercase italic drop-shadow-2xl">
            Aurora
          </h1>
        </div>

        {/* Login Card */}
        <div className="w-full bg-white/[0.02] border border-white/10 rounded-[2.5rem] p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.6)] backdrop-blur-3xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          
          <h2 className="text-xl font-black text-white text-center mb-8 tracking-tight relative z-10">
            {showRegister 
              ? (language === 'es' ? 'Crear Perfil' : 'Create Profile') 
              : (language === 'es' ? 'Iniciar Sesión' : 'Sign In')}
          </h2>

          {error && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-200 mb-6 py-3 rounded-2xl relative z-10 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs font-medium leading-relaxed">{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={showRegister ? handleRegister : handleEmailLogin} className="space-y-6 relative z-10">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-emerald-400/50 ml-2">Email</Label>
              <Input 
                type="email" 
                placeholder="usuario@dominio.com" 
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 rounded-xl focus:ring-emerald-500/40 focus:border-emerald-500/40 transition-all px-5"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase tracking-widest text-emerald-400/50 ml-2">Contraseña</Label>
              <Input 
                type="password" 
                placeholder="••••••••"
                className="h-12 bg-white/5 border-white/10 text-white placeholder:text-white/20 rounded-xl focus:ring-emerald-500/40 focus:border-emerald-500/40 transition-all px-5"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center space-x-3 px-2">
              <Switch 
                id="keep-session" 
                checked={keepSession} 
                onCheckedChange={setKeepSession}
                className="data-[state=checked]:bg-emerald-500"
              />
              <Label htmlFor="keep-session" className="text-[10px] text-white/50 font-black uppercase tracking-widest cursor-pointer hover:text-white/70 transition-colors">
                {t.login.keepSession}
              </Label>
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl shadow-emerald-900/10 active:scale-95" 
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                showRegister 
                  ? (language === 'es' ? "Registrarse" : "Sign Up") 
                  : (language === 'es' ? "Cruzar el Umbral" : "Sign In")
              )}
            </Button>

            <div className="flex flex-col gap-3">
              <Button 
                type="button"
                variant="outline" 
                className="w-full h-11 bg-white/5 border-white/5 text-white/50 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
              >
                {t.login.corporateAccess}
              </Button>
            </div>

            <div className="flex justify-between items-center mt-4 pt-4 border-t border-white/5">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 px-3 bg-white/5 hover:bg-white/10 text-white/40 text-[9px] border border-white/5 rounded-lg font-black uppercase tracking-widest">
                    <Globe className="mr-2 h-3 w-3" />
                    {language === 'es' ? 'Español' : 'English'}
                    <ChevronDown className="ml-1.5 h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-[#0f172a] border-white/10 text-white rounded-xl shadow-2xl p-1 min-w-[120px]">
                  <DropdownMenuItem onClick={() => setLanguage('es')} className="rounded-lg font-bold text-xs px-3 py-2 cursor-pointer">Español</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLanguage('en')} className="rounded-lg font-bold text-xs px-3 py-2 cursor-pointer">English</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <button 
                type="button" 
                onClick={() => setShowRegister(!showRegister)}
                className="text-[9px] font-black text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-widest"
              >
                {showRegister ? (language === 'es' ? 'Ya tengo cuenta' : 'Already registered') : (language === 'es' ? 'Crear Perfil' : 'Register')}
              </button>
            </div>
          </form>
          
          <div className="mt-8 flex items-center justify-center gap-2 opacity-20">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-[7px] font-black uppercase tracking-[0.3em] text-white">Conexión Segura</span>
          </div>
        </div>

        {/* Footer Text */}
        <div className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="text-[9px] text-white/20 font-bold leading-relaxed max-w-[260px] uppercase tracking-widest">
            {language === 'es' 
              ? 'Aurora: transforma tu negocio con claridad y poder' 
              : 'Aurora: transform your business with clarity and power'}
          </p>
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-[6px] font-black uppercase tracking-[0.5em] text-emerald-400/30">Propulsado por</span>
            <span className="text-[10px] font-michroma text-white/40 uppercase tracking-[0.2em]">Umbral Cero</span>
          </div>
        </div>
      </div>
    </div>
  );
}
