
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
import { AlertCircle, Lock, Loader2, User as UserIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
      const userDocRef = doc(db, 'users', emailLower);
      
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
        setError("Correo no autorizado. Contacta a tu administrador para ser agregado a la lista blanca.");
        setLoading(false);
        return;
      }

      await createUserWithEmailAndPassword(auth, emailLower, password);
      toast({
        title: "Acceso Activado",
        description: "Cuenta creada con éxito en Aurora.",
      });
      router.push('/');
    } catch (err: any) {
      if (err.name !== 'FirebaseError') {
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
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-emerald-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-green-950/30 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-[420px] p-10 mx-4 rounded-[32px] bg-white/[0.02] backdrop-blur-2xl border border-white/10 shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="text-center mb-12">
          <p className="text-emerald-400/50 font-bold text-[10px] uppercase tracking-[0.4em] mb-3">
            UMBRAL CERO
          </p>
          <h1 className="text-5xl font-michroma tracking-widest text-white uppercase italic">
            AURORA
          </h1>
        </div>

        {error && (
          <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-200 mb-6 rounded-xl">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-medium">{error}</AlertDescription>
          </Alert>
        )}

        {!showRegister ? (
          <form onSubmit={handleEmailLogin} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-400/30 group-focus-within:text-emerald-400 transition-colors" />
                <Input 
                  type="email" 
                  placeholder="Usuario / Identidad" 
                  className="pl-12 h-14 bg-black/40 border-white/5 text-white placeholder:text-white/20 rounded-2xl focus:border-emerald-500/50 focus:ring-0 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-400/30 group-focus-within:text-emerald-400 transition-colors" />
                <Input 
                  type="password" 
                  placeholder="Contraseña" 
                  className="pl-12 h-14 bg-black/40 border-white/5 text-white placeholder:text-white/20 rounded-2xl focus:border-emerald-500/50 focus:ring-0 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-14 bg-gradient-to-r from-emerald-800 to-emerald-600 text-white hover:opacity-90 rounded-2xl font-bold text-base shadow-lg shadow-emerald-950/50 transition-all" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "CRUZAR EL UMBRAL"}
            </Button>

            <div className="flex justify-between items-center px-2">
              <button 
                type="button" 
                onClick={handleForgotPassword}
                className="text-[10px] font-bold uppercase tracking-wider text-white/30 hover:text-white transition-colors"
              >
                ¿Olvidó su clave?
              </button>
              <button 
                type="button" 
                onClick={() => setShowRegister(true)}
                className="text-[10px] font-bold uppercase tracking-wider text-white/30 hover:text-white transition-colors"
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
                className="h-14 bg-black/40 border-white/5 text-white rounded-2xl"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input 
                type="password" 
                placeholder="Nueva clave" 
                className="h-14 bg-black/40 border-white/5 text-white rounded-2xl"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button 
              type="submit" 
              className="w-full h-14 bg-gradient-to-r from-emerald-800 to-emerald-600 text-white rounded-2xl font-bold text-base shadow-xl" 
              disabled={loading}
            >
              {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "CREAR CUENTA"}
            </Button>
            <button 
              type="button" 
              onClick={() => setShowRegister(false)}
              className="w-full text-center text-[10px] font-bold uppercase tracking-widest text-white/30"
            >
              Volver al inicio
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
