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
  Mail, 
  UserPlus, 
  Loader2,
  ExternalLink,
  Copy,
  Check,
  ShieldAlert,
  Info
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
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('WAITER');
  const [reportEmail, setReportEmail] = useState('');

  const usersRef = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "users"), orderBy("username"));
  }, [db]);

  const { data: users, loading: usersLoading } = useCollection(usersRef);

  const handleCreateUser = async () => {
    if (!db || !username) return;
    setLoading(true);
    
    try {
      const userId = username.toLowerCase().trim().replace(/\s+/g, '.');
      const userRef = doc(db, 'users', userId);
      
      await setDoc(userRef, {
        username: userId,
        displayName: displayName || userId,
        role: role,
        reportEmail: reportEmail,
        createdAt: serverTimestamp(),
        lastLogin: null
      }, { merge: true });

      toast({
        title: "Paso 1 Completado",
        description: "Perfil guardado en base de datos. Ahora realiza el Paso 2 en Firebase.",
      });
      
      setIsOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
    toast({
      title: "Copiado",
      description: "Email técnico copiado al portapapeles",
    });
  };

  const resetForm = () => {
    setUsername('');
    setDisplayName('');
    setRole('WAITER');
    setReportEmail('');
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Users className="h-8 w-8" />
            {t.nav.users}
          </h1>
          <p className="text-muted-foreground">{t.users.subtitle}</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-secondary hover:bg-secondary/90 shadow-lg">
              <Plus className="mr-2 h-4 w-4" /> {t.users.newUser}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-primary">
                <UserPlus className="h-5 w-5" />
                {t.users.newUser}
              </DialogTitle>
              <DialogDescription>
                Paso 1: Define los datos básicos del empleado.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{t.users.username}</Label>
                <Input 
                  placeholder="ej: juan.mesero" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground italic">Solo letras, números y puntos. Ej: pablo.ventas</p>
              </div>
              <div className="space-y-2">
                <Label>Nombre Completo</Label>
                <Input 
                  placeholder="Juan Pérez" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t.users.role}</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">{t.users.roles.admin}</SelectItem>
                    <SelectItem value="WAITER">{t.users.roles.waiter}</SelectItem>
                    <SelectItem value="CASHIER">{t.users.roles.cashier}</SelectItem>
                    <SelectItem value="SUPPORT">{t.users.roles.support}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email de Reportes (IA)
                </Label>
                <Input 
                  type="email" 
                  placeholder="juan@gmail.com" 
                  value={reportEmail} 
                  onChange={(e) => setReportEmail(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">{t.common.cancel}</Button>
              <Button onClick={handleCreateUser} disabled={loading} className="bg-primary flex-1">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Perfil
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-md">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Listado de Empleados
              </CardTitle>
              <CardDescription>Perfiles registrados. Usa el "Email Técnico" para activarlos en Firebase.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow>
                    <TableHead className="font-bold">Username</TableHead>
                    <TableHead className="font-bold">Nombre</TableHead>
                    <TableHead className="font-bold">Rol</TableHead>
                    <TableHead className="font-bold">Email Técnico (Paso 2)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                  ) : users?.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-20 text-muted-foreground italic">No hay usuarios creados.</TableCell></TableRow>
                  ) : users?.map((u) => (
                    <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-bold text-primary">@{u.username}</TableCell>
                      <TableCell>{u.displayName}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'ADMIN' ? 'default' : u.role === 'SUPPORT' ? 'secondary' : 'outline'} className="font-black">
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 bg-muted/80 p-2 rounded-lg border border-primary/10 max-w-fit">
                          <code className="text-xs font-mono font-bold text-primary">{u.username}@aurora.internal</code>
                          <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-primary/10" onClick={() => copyToClipboard(`${u.username}@aurora.internal`)}>
                            {copiedId === `${u.username}@aurora.internal` ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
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

        <div className="space-y-6">
          <Card className="bg-orange-50 border-orange-200 shadow-lg border-l-4 border-l-orange-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-orange-800 flex items-center gap-2">
                <ShieldAlert className="h-5 w-5" />
                Activación Obligatoria
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-orange-900 space-y-4">
              <div className="space-y-3 bg-white/50 p-4 rounded-lg border border-orange-100">
                <p className="font-bold underline">Paso 2 (Fuera de la app):</p>
                <ol className="list-decimal list-inside space-y-2">
                  <li>Copia el <strong>Email Técnico</strong> de un usuario (ej: <code className="bg-orange-100 px-1 rounded">pedro@aurora.internal</code>).</li>
                  <li>Ve a la <a href="https://console.firebase.google.com/u/0/project/_/authentication/users" target="_blank" className="text-orange-700 underline font-black hover:text-orange-900">Consola de Firebase</a>.</li>
                  <li>Haz clic en el botón azul <strong>"Add User"</strong>.</li>
                  <li>Pega el email técnico y elige una contraseña.</li>
                  <li>¡Listo! El usuario ya puede entrar con su username.</li>
                </ol>
              </div>
              
              <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold h-12 shadow-md transition-all active:scale-95" asChild>
                <a href="https://console.firebase.google.com/u/0/project/_/authentication/users" target="_blank">
                  <ExternalLink className="mr-2 h-5 w-5" /> Ir a Firebase Console
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                <Info className="h-4 w-4" />
                Seguridad de Acceso
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] leading-relaxed text-muted-foreground">
              El sistema de "Email Técnico" es una capa de compatibilidad. Los empleados <strong>nunca</strong> necesitan saber su email técnico ni tener acceso a un correo real para trabajar. Solo necesitan su <strong>Username</strong> y su <strong>Clave</strong>.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
