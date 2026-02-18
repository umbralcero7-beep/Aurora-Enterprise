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
  Info,
  ArrowRight,
  Wrench,
  Key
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
      const sanitizedId = username
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]/g, '.')
        .replace(/\.+/g, '.')
        .replace(/^\.|\.$/g, '');

      if (!sanitizedId) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Nombre de usuario no válido.",
        });
        setLoading(false);
        return;
      }

      const userRef = doc(db, 'users', sanitizedId);
      
      await setDoc(userRef, {
        username: sanitizedId,
        displayName: displayName || sanitizedId,
        role: role,
        reportEmail: reportEmail,
        createdAt: serverTimestamp(),
        lastLogin: null
      }, { merge: true });

      toast({
        title: "Paso 1: Perfil Creado",
        description: `Ahora activa el acceso en la Consola de Firebase para @${sanitizedId}.`,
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
      description: "Email técnico copiado para la Consola de Firebase",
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
          <p className="text-muted-foreground">Administra quién entra al sistema y qué funciones puede realizar.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-secondary hover:bg-secondary/90 shadow-lg px-6 font-bold">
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
                <strong>Paso 1:</strong> Crea el perfil en la base de datos de Aurora.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{t.users.username}</Label>
                <Input 
                  placeholder="ej: juan.perez" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground italic">Se convertirá automáticamente en minúsculas y puntos.</p>
              </div>
              <div className="space-y-2">
                <Label>Nombre para mostrar</Label>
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
                    <SelectItem value="ADMIN">{t.users.roles.admin} (Todo)</SelectItem>
                    <SelectItem value="WAITER">{t.users.roles.waiter} (Solo POS)</SelectItem>
                    <SelectItem value="CASHIER">{t.users.roles.cashier} (POS + Facturas)</SelectItem>
                    <SelectItem value="SUPPORT">{t.users.roles.support} (Todo)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email para reportes de IA
                </Label>
                <Input 
                  type="email" 
                  placeholder="gerente@ejemplo.com" 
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

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-md overflow-hidden border-primary/10">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Listado de Personal y Accesos Técnicos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow>
                    <TableHead className="font-bold">Usuario</TableHead>
                    <TableHead className="font-bold">Rol / Módulo</TableHead>
                    <TableHead className="font-bold">Email Técnico (Para Firebase)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                  ) : users?.map((u) => (
                    <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-bold">@{u.username}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'ADMIN' ? 'default' : u.role === 'SUPPORT' ? 'secondary' : 'outline'} className="gap-1">
                          {u.role === 'SUPPORT' && <Wrench className="h-3 w-3" />}
                          {u.role}
                        </Badge>
                        <p className="text-[10px] text-muted-foreground mt-1 italic">
                          {u.role === 'WAITER' ? 'Redirige a POS' : u.role === 'CASHIER' ? 'Redirige a POS' : 'Entra al Dashboard'}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 bg-primary/5 p-1.5 rounded-lg border border-primary/20 max-w-fit">
                          <code className="text-xs font-mono font-bold text-primary">{u.username}@aurora.internal</code>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(`${u.username}@aurora.internal`)}>
                            {copiedId === `${u.username}@aurora.internal` ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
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
          <Card className="bg-blue-50 border-blue-200 border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-800 flex items-center gap-2 font-bold text-lg">
                <Key className="h-5 w-5" />
                Activación en Firebase
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-blue-900 leading-relaxed">
                <strong>Importante:</strong> Crear el usuario aquí solo define su rol. Para que pueda entrar, debes hacer el <strong>Paso 2</strong> en la consola:
              </p>
              <div className="space-y-3">
                <div className="bg-white/80 p-3 rounded border border-blue-200 text-xs">
                  <ol className="list-decimal list-inside space-y-2 text-blue-800">
                    <li>Copia el <strong>Email Técnico</strong> de la tabla.</li>
                    <li>Ve a la pestaña <strong>Authentication</strong> de Firebase.</li>
                    <li>Usa <strong>"Add user"</strong> y pega el email y una clave.</li>
                  </ol>
                </div>
                <Button variant="outline" size="sm" className="w-full border-blue-300 text-blue-700 hover:bg-blue-100" asChild>
                  <a href="https://console.firebase.google.com/u/0/project/_/authentication/users" target="_blank">
                    <ExternalLink className="mr-2 h-3 w-3" /> Abrir Consola de Firebase
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-orange-50 border-orange-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-orange-800 flex items-center gap-2 text-sm font-bold">
                <ShieldAlert className="h-4 w-4" /> Nota de Seguridad
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[11px] text-orange-900">
                Los usuarios de Soporte y Admin tienen acceso total. Asegúrate de asignar los roles de Mesero y Cajero correctamente para limitar el acceso a la configuración sensible.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
