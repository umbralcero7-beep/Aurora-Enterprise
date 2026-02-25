
'use client';

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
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
  UserCheck,
  Trash2,
  ShieldCheck,
  RefreshCw,
  Store,
  Pencil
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
import { validateUserAuthority } from "@/ai/flows/user-validation-flow";

export default function UserManagementPage() {
  const { t } = useLanguage();
  const db = useFirestore();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [editingEmail, setEditingEmail] = useState<string | null>(null);

  const [emailInput, setEmailInput] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('WAITER');
  const [businessId, setBusinessId] = useState('');

  const usersRef = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, "users");
  }, [db]);

  const venuesRef = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, "businesses");
  }, [db]);

  const { data: rawUsers, isLoading: usersLoading } = useCollection(usersRef);
  const { data: venues } = useCollection(venuesRef);

  // Ordenar por email en memoria
  const users = rawUsers ? [...rawUsers].sort((a, b) => (a.email || "").localeCompare(b.email || "")) : [];

  const handleSaveUser = async () => {
    if (!db || !emailInput || (!businessId && role !== 'SUPPORT')) {
      toast({ variant: "destructive", title: "Campos Incompletos", description: "Selecciona una sede obligatoriamente para vincular al usuario." });
      return;
    }
    setLoading(true);
    
    try {
      const email = emailInput.toLowerCase().trim();
      const userRef = doc(db, 'users', email);
      
      const selectedVenue = venues?.find(v => v.id === businessId);
      const venueName = selectedVenue?.name || 'Sede Aurora';

      await setDoc(userRef, {
        email: email,
        displayName: displayName || email.split('@')[0],
        role: role,
        businessId: businessId,
        assignedVenue: venueName,
        updatedAt: serverTimestamp(),
      }, { merge: true });

      toast({
        title: editingEmail ? "Perfil Actualizado" : "Autorización Exitosa",
        description: `El personal para ${venueName} ha sido calibrado correctamente.`,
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

  const handleOpenEdit = (user: any) => {
    setEditingEmail(user.email);
    setEmailInput(user.email);
    setDisplayName(user.displayName || '');
    setRole(user.role);
    setBusinessId(user.businessId || '');
    setIsOpen(true);
  };

  const handleDeleteUser = async (userEmail: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'users', userEmail));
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
    try {
      await validateUserAuthority({
        users: users.map(u => ({
          email: u.email,
          role: u.role,
          displayName: u.displayName
        }))
      });
      toast({
        title: "Auditoría Finalizada",
        description: "Cero ha completado la validación de autoridad global.",
      });
    } catch (err) {
      console.error(err);
    } finally {
      setValidating(false);
    }
  };

  const resetForm = () => {
    setEmailInput('');
    setDisplayName('');
    setRole('WAITER');
    setBusinessId('');
    setEditingEmail(null);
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
            Gestión de White-list Multi-Sede • Aurora V3.0
          </p>
        </div>
        
        <div className="flex gap-4">
          <Button 
            variant="outline" 
            onClick={handleValidation}
            disabled={validating || !users?.length}
            className="rounded-[1.5rem] h-14 px-8 border-primary text-primary hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest"
          >
            {validating ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-5 w-5" />}
            Auditoría de Cero
          </Button>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="bg-secondary hover:bg-secondary/90 shadow-xl shadow-secondary/20 h-14 px-8 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest">
                <Plus className="mr-2 h-5 w-5" /> Nuevo Personal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
              <DialogHeader className="space-y-4">
                <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter text-slate-900">
                  <UserPlus className="h-6 w-6 text-primary" />
                  {editingEmail ? "Modificar Autoridad" : "Nueva Autoridad"}
                </DialogTitle>
                <DialogDescription className="text-xs font-bold text-slate-400 italic">
                  Calibra los permisos y la sede asignada para este perfil.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-8">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Email Corporativo</Label>
                  <Input 
                    type="email"
                    placeholder="usuario@dominio.com" 
                    value={emailInput} 
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold"
                    disabled={!!editingEmail}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nombre Público</Label>
                  <Input 
                    placeholder="Ej: Juan Pérez" 
                    value={displayName} 
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nivel (Rol)</Label>
                    <Select value={role} onValueChange={setRole}>
                      <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl shadow-2xl border-slate-100 bg-white">
                        <SelectItem value="ADMIN" className="font-bold text-xs uppercase py-3">Administrador</SelectItem>
                        <SelectItem value="INVENTORY" className="font-bold text-xs uppercase py-3">Inventario</SelectItem>
                        <SelectItem value="WAITER" className="font-bold text-xs uppercase py-3">Mesero</SelectItem>
                        <SelectItem value="CASHIER" className="font-bold text-xs uppercase py-3">Cajero</SelectItem>
                        <SelectItem value="RECEPTIONIST" className="font-bold text-xs uppercase py-3">Recepcionista</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Sede Asignada</Label>
                    <Select value={businessId} onValueChange={setBusinessId}>
                      <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold text-xs">
                        <SelectValue placeholder="Seleccionar Sede" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl shadow-2xl border-slate-100 bg-white">
                        {venues?.map((v) => (
                          <SelectItem key={v.id} value={v.id} className="font-bold text-xs uppercase py-3">
                            {v.name}
                          </SelectItem>
                        ))}
                        {venues?.length === 0 && (
                          <div className="p-4 text-center text-[10px] font-black uppercase text-slate-300">Inyecta sedes primero</div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter className="flex gap-4">
                <Button variant="ghost" onClick={() => setIsOpen(false)} className="flex-1 font-black text-[10px] uppercase tracking-widest h-12">Cancelar</Button>
                <Button onClick={handleSaveUser} disabled={loading || !emailInput || (!businessId && role !== 'SUPPORT')} className="bg-primary hover:bg-primary/90 flex-1 font-black text-[10px] uppercase tracking-widest h-12 rounded-xl shadow-lg shadow-primary/20">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : editingEmail ? "Guardar Cambios" : "Confirmar Acceso"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card className="shadow-2xl shadow-slate-200/40 rounded-[2.5rem] border-slate-100 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-8 px-10">
          <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter text-slate-900">
            <UserCheck className="h-5 w-5 text-primary" />
            Personal por Sede
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow className="border-b border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest py-6 px-10">Identidad</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest">Sede Asignada</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest">Nivel / Rol</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-right px-10">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary"/></TableCell></TableRow>
              ) : users?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-24 text-slate-400 font-bold italic">No hay personal registrado en el ecosistema.</TableCell></TableRow>
              ) : users?.map((u) => (
                <TableRow key={u.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                  <TableCell className="px-10 py-6">
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 uppercase text-xs">{u.displayName || u.email.split('@')[0]}</span>
                      <span className="font-mono text-[9px] text-primary font-black uppercase tracking-tighter">{u.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-black text-[9px] px-3 py-1 uppercase rounded-full border-slate-200 text-slate-500 flex w-fit items-center gap-2">
                      <Store className="h-3 w-3 text-primary" />
                      {u.role === 'SUPPORT' ? 'AUTORIDAD GLOBAL' : (u.assignedVenue || 'Sede Central')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn("font-black text-[9px] px-3 py-1 uppercase rounded-full", u.role === 'SUPPORT' ? "bg-secondary text-white" : "bg-primary text-white")}>
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right px-10">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleOpenEdit(u)}
                        className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary text-slate-200"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDeleteUser(u.email)}
                        className="h-10 w-10 rounded-xl hover:bg-destructive/10 hover:text-destructive text-slate-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
