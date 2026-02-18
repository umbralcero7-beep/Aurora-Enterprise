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
  Wrench,
  Key,
  ChevronRight,
  ShieldCheck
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
      // Sanitización estricta para el ID del documento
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
        title: "Paso 1 Completado",
        description: `Perfil "${sanitizedId}" guardado localmente. Ahora activa el Paso 2 en Firebase.`,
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
      description: "Email técnico copiado para usar en la Consola de Firebase",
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
          <p className="text-muted-foreground">Gestiona quién accede al sistema y sus permisos operativos.</p>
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
                Registrar Nuevo Empleado
              </DialogTitle>
              <DialogDescription className="text-xs font-medium text-emerald-600 bg-emerald-50 p-2 rounded border border-emerald-100">
                <strong>Paso 1:</strong> Crea el perfil en la base de datos de la aplicación.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">{t.users.username}</Label>
                <Input 
                  placeholder="ej: antonio.mesero" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground">Este será el ID de acceso único.</p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Nombre del Empleado</Label>
                <Input 
                  placeholder="Antonio Rodríguez" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">{t.users.role}</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">Administrador (Control total)</SelectItem>
                    <SelectItem value="WAITER">Mesero (Solo Pedidos/POS)</SelectItem>
                    <SelectItem value="CASHIER">Cajero (POS y Facturas)</SelectItem>
                    <SelectItem value="SUPPORT">Soporte Técnico (Mantenimiento)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email de Reportes (Solo para IA)
                </Label>
                <Input 
                  type="email" 
                  placeholder="empleado@ejemplo.com" 
                  value={reportEmail} 
                  onChange={(e) => setReportEmail(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">Cancelar</Button>
              <Button onClick={handleCreateUser} disabled={loading} className="bg-primary flex-1 font-bold">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Perfil (Paso 1)
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card className="shadow-md overflow-hidden border-primary/10">
            <CardHeader className="bg-muted/30 border-b py-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Listado de Personal Activo
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow>
                    <TableHead className="font-bold">Usuario</TableHead>
                    <TableHead className="font-bold">Rol</TableHead>
                    <TableHead className="font-bold">Email Técnico para Firebase (Paso 2)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                  ) : users?.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-20 text-muted-foreground italic">No hay usuarios registrados. Comienza agregando uno arriba.</TableCell></TableRow>
                  ) : users?.map((u) => (
                    <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-bold text-primary">@{u.username}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'ADMIN' ? 'default' : u.role === 'SUPPORT' ? 'secondary' : 'outline'} className="font-bold px-2 py-0.5">
                          {u.role === 'SUPPORT' && <Wrench className="mr-1 h-3 w-3" />}
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-primary/20 max-w-fit shadow-sm">
                          <code className="text-[11px] font-mono font-bold text-primary">{u.username}@aurora.internal</code>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 hover:bg-primary/10" 
                            onClick={() => copyToClipboard(`${u.username}@aurora.internal`)}
                            title="Copiar email para Firebase"
                          >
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
          <Card className="bg-blue-50 border-blue-200 border-l-4 border-l-blue-500 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-800 flex items-center gap-2 font-bold text-lg">
                <Key className="h-5 w-5" />
                Guía de Activación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-5">
                <div className="flex gap-3">
                  <div className="h-7 w-7 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center shrink-0 font-black text-xs">1</div>
                  <p className="text-[11px] text-blue-900 leading-relaxed">
                    <strong>Paso 1 (App):</strong> Crea el perfil arriba. El sistema guardará sus permisos (Mesero, Cajero, etc.).
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="h-7 w-7 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center shrink-0 font-black text-xs">2</div>
                  <div className="space-y-3">
                    <p className="text-[11px] text-blue-900 leading-relaxed">
                      <strong>Paso 2 (Firebase):</strong> Ve a la Consola y registra el <strong>Email Técnico</strong> para que puedan loguearse.
                    </p>
                    <Button variant="default" size="sm" className="w-full bg-blue-600 hover:bg-blue-700 h-9 text-xs font-bold" asChild>
                      <a href="https://console.firebase.google.com/u/0/project/_/authentication/users" target="_blank">
                        <ExternalLink className="mr-2 h-4 w-4" /> Abrir Consola Firebase
                      </a>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white/80 rounded-xl border border-blue-100 space-y-3 shadow-inner">
                <p className="text-[10px] font-bold text-blue-800 uppercase tracking-widest flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" /> Importante
                </p>
                <p className="text-[11px] text-blue-700 italic leading-relaxed">
                  Si un usuario recibe "Credenciales inválidas", es porque el Paso 2 no se ha completado correctamente en la consola de Google.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}