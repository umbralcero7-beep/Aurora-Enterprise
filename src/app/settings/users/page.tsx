
'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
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
  Mail, 
  UserPlus, 
  Loader2,
  ShieldCheck,
  Wrench,
  UserCheck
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

  const usersRef = useMemo(() => {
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
        createdAt: serverTimestamp(),
        lastLogin: null
      }, { merge: true });

      toast({
        title: "Usuario Autorizado",
        description: `El perfil con rol ${role} ha sido habilitado para ${email}.`,
      });
      
      setIsOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEmailInput('');
    setDisplayName('');
    setRole('WAITER');
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Users className="h-8 w-8" />
            {t.users.title}
          </h1>
          <p className="text-muted-foreground">Registra los correos de Gmail autorizados para entrar al sistema.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-secondary hover:bg-secondary/90 shadow-lg px-6 font-bold h-11">
              <Plus className="mr-2 h-5 w-5" /> {t.users.newUser}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-primary">
                <UserPlus className="h-5 w-5" />
                Nueva Autorización
              </DialogTitle>
              <DialogDescription>
                Ingresa el correo de Gmail exacto del empleado.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Correo de Gmail</Label>
                <Input 
                  type="email"
                  placeholder="ejemplo@gmail.com" 
                  value={emailInput} 
                  onChange={(e) => setEmailInput(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Nombre del Empleado</Label>
                <Input 
                  placeholder="Juan Pérez" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Rol de Acceso</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SUPPORT">{t.users.roles.support}</SelectItem>
                    <SelectItem value="ADMIN">{t.users.roles.admin}</SelectItem>
                    <SelectItem value="WAITER">{t.users.roles.waiter}</SelectItem>
                    <SelectItem value="CASHIER">{t.users.roles.cashier}</SelectItem>
                    <SelectItem value="FINANCE">{t.users.roles.finance}</SelectItem>
                    <SelectItem value="INVENTORY">{t.users.roles.inventory}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="flex gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">Cancelar</Button>
              <Button onClick={handleCreateUser} disabled={loading} className="bg-primary flex-1 font-bold">
                {loading ? "Registrando..." : "Autorizar Acceso"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        <Card className="shadow-md overflow-hidden border-primary/10">
          <CardHeader className="bg-muted/30 border-b py-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-primary" />
              {t.nav.management}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-muted/10">
                <TableRow>
                  <TableHead className="font-bold">Empleado</TableHead>
                  <TableHead className="font-bold">Gmail</TableHead>
                  <TableHead className="font-bold">Rol</TableHead>
                  <TableHead className="font-bold text-right">Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersLoading ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                ) : users?.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-20 text-muted-foreground italic">No hay correos registrados.</TableCell></TableRow>
                ) : users?.map((u) => (
                  <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-bold">{u.displayName}</TableCell>
                    <TableCell className="font-mono text-xs text-primary">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant={u.role === 'SUPPORT' ? 'secondary' : u.role === 'ADMIN' ? 'default' : 'outline'} className="font-bold">
                        {u.role === 'SUPPORT' && <Wrench className="mr-1 h-3 w-3" />}
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge className="bg-emerald-500">HABILITADO</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
