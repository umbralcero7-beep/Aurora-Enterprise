
'use client';

import { useState } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { 
  AlertCircle, 
  Loader2, 
  ChevronDown,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles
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

export default function LoginPage() {
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const { language, setLanguage } = useLanguage();
  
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
        setError(language === 'es' 
          ? "Credenciales no válidas. Asegúrate de que tu cuenta esté registrada e intenta de nuevo." 
          : "Invalid credentials. Make sure your account is registered and try again.");
      } else {
        setError(`Error: ${err.code}`);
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

      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({ 
        title: language === 'es' ? "Acceso Concedido" : "Access Granted", 
        description: language === 'es' ? "Bienvenido a Aurora." : "Welcome to Aurora." 
      });
      router.push('/');
    } catch (err: any) {
      console.error("Firebase Registration Error:", err.code);
      if (err.code === 'auth/email-already-in-use') {
        setError(language === 'es' ? "Este correo ya está registrado. Intenta iniciar sesión." : "This email is already in use. Try signing in.");
      } else {
        setError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#050b1a] relative overflow-hidden font-body selection:bg-emerald-500/30">
      {/* Dynamic Aurora Boreal / Forest Green Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[#020617]" />
        <div className="absolute -top-[20%] -left-[10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.15)_0%,transparent_50%)] animate-pulse" />
        <div className="absolute top-[10%] left-[-20%] w-[140%] h-[140%] bg-[conic-gradient(from_230deg_at_50%_50%,transparent_0%,rgba(139,92,246,0.1)_20%,transparent_40%)] blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[100%] h-[100%] bg-[radial-gradient(circle_at_70%_70%,rgba(16,185,129,0.1)_0%,transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
      </div>

      <div className="relative z-10 w-full max-w-[420px] px-6 flex flex-col items-center scale-95 md:scale-100 transition-transform duration-500">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-12 text-center">
          <div className="h-24 w-24 bg-white/10 backdrop-blur-2xl rounded-[2.5rem] flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(16,185,129,0.2)] border border-white/20 transform hover:rotate-6 transition-transform duration-500">
            <div className="relative h-16 w-16">
               <svg viewBox="0 0 24 24" fill="none" className="w-full h-full text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]">
                <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z" fill="currentColor" />
                <path d="M12 5L12.8 9.2L17 10L12.8 10.8L12 15L11.2 10.8L7 10L11.2 9.2L12 5Z" fill="white" />
              </svg>
            </div>
          </div>
          <h1 className="text-6xl font-michroma text-white tracking-[0.2em] uppercase italic drop-shadow-2xl">
            Aurora
          </h1>
          <div className="mt-2 flex items-center gap-2 text-emerald-400/60 font-black text-[8px] tracking-[0.4em] uppercase">
            <Sparkles className="h-3 w-3" />
            Sistema Operativo
          </div>
        </div>

        {/* Login Card - Glassmorphism */}
        <div className="w-full bg-white/[0.03] border border-white/10 rounded-[3rem] p-10 shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] backdrop-blur-3xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          
          <h2 className="text-2xl font-black text-white text-center mb-10 tracking-tight relative z-10">
            {showRegister 
              ? (language === 'es' ? 'Cruzar el Umbral' : 'Cross the Threshold') 
              : (language === 'es' ? 'Iniciar Sesión' : 'Sign In')}
          </h2>

          {error && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-200 mb-8 py-3 rounded-2xl relative z-10 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs font-medium">{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={showRegister ? handleRegister : handleEmailLogin} className="space-y-5 relative z-10">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-emerald-400/60 ml-2">Email</Label>
              <Input 
                type="email" 
                placeholder="usuario@dominio.com" 
                className="h-14 bg-white/5 border-white/10 text-white placeholder:text-white/20 rounded-2xl focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all px-6"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-emerald-400/60 ml-2">Password</Label>
              <Input 
                type="password" 
                placeholder="••••••••"
                className="h-14 bg-white/5 border-white/10 text-white placeholder:text-white/20 rounded-2xl focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all px-6"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {!showRegister && (
                <div className="flex justify-end pr-2">
                  <button type="button" className="text-[10px] text-emerald-400/50 hover:text-emerald-400 transition-colors font-bold uppercase tracking-widest">
                    {language === 'es' ? 'Recuperar Clave' : 'Forgot Password'}
                  </button>
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl shadow-emerald-900/20 active:scale-95 mt-6" 
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                showRegister 
                  ? (language === 'es' ? "Registrarse" : "Sign Up") 
                  : (language === 'es' ? "Ingresar" : "Sign In")
              )}
            </Button>

            <div className="relative flex items-center py-6">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-6 text-emerald-400/20"><InfinityIcon className="h-5 w-5" /></span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            <Button 
              type="button"
              variant="outline" 
              className="w-full h-14 bg-white/5 border-white/5 text-white/60 hover:bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
            >
              {language === 'es' ? 'Acceso Corporativo' : 'Corporate Sign-In'}
            </Button>

            <div className="flex justify-between items-center mt-12 pt-6">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-9 px-4 bg-white/5 hover:bg-white/10 text-white/50 text-[10px] border border-white/5 rounded-xl font-black uppercase tracking-widest">
                    {language === 'es' ? 'Español' : 'English'}
                    <ChevronDown className="ml-2 h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-[#0f172a] border-white/10 text-white rounded-xl shadow-2xl p-2 min-w-[140px]">
                  <DropdownMenuItem 
                    onClick={() => setLanguage('es')}
                    className="rounded-lg font-bold text-xs px-4 py-3 focus:bg-emerald-500 focus:text-white transition-colors cursor-pointer"
                  >
                    Español
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setLanguage('en')}
                    className="rounded-lg font-bold text-xs px-4 py-3 focus:bg-emerald-500 focus:text-white transition-colors cursor-pointer"
                  >
                    English
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <button 
                type="button" 
                onClick={() => setShowRegister(!showRegister)}
                className="text-[10px] font-black text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-widest border-b border-emerald-400/20 pb-1"
              >
                {showRegister ? (language === 'es' ? 'Ya soy Aurora' : 'Already Aurora') : (language === 'es' ? 'Crear Perfil' : 'Create Profile')}
              </button>
            </div>
          </form>
          
          {/* Security Badge */}
          <div className="mt-8 flex items-center justify-center gap-2 opacity-20 group-hover:opacity-40 transition-opacity duration-700">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-white">Quantum Secured</span>
          </div>
        </div>

        {/* Footer Text */}
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <p className="text-[10px] text-white/30 font-bold leading-relaxed max-w-[280px] uppercase tracking-widest">
            {language === 'es' 
              ? 'Aurora: transforma tu negocio con claridad y poder' 
              : 'Aurora: transform your business with clarity and power'}
          </p>
          <div className="flex flex-col items-center gap-1">
            <span className="text-[7px] font-black uppercase tracking-[0.6em] text-emerald-400/40">Propulsado por</span>
            <span className="text-[10px] font-michroma text-white/60 uppercase tracking-[0.2em]">Umbral Cero</span>
          </div>
        </div>
      </div>
    </div>
  );
}
