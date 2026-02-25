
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
  Infinity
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
        setError(language === 'es' ? "Credenciales no válidas. ¿Ya tienes cuenta?" : "Invalid credentials. Do you have an account?");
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
        setError(language === 'es' ? "Este correo no está en la lista blanca." : "This email is not whitelisted.");
        setLoading(false);
        return;
      }

      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({ title: "Acceso Concedido", description: "Bienvenido a Aurora." });
      router.push('/');
    } catch (err: any) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#050b1a] relative overflow-hidden font-body">
      {/* Background Aurora Effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_50%_50%,#1a237e_0%,#050b1a_70%)] opacity-50" />
        <div className="absolute top-[20%] left-[-20%] w-[150%] h-[150%] bg-[conic-gradient(from_230deg_at_50%_50%,transparent_0%,rgba(40,53,147,0.15)_20%,transparent_40%)] blur-3xl animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[100%] h-[100%] bg-[radial-gradient(circle_at_70%_70%,rgba(106,27,154,0.1)_0%,transparent_60%)]" />
      </div>

      <div className="relative z-10 w-full max-w-[400px] px-6 flex flex-col items-center">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-10">
          <div className="h-20 w-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(255,255,255,0.2)]">
            <svg viewBox="0 0 24 24" fill="none" className="w-14 h-14 text-[#050b1a]">
              <path d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z" fill="currentColor" />
              <path d="M12 5L12.8 9.2L17 10L12.8 10.8L12 15L11.2 10.8L7 10L11.2 9.2L12 5Z" fill="white" />
              <circle cx="12" cy="10" r="0.5" fill="currentColor" />
              <path d="M12 2L12.5 7L17.5 7.5L12.5 8L12 13L11.5 8L6.5 7.5L11.5 7L12 2Z" fill="currentColor" className="opacity-20" />
            </svg>
          </div>
          <h1 className="text-5xl font-michroma text-white tracking-widest">Aurora</h1>
        </div>

        {/* Login Card */}
        <div className="w-full bg-[#0d1117] border border-white/5 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
          <h2 className="text-xl font-bold text-white text-center mb-8">
            {showRegister ? (language === 'es' ? 'Crear cuenta' : 'Create account') : (language === 'es' ? 'Inicia sesión' : 'Sign in')}
          </h2>

          {error && (
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-200 mb-6 py-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={showRegister ? handleRegister : handleEmailLogin} className="space-y-4">
            <Input 
              type="email" 
              placeholder={language === 'es' ? "Usuario o correo electrónico" : "User or email address"} 
              className="h-12 bg-[#161b22] border-white/10 text-white placeholder:text-white/30 rounded-xl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <div className="space-y-2">
              <Input 
                type="password" 
                placeholder={language === 'es' ? "Contraseña" : "Password"}
                className="h-12 bg-[#161b22] border-white/10 text-white placeholder:text-white/30 rounded-xl"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {!showRegister && (
                <div className="flex justify-end">
                  <button type="button" className="text-[10px] text-white/40 hover:text-white transition-colors">
                    {language === 'es' ? 'Olvidé mi contraseña' : 'Forgot my password'}
                  </button>
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-[#1a8a8a] hover:bg-[#167a7a] text-white rounded-xl font-bold text-base transition-all mt-4" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (showRegister ? (language === 'es' ? "Registrarse" : "Sign Up") : (language === 'es' ? "Ingresar" : "Sign In"))}
            </Button>

            <div className="relative flex items-center py-4">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink mx-4 text-white/40"><Infinity className="h-4 w-4" /></span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            <Button 
              variant="outline" 
              className="w-full h-12 bg-[#161b22] border-white/5 text-white/80 hover:bg-white/5 rounded-xl text-sm font-medium"
            >
              {language === 'es' ? 'Iniciar con Microsoft' : 'Sign in with Microsoft'}
            </Button>

            <div className="flex justify-between items-center mt-8 pt-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 px-2 bg-transparent hover:bg-white/5 text-white/60 text-xs border border-white/10 rounded-lg">
                    {language === 'es' ? 'Español' : 'English'}
                    <ChevronDown className="ml-1 h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-[#0d1117] border-white/10 text-white">
                  <DropdownMenuItem onClick={() => setLanguage('es')}>Español</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLanguage('en')}>English</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <button 
                type="button" 
                onClick={() => setShowRegister(!showRegister)}
                className="text-xs font-medium text-[#1a8a8a] hover:underline"
              >
                {showRegister ? (language === 'es' ? 'Ya tengo cuenta' : 'I have an account') : (language === 'es' ? 'Crear cuenta' : 'Create account')}
              </button>
            </div>
          </form>
        </div>

        {/* Footer Text */}
        <p className="mt-12 text-sm text-white/80 text-center font-medium leading-relaxed max-w-[280px]">
          {language === 'es' ? 'Aurora: transforma tu negocio con claridad y poder' : 'Aurora: transform your business with clarity and power'}
        </p>
      </div>
    </div>
  );
}
