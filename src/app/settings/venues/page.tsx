"use client"

import { useState } from 'react';
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query, orderBy, deleteDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { 
  Store, 
  Plus, 
  Loader2, 
  ShieldCheck,
  Trash2,
  MapPin,
  Pencil,
  Lock,
  Globe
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

export default function VenuesManagementPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [idInput, setIdInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [addressInput, setAddressInput] = useState('');

  // Validar si es soporte real
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);
  const { data: profile } = useDoc(userProfileRef);
  
  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';
  const isSupport = profile?.role === 'SUPPORT' || isSuperUser;

  const venuesRef = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, "businesses"), orderBy("name"));
  }, [db]);

  const { data: venues, isLoading: venuesLoading } = useCollection(venuesRef);

  const handleSaveVenue = async () => {
    if (!db || !idInput || !nameInput) return;
    setLoading(true);
    
    try {
      const venueId = idInput.toLowerCase().trim().replace(/\s+/g, '-');
      const venueRef = doc(db, 'businesses', venueId);
      
      await setDoc(venueRef, {
        id: venueId,
        name: nameInput.trim(),
        address: addressInput.trim(),
        updatedAt: serverTimestamp(),
        createdAt: editingId ? undefined : serverTimestamp(),
      }, { merge: true });

      toast({
        title: editingId ? "Sede Actualizada" : "Nueva Sede Creada",
        description: `El ecosistema ${nameInput} ha sido inyectado correctamente.`,
      });
      
      setIsOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Error de Núcleo",
        description: "No se pudo registrar la nueva unidad de negocio.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenEdit = (v: any) => {
    setEditingId(v.id);
    setIdInput(v.id);
    setNameInput(v.name);
    setAddressInput(v.address || '');
    setIsOpen(true);
  };

  const handleDeleteVenue = async (vid: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'businesses', vid));
      toast({
        title: "Sede Eliminada",
        description: "La unidad ha sido purgada del ecosistema global.",
      });
    } catch (error) {
      console.error(error);
    }
  };

  const resetForm = () => {
    setIdInput('');
    setNameInput('');
    setAddressInput('');
    setEditingId(null);
  };

  if (!isSupport) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center gap-6 bg-slate-50">
        <div className="h-20 w-20 bg-white rounded-[2rem] shadow-xl flex items-center justify-center border border-slate-100">
          <Lock className="h-8 w-8 text-slate-300" />
        </div>
        <div className="text-center">
          <h2 className="text-xl font-black uppercase tracking-tighter text-slate-900">Acceso Restringido</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Solo usuarios de Soporte Aurora pueden gestionar sedes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter flex items-center gap-4">
            <Globe className="h-8 w-8 text-primary" />
            Control de Ecosistemas
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">
            Gestión Global de Sedes y Unidades de Negocio
          </p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 h-14 px-8 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest">
              <Plus className="mr-2 h-5 w-5" /> Inyectar Nueva Sede
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
            <DialogHeader className="space-y-4">
              <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-tighter text-slate-900">
                <Store className="h-6 w-6 text-primary" />
                {editingId ? "Ajustar Sede" : "Inyectar Sede"}
              </DialogTitle>
              <DialogDescription className="text-xs font-bold text-slate-400 italic">
                Define los parámetros de la nueva unidad operativa.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 py-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">ID Técnico (Único)</Label>
                <Input 
                  placeholder="ej: matu-central" 
                  value={idInput} 
                  onChange={(e) => setIdInput(e.target.value)}
                  className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold"
                  disabled={!!editingId}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Nombre de Marca</Label>
                <Input 
                  placeholder="Ej: Matu Restaurante" 
                  value={nameInput} 
                  onChange={(e) => setNameInput(e.target.value)}
                  className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">Dirección Física</Label>
                <Input 
                  placeholder="Calle 123..." 
                  value={addressInput} 
                  onChange={(e) => setAddressInput(e.target.value)}
                  className="h-12 rounded-xl bg-slate-50 border-none px-5 font-bold"
                />
              </div>
            </div>
            <DialogFooter className="flex gap-4">
              <Button variant="ghost" onClick={() => setIsOpen(false)} className="flex-1 font-black text-[10px] uppercase tracking-widest h-12">Cancelar</Button>
              <Button onClick={handleSaveVenue} disabled={loading || !idInput || !nameInput} className="bg-primary hover:bg-primary/90 flex-1 font-black text-[10px] uppercase tracking-widest h-12 rounded-xl shadow-lg shadow-primary/20">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? "Actualizar" : "Confirmar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-2xl shadow-slate-200/40 rounded-[2.5rem] border-slate-100 overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-8 px-10">
          <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter text-slate-900">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Unidades Activas en la Red
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow className="border-b border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest py-6 px-10">Sede ID</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest">Nombre Comercial</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest">Ubicación</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest text-right px-10">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {venuesLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary"/></TableCell></TableRow>
              ) : venues?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-24 text-slate-400 font-bold italic">No hay sedes registradas en el ecosistema.</TableCell></TableRow>
              ) : venues?.map((v) => (
                <TableRow key={v.id} className="hover:bg-slate-50/50 border-b border-slate-50 transition-colors">
                  <TableCell className="px-10 py-6">
                    <code className="font-mono text-[10px] bg-slate-100 px-3 py-1 rounded-lg text-primary font-black uppercase tracking-tighter">{v.id}</code>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-black text-slate-900 uppercase text-xs">{v.name}</span>
                      <span className="text-[8px] text-emerald-500 font-black uppercase tracking-widest flex items-center gap-1"><div className="h-1 w-1 bg-emerald-500 rounded-full animate-pulse"/> Sede Sincronizada</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase truncate max-w-[200px]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {v.address || 'Sin dirección'}
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-10">
                    <div className="flex justify-end gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleOpenEdit(v)}
                        className="h-10 w-10 rounded-xl hover:bg-primary/10 hover:text-primary text-slate-200"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDeleteVenue(v.id)}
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
