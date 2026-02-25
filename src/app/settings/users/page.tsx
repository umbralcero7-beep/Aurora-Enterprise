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
  CardTitle 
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
  Trash2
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

export default function UserManagementPage() {
  const { t } = useLanguage();
  const db = useFirestore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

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
      
      // Guardamos el perfil principal
      await setDoc(userRef, {
        email: email,
        displayName: displayName || email.split('@')[0],
        role: role,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      // Sincronizamos con las colecciones de roles para firestore.rules
      // Se mapea exactamente cada rol a su colección de seguridad
      const roleCollectionMap: Record<string, string> = {
        'SUPPORT': 'roles_support',
        'ADMIN': 'roles_admin',
        'WAITER': 'roles_waiter',
        'CASHIER': 'roles_cashier',
        'FINANCE': 'roles_finance',
        'INVENTORY': 'roles_inventory'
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
        description: `El perfil con rol ${role} ha sido habilitado para ${email}.`,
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
        'INVENTORY': 'roles_inventory'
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
            {t.users.title}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">
            Gestión de White-list y Niveles de Autoridad
          </p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 h-14 px-8 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest">
              <Plus className="mr-2 h-5 w-5" /> {t.users.newUser}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-[2.5rem] p-10 font-body">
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
                  <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none px-5">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl shadow-2xl border-slate-100 font-body">
                    <SelectItem value="SUPPORT" className="font-bold text-xs uppercase tracking-widest py-3">Líder Sistemas (Full)</SelectItem>
                    <SelectItem value="ADMIN" className="font-bold text-xs uppercase tracking-widest py-3">Admin Ejecutivo</SelectItem>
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

      <div className="grid gap-10">
        <Card className="shadow-2xl shadow-slate-200/40 rounded-[2.5rem] border-slate-100 overflow-hidden">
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
                  <TableHead className="font-black text-[10px] uppercase tracking-widest">Canal de Acceso</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest">Rol de Operación</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-center">Estado</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-widest text-right px-10">Gestión</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                ) : users?.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-24 text-slate-400 font-bold italic">No hay autoridades registradas en el sistema.</TableCell></TableRow>
                ) : users?.map((u) => (
                  <TableRow key={u.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-50">
                    <TableCell className="font-black text-slate-900 uppercase text-xs px-10 py-6">{u.displayName}</TableCell>
                    <TableCell className="font-mono text-[10px] text-primary font-black uppercase">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={u.role === 'SUPPORT' ? 'border-secondary text-secondary font-black text-[9px] px-3 py-1 uppercase' : 'border-primary text-primary font-black text-[9px] px-3 py-1 uppercase'}>
                        {u.role === 'SUPPORT' && <Wrench className="mr-1.5 h-3 w-3" />}
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        <span className="text-[10px] font-black text-emerald-600 uppercase">Habilitado</span>
                      </div>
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
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="p-8 bg-blue-50/50 border border-blue-100 rounded-[2rem] flex items-start gap-6">
          <ShieldAlert className="h-6 w-6 text-blue-600 shrink-0 mt-1" />
          <div className="space-y-2">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-900">Nota de Seguridad Híbrida</h4>
            <p className="text-[11px] text-blue-700 font-bold leading-relaxed italic">
              "Aurora utiliza una política de denegación por defecto. Solo los correos presentes en esta lista pueden cruzar el umbral. Los cambios en los roles se aplican instantáneamente al motor de permisos de Firestore."
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
