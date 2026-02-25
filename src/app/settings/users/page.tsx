
'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc } from 'firebase/firestore';
import { useLanguage } from '@/context/language-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Plus, 
  UserPlus, 
  Loader2,
  Wrench,
  UserCheck,
  ShieldAlert,
  Trash2,
  ShieldCheck,
  Zap,
  Mail,
  RefreshCw,
  BrainCircuit,
  CheckCircle2
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger, 
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { useToast } from "@/hooks/use-toast";
import { validateUserAuthority, type UserValidationOutput } from "@/ai/flows/user-validation-flow";
import { cn } from "@/lib/utils";

export default function UserManagementPage() {
  const { t } = useLanguage();
  const db = useFirestore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [validationResults, setValidationResults] = useState<UserValidationOutput | null>(null);

  const [emailInput, setEmailInput] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('WAITER');

  const usersRef = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, "users"), orderBy("email"));
  }, [db]);

  const { data: users, loading: usersLoading } = useCollection(usersRef);

  const handleCreateUser = async () => {
    if (!db || !emailInput) return;
    setLoading(true);
    
    try {
      const email = emailInput.toLowerCase().trim();
      if (!email.includes('@')) {
        toast({
          variant: "destructive",
          title: "Email inválido",
          description: "Por favor ingresa un correo electrónico válido.",
        });
        setLoading(false);
        return;
      }

      const userRef = doc(db, 'users', email);
      
      await setDoc(userRef, {
        email: email,
        displayName: displayName || email.split('@')[0],
        role: role,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      const roleCollectionMap: Record<string, string> = {
        'SUPPORT': 'roles_support',
        'ADMIN': 'roles_admin',
        'WAITER': 'roles_waiter',
        'CASHIER': 'roles_cashier',
        'FINANCE': 'roles_finance',
        'INVENTORY': 'roles_inventory',
        'RECEPTIONIST': 'roles_receptionist'
      };

      const targetCol = roleCollectionMap[role];
      if (targetCol) {
        await setDoc(doc(db, targetCol, email), {
          authorizedAt: serverTimestamp(),
          active: true
        });
      }

      toast({
        title: "Autorización Exitosa",
        description: `El perfil con rol ${role} ha sido habilitado para ${email}. Cero ha configurado sus módulos de acceso.`,
      });
      
      setIsOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Error de Autoridad",
        description: "No se pudieron aplicar los permisos en el núcleo de seguridad.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userEmail: string, userRole: string) => {
    if (!db) return;
    try {
      const roleCollectionMap: Record<string, string> = {
        'SUPPORT': 'roles_support',
        'ADMIN': 'roles_admin',
        'WAITER': 'roles_waiter',
        'CASHIER': 'roles_cashier',
        'FINANCE': 'roles_finance',
        'INVENTORY': 'roles_inventory',
        'RECEPTIONIST': 'roles_receptionist'
      };

      await deleteDoc(doc(db, 'users', userEmail));
      const targetCol = roleCollectionMap[userRole];
      if (targetCol) {
        await deleteDoc(doc(db, targetCol, userEmail));
      }

      toast({
        title: "Acceso Revocado",
        description: `El usuario ${userEmail} ya no tiene permiso de entrada.`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleValidation = async () => {
    if (!users || users.length === 0) return;
    setValidating(true);
    setValidationResults(null);

    try {
      const results = await validateUserAuthority({
        users: users.map(u => ({
          email: u.email,
          role: u.role,
          displayName: u.displayName
        }))
      });
      setValidationResults(results);
      toast({
        title: "Auditoría Finalizada",
        description: "Cero ha completado la validación de autoridad de todo el personal.",
      });
    } catch (err) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Error de Validación",
        description: "No se pudo establecer contacto con el núcleo de seguridad de Cero.",
      });
    } finally {
      setValidating(false);
    }
  };

  const resetForm = () => {
    setEmailInput('');
    setDisplayName('');
    setRole('WAITER');
  };

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter flex items-center gap-4">
            <Users className="h-8 w-8 text-primary" />
            Autoridad Personal
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">
            Gestión de White-list y Niveles de Seguridad
          </p>
        </div>
        
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            onClick={handleValidation}
            disabled={validating || users?.length === 0}
            className="rounded-[1.5rem] h-14 px-8 border-primary text-primary hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest"
          >
            {validating ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-5 w-5" />}
            Auditoría de Cero
          </Button>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 h-14 px-8 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest">
                <Plus className="mr-2 h-5 w-5" /> Nuevo Personal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-10">
              <DialogHeader className="space-y-4">
                <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter text-slate-900">
                  <UserPlus className="h-6 w-6 text-primary" />
                  Nueva Autoridad
                </DialogTitle>
                <DialogDescription className="text-xs font-bold text-slate-400 italic">
                  Registra el correo de Gmail para otorgar acceso inmediato al ecosistema Aurora.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Correo de Gmail</Label>
                  <Input 
                    type="email"
                    placeholder="ejemplo@gmail.com" 
                    value={emailInput} 
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="h-12 rounded-xl bg-slate-50 border-none px-5"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nombre Identificativo</Label>
                  <Input 
                    placeholder="Ej: Administrador Central" 
                    value={displayName} 
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="h-12 rounded-xl bg-slate-50 border-none px-5"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nivel de Acceso (Rol)</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl shadow-2xl border-slate-100">
                      <SelectItem value="SUPPORT" className="font-bold text-xs uppercase tracking-widest py-3">Líder Sistemas (Full)</SelectItem>
                      <SelectItem value="ADMIN" className="font-bold text-xs uppercase tracking-widest py-3">Admin Ejecutivo</SelectItem>
                      <SelectItem value="RECEPTIONIST" className="font-bold text-xs uppercase tracking-widest py-3">Recepcionista (Domicilios)</SelectItem>
                      <SelectItem value="WAITER" className="font-bold text-xs uppercase tracking-widest py-3">Servicio Salón</SelectItem>
                      <SelectItem value="CASHIER" className="font-bold text-xs uppercase tracking-widest py-3">Caja y Facturas</SelectItem>
                      <SelectItem value="FINANCE" className="font-bold text-xs uppercase tracking-widest py-3">Auditoría Finanzas</SelectItem>
                      <SelectItem value="INVENTORY" className="font-bold text-xs uppercase tracking-widest py-3">Jefe de Stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="flex gap-4">
                <Button variant="ghost" onClick={() => setIsOpen(false)} className="flex-1 font-black text-[10px] uppercase tracking-widest h-12">Cancelar</Button>
                <Button onClick={handleCreateUser} disabled={loading} className="bg-primary hover:bg-primary/90 flex-1 font-black text-[10px] uppercase tracking-widest h-12 rounded-xl shadow-lg shadow-primary/20">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirmar Acceso"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <Card className="shadow-2xl shadow-slate-200/40 rounded-[2.5rem] border-slate-100 overflow-hidden bg-white">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-8 px-10">
              <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter text-slate-900">
                <UserCheck className="h-5 w-5 text-primary" />
                Auditores y Personal Activo
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50/30">
                  <TableRow className="border-b border-slate-100">
                    <TableHead className="font-black text-[10px] uppercase tracking-widest py-6 px-10">Identidad</TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest">Gmail Corporativo</TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest">Nivel / Rol</TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Auditoría</TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-right px-10">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                  ) : users?.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-24 text-slate-400 font-bold italic">No hay autoridades registradas.</TableCell></TableRow>
                  ) : users?.map((u) => {
                    const validation = validationResults?.results.find(v => v.email === u.email);
                    return (
                      <TableRow key={u.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                        <TableCell className="font-black text-slate-900 uppercase text-xs px-10 py-6">{u.displayName}</TableCell>
                        <TableCell className="font-mono text-[10px] text-primary font-black uppercase">{u.email}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("font-black text-[9px] px-3 py-1 uppercase rounded-full", u.role === 'SUPPORT' ? 'border-secondary text-secondary' : 'border-primary text-primary')}>
                            {u.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {validation ? (
                            <div className="flex items-center justify-center gap-2">
                              {validation.status === 'valid' ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <ShieldAlert className="h-4 w-4 text-orange-500" />}
                              <span className={cn("text-[10px] font-black uppercase", validation.status === 'valid' ? "text-emerald-600" : "text-orange-600")}>
                                {validation.status === 'valid' ? "Auditado" : "Pendiente"}
                              </span>
                            </div>
                          ) : (
                            <div className="h-1.5 w-1.5 rounded-full bg-slate-200 mx-auto" />
                          )}
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteUser(u.email, u.role)}
                            className="h-10 w-10 rounded-xl hover:bg-destructive/10 hover:text-destructive text-slate-200"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <div className="bg-slate-900 p-10 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="flex items-center gap-4 mb-8 relative z-10">
              <BrainCircuit className="h-8 w-8 text-primary" />
              <h3 className="text-white font-black uppercase text-[11px] tracking-[0.2em]">Cero Security Audit</h3>
            </div>
            
            <div className="space-y-6 relative z-10">
              {validating ? (
                <div className="py-10 flex flex-col items-center gap-6 text-center animate-pulse">
                  <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                    <RefreshCw className="h-8 w-8 text-primary animate-spin" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary">Validando Autoridades</p>
                    <p className="text-[11px] font-bold italic text-slate-400">Escaneando integridad de Gmail...</p>
                  </div>
                </div>
              ) : validationResults ? (
                <div className="space-y-6 animate-in fade-in duration-700">
                  <div className="p-6 bg-white/5 rounded-[1.8rem] border border-white/10">
                    <p className="text-[11px] font-bold italic text-slate-300 leading-relaxed">
                      "{validationResults.validationSummary}"
                    </p>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                    <Zap className="h-4 w-4 text-emerald-400" />
                    <span className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">Memos de Seguridad Despachados</span>
                  </div>
                  <Button variant="outline" onClick={() => setValidationResults(null)} className="w-full h-12 border-white/10 text-white hover:bg-white/5 rounded-xl font-black text-[10px] uppercase tracking-widest">
                    Reiniciar Escaneo
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <p className="text-[11px] font-bold italic text-slate-400 leading-relaxed">
                    "He detectado {users?.length || 0} autoridades en el sistema. Ejecuta la auditoría para validar la integridad de sus accesos y enviar los memos de seguridad."
                  </p>
                  <Button 
                    onClick={handleValidation}
                    disabled={users?.length === 0}
                    className="w-full h-14 bg-primary hover:bg-primary/90 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-primary/20"
                  >
                    Iniciar Auditoría Global
                  </Button>
                </div>
              )}
            </div>
          </div>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-10 bg-slate-50/50">
            <div className="flex items-center gap-3 mb-8">
               <ShieldAlert className="h-6 w-6 text-primary" />
               <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-900">Protocolo Aurora</h4>
            </div>
            <p className="text-[11px] text-slate-500 font-bold leading-relaxed italic">
              "Aurora utiliza una política de denegación por defecto. Solo los correos presentes en la auditoría de Cero pueden cruzar el umbral del sistema."
            </p>
            <div className="mt-8 pt-8 border-t border-slate-200">
              <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-slate-400">
                <span>Nivel de Integridad</span>
                <span className="text-emerald-500">100% Secure</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
