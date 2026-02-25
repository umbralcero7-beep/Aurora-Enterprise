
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
import { 
  AlertCircle, 
  Lock, 
  Loader2, 
  User as UserIcon, 
  Globe, 
  ShieldCheck, 
  Sparkles,
  ChevronDown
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

export default function LoginPage() {
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { t, language, setLanguage } = useLanguage();
  
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
      console.error("Firebase Auth Error:", err.code);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError("Credenciales no válidas. Si es tu primera vez, ¿ya creaste tu cuenta en 'Registrarse'?");
      } else {
        setError(`Error (${err.code}): Intenta de nuevo.`);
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
        setError("Este correo no está en la lista blanca de Aurora. Contacta a soporte.");
        setLoading(false);
        return;
      }

      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({ title: "Umbral Cruzado", description: "Bienvenido a Aurora." });
      router.push('/');
    } catch (err: any) {
      setError(`Error al registrarse: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#020804] relative overflow-hidden font-body">
      {/* Aurora Boreal Dynamic Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[1000px] h-[1000px] bg-emerald-900/20 rounded-full blur-[160px] animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[900px] h-[900px] bg-indigo-950/30 rounded-full blur-[140px] animate-pulse delay-700" />
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-violet-900/10 rounded-full blur-[120px] animate-pulse delay-1000" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.02)_0%,transparent_80%)]" />
      </div>

      {/* Language Selector Top Right */}
      <div className="absolute top-8 right-8 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="text-white/40 hover:text-white hover:bg-white/5 gap-2 text-[10px] font-black uppercase tracking-widest">
              <Globe className="h-3 w-3" />
              {language === 'es' ? 'Español' : 'English'}
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-[#0a1a0f] border-white/10 text-white rounded-xl shadow-2xl">
            <DropdownMenuItem onClick={() => setLanguage('es')} className="font-bold text-xs hover:bg-emerald-900/30 focus:bg-emerald-900/30 cursor-pointer">Español</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLanguage('en')} className="font-bold text-xs hover:bg-emerald-900/30 focus:bg-emerald-900/30 cursor-pointer">English</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="w-full max-w-[440px] p-12 mx-4 rounded-[48px] bg-white/[0.03] backdrop-blur-3xl border border-white/10 shadow-[0_40px_120px_rgba(0,0,0,0.6)] relative z-10 animate-in fade-in zoom-in-95 duration-1000">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="h-16 w-16 bg-emerald-500/10 rounded-3xl flex items-center justify-center border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
              <Sparkles className="h-8 w-8 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-6xl font-michroma tracking-[0.25em] text-white uppercase italic drop-shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            AURORA
          </h1>
          <p className="text-[10px] font-bold tracking-[0.4em] text-emerald-400/40 uppercase mt-2">
            Inteligencia Híbrida
          </p>
        </div>

        {error && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-200 mb-8 rounded-2xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-medium">{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={showRegister ? handleRegister : handleEmailLogin} className="space-y-6">
          <div className="space-y-4">
            <div className="relative group">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-400/10 group-focus-within:text-emerald-400 transition-colors" />
              <Input 
                type="email" 
                placeholder={language === 'es' ? "Usuario / Correo" : "User / Email"} 
                className="pl-12 h-14 bg-black/40 border-white/5 text-white placeholder:text-white/10 rounded-2xl focus:border-emerald-500/40 focus:ring-0 transition-all text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-400/10 group-focus-within:text-emerald-400 transition-colors" />
              <Input 
                type="password" 
                placeholder={language === 'es' ? "Contraseña" : "Password"}
                className="pl-12 h-14 bg-black/40 border-white/5 text-white placeholder:text-white/10 rounded-2xl focus:border-emerald-500/40 focus:ring-0 transition-all text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-14 bg-gradient-to-br from-emerald-600 via-emerald-800 to-indigo-950 text-white hover:brightness-110 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-[0_15px_40px_rgba(6,78,59,0.4)] transition-all active:scale-[0.98]" 
            disabled={loading}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (showRegister ? (language === 'es' ? "Crear Identidad" : "Create Identity") : (language === 'es' ? "Ingresar" : "Sign In"))}
          </Button>

          <div className="flex flex-col gap-4 mt-8">
            <div className="relative flex items-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-[9px] font-black text-white/10 uppercase tracking-widest">{language === 'es' ? 'O continuar con' : 'Or continue with'}</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-12 bg-black/20 border-white/5 hover:bg-white/5 text-[9px] font-black uppercase tracking-widest rounded-xl text-white/50">
                Google
              </Button>
              <Button variant="outline" className="h-12 bg-black/20 border-white/5 hover:bg-white/5 text-[9px] font-black uppercase tracking-widest rounded-xl text-white/50">
                Microsoft
              </Button>
            </div>
          </div>

          <div className="flex justify-between items-center px-2 pt-4">
            <button 
              type="button" 
              className="text-[9px] font-black uppercase tracking-widest text-white/20 hover:text-emerald-400 transition-colors"
            >
              {language === 'es' ? '¿Olvidaste tu clave?' : 'Forgot password?'}
            </button>
            <button 
              type="button" 
              onClick={() => setShowRegister(!showRegister)}
              className="text-[9px] font-black uppercase tracking-widest text-emerald-400/40 hover:text-emerald-400 transition-colors"
            >
              {showRegister ? (language === 'es' ? 'Ya tengo cuenta' : 'I have an account') : (language === 'es' ? 'Crear cuenta' : 'Create account')}
            </button>
          </div>
        </form>

        <div className="mt-12 pt-8 border-t border-white/5 text-center space-y-4">
          <p className="text-[10px] text-white/30 font-medium italic">
            "Aurora: transforma tu negocio con claridad y poder."
          </p>
          <div className="flex items-center justify-center gap-2 text-[8px] font-black text-emerald-400/20 uppercase tracking-[0.2em]">
            <ShieldCheck className="h-3 w-3" />
            Conexión Segura Umbral
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 w-full text-center">
        <p className="text-[9px] font-black uppercase tracking-[0.6em] text-white/10">
          AURORA OS • PRODUCTO DE UMBRAL CERO
        </p>
      </div>
    </div>
  );
}

