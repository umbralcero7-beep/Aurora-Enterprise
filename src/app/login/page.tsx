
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
import { LogIn, AlertCircle, Mail, Lock, UserPlus, ArrowLeft, Loader2, User } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';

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
        setError("Error de red: No se pudo conectar al servidor.");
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
      const userDoc = await getDoc(doc(db, 'users', emailLower));
      const isSuperUser = emailLower === 'umbralcero7@gmail.com';

      if (!userDoc.exists() && !isSuperUser) {
        setError("Correo no autorizado. Contacta a tu administrador.");
        setLoading(false);
        return;
      }

      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({
        title: "Acceso Activado",
        description: "Cuenta creada con éxito.",
      });
      router.push('/');
    } catch (err: any) {
      setError(`Error al registrarse: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!auth || !email) {
      toast({ variant: "destructive", title: "Correo requerido" });
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      toast({ title: "Correo enviado", description: "Revisa tu bandeja de entrada." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Error", description: err.message });
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#2a1a14] relative overflow-hidden font-body">
      {/* Abstract Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/4 -right-1/4 w-[80%] h-[80%] bg-gradient-to-br from-[#5d3a2a]/20 to-transparent rounded-full blur-[120px]" />
        <div className="absolute -bottom-1/4 -left-1/4 w-[70%] h-[70%] bg-gradient-to-tr from-[#3a251b]/40 to-transparent rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(230,126,90,0.05)_0%,transparent_70%)]" />
      </div>

      {/* Glass Card */}
      <div className="w-full max-w-[440px] p-12 mx-4 rounded-[40px] bg-white/[0.03] backdrop-blur-2xl border border-white/10 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] relative z-10 animate-in fade-in zoom-in-95 duration-700">
        
        {/* Header Section */}
        <div className="text-center mb-10">
          <p className="text-[#a88a7e] font-bold text-[11px] uppercase tracking-[0.4em] mb-2 opacity-80">
            UMBRAL CERO
          </p>
          <h1 className="text-6xl font-black tracking-tighter text-white uppercase italic">
            AURORA
          </h1>
        </div>

        {error && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-200 mb-6 rounded-2xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-medium">{error}</AlertDescription>
          </Alert>
        )}

        {!showRegister ? (
          <form onSubmit={handleEmailLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#a88a7e]/60 group-focus-within:text-[#e67e5a] transition-colors" />
                <Input 
                  type="email" 
                  placeholder="Identidad" 
                  className="pl-12 h-14 bg-black/20 border-white/5 text-white placeholder:text-[#a88a7e]/40 rounded-2xl focus:border-[#e67e5a]/50 focus:ring-0 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#a88a7e]/60 group-focus-within:text-[#e67e5a] transition-colors" />
                <Input 
                  type="password" 
                  placeholder="Clave de acceso" 
                  className="pl-12 h-14 bg-black/20 border-white/5 text-white placeholder:text-[#a88a7e]/40 rounded-2xl focus:border-[#e67e5a]/50 focus:ring-0 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 bg-gradient-to-r from-[#e67e5a] to-[#f4d0a4] text-[#2a1a14] hover:opacity-90 rounded-2xl font-black text-lg shadow-lg shadow-[#e67e5a]/10 transition-all active:scale-[0.98]" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Cruzar el Umbral"}
            </Button>

            <div className="flex justify-between items-center px-2">
              <button 
                type="button" 
                onClick={handleForgotPassword}
                className="text-[11px] font-bold uppercase tracking-wider text-[#a88a7e]/60 hover:text-[#e67e5a] transition-colors"
              >
                ¿Olvidaste el acceso?
              </button>
              <button 
                type="button" 
                onClick={() => setShowRegister(true)}
                className="text-[11px] font-bold uppercase tracking-wider text-[#a88a7e]/60 hover:text-[#e67e5a] transition-colors"
              >
                Registrarre
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center gap-2 mb-2">
              <Button variant="ghost" size="icon" onClick={() => setShowRegister(false)} className="rounded-full text-[#a88a7e] hover:text-white hover:bg-white/5">
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h3 className="font-bold uppercase tracking-widest text-xs text-[#a88a7e]">Registro de Personal</h3>
            </div>
            
            <div className="space-y-4">
              <Input 
                type="email" 
                placeholder="Correo corporativo" 
                className="h-14 bg-black/20 border-white/5 text-white placeholder:text-[#a88a7e]/40 rounded-2xl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input 
                type="password" 
                placeholder="Nueva clave" 
                className="h-14 bg-black/20 border-white/5 text-white placeholder:text-[#a88a7e]/40 rounded-2xl"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-14 bg-gradient-to-r from-[#e67e5a] to-[#f4d0a4] text-[#2a1a14] rounded-2xl font-black text-lg shadow-xl" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Activar Acceso"}
            </Button>
          </form>
        )}
      </div>

      {/* Decorative Star Icon */}
      <div className="absolute bottom-8 right-8 text-white/10 select-none">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 animate-pulse">
          <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
        </svg>
      </div>
    </div>
  );
}
