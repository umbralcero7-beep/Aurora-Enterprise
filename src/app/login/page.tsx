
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
import { AlertCircle, Lock, Loader2, User as UserIcon, Sparkles } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';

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
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError("Credenciales no válidas. Si es tu primera vez, ¿ya creaste tu cuenta en 'Registrarse'?");
      } else if (err.code === 'auth/network-request-failed') {
        setError("Error de conexión: Verifica tu red.");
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
      
      // Check whitelist before creating account
      const userDoc = await getDoc(userDocRef).catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: userDocRef.path,
          operation: 'get',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
      });

      const isSuperUser = emailLower === 'umbralcero7@gmail.com';

      if (!userDoc.exists() && !isSuperUser) {
        setError("Este correo no está en la lista blanca de Aurora. Contacta a soporte.");
        setLoading(false);
        return;
      }

      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({
        title: "Umbral Cruzado",
        description: "Cuenta creada con éxito. Bienvenido a Aurora.",
      });
      router.push('/');
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError("Este correo ya tiene una cuenta. Intenta iniciar sesión.");
      } else if (err.code === 'auth/weak-password') {
        setError("La contraseña es muy débil (mínimo 6 caracteres).");
      } else {
        setError(`Error al registrarse: ${err.message}`);
      }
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
    <div className="min-h-screen w-full flex items-center justify-center bg-[#050f08] relative overflow-hidden font-body">
      {/* Dynamic Forest Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-emerald-900/10 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[700px] h-[700px] bg-green-950/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.03)_0%,transparent_70%)]" />
      </div>

      <div className="w-full max-w-[420px] p-10 mx-4 rounded-[40px] bg-white/[0.02] backdrop-blur-3xl border border-white/10 shadow-[0_25px_100px_rgba(0,0,0,0.5)] relative z-10 animate-in fade-in zoom-in-95 duration-1000">
        <div className="text-center mb-14">
          <h1 className="text-6xl font-michroma tracking-[0.2em] text-white uppercase italic drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            AURORA
          </h1>
        </div>

        {error && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-200 mb-8 rounded-2xl animate-in slide-in-from-top-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-medium">{error}</AlertDescription>
          </Alert>
        )}

        {!showRegister ? (
          <form onSubmit={handleEmailLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-400/20 group-focus-within:text-emerald-400 transition-colors" />
                <Input 
                  type="email" 
                  placeholder="Usuario / Correo" 
                  className="pl-12 h-14 bg-black/40 border-white/5 text-white placeholder:text-white/20 rounded-2xl focus:border-emerald-500/50 focus:ring-0 transition-all text-sm"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-400/20 group-focus-within:text-emerald-400 transition-colors" />
                <Input 
                  type="password" 
                  placeholder="Contraseña" 
                  className="pl-12 h-14 bg-black/40 border-white/5 text-white placeholder:text-white/20 rounded-2xl focus:border-emerald-500/50 focus:ring-0 transition-all text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 bg-gradient-to-br from-emerald-700 via-emerald-800 to-green-950 text-white hover:opacity-90 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-[0_10px_30px_rgba(6,78,59,0.5)] transition-all active:scale-[0.98]" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Cruzar el Umbral"}
            </Button>

            <div className="flex justify-between items-center px-2">
              <button 
                type="button" 
                onClick={handleForgotPassword}
                className="text-[9px] font-black uppercase tracking-widest text-white/30 hover:text-emerald-400 transition-colors"
              >
                ¿Olvidó su clave?
              </button>
              <button 
                type="button" 
                onClick={() => setShowRegister(true)}
                className="text-[9px] font-black uppercase tracking-widest text-white/30 hover:text-emerald-400 transition-colors"
              >
                Registrarse
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-6">
            <div className="space-y-4">
              <Input 
                type="email" 
                placeholder="Correo corporativo" 
                className="h-14 bg-black/40 border-white/5 text-white rounded-2xl focus:border-emerald-500/50"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input 
                type="password" 
                placeholder="Nueva clave" 
                className="h-14 bg-black/40 border-white/5 text-white rounded-2xl focus:border-emerald-500/50"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-14 bg-gradient-to-br from-emerald-800 to-green-950 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Crear Identidad"}
            </Button>
            <button 
              type="button" 
              onClick={() => setShowRegister(false)}
              className="w-full text-center text-[9px] font-black uppercase tracking-widest text-white/30 hover:text-white"
            >
              Volver al Inicio
            </button>
          </form>
        )}
      </div>

      <div className="absolute bottom-10 w-full text-center">
        <p className="text-[9px] font-black uppercase tracking-[0.5em] text-emerald-400/20">
          AURORA OS • UMBRAL CERO
        </p>
      </div>
    </div>
  );
}
