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
  ArrowRight
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from '@/components/Dialog';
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
      // Sanitización estricta idéntica al login para evitar auth/invalid-email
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
        description: `Perfil "@${sanitizedId}" guardado. No olvides realizar el Paso 2 en la Consola de Firebase.`,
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
      description: "Email técnico copiado para Firebase Console",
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
                <p className="text-[10px] text-muted-foreground italic">Se limpiará automáticamente para ser compatible con Firebase Auth.</p>
              </div>
              <div className="space-y-2">
                <Label>Nombre Completo (Pantalla)</Label>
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
              <div className="space-y-2 border-t pt-4">
                <Label className="flex items-center gap-2 text-primary">
                  <Mail className="h-4 w-4" />
                  Email de Reportes (IA)
                </Label>
                <Input 
                  type="email" 
                  placeholder="personal@gmail.com" 
                  value={reportEmail} 
                  onChange={(e) => setReportEmail(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground">Aquí es donde Aurora IA enviará los reportes automatizados.</p>
              </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">{t.common.cancel}</Button>
              <Button onClick={handleCreateUser} disabled={loading} className="bg-primary flex-1">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Paso 1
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
                Usuarios de la Aplicación
              </CardTitle>
              <CardDescription>Usa el "Email Técnico" para activar el acceso en Firebase.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow>
                    <TableHead className="font-bold">Username</TableHead>
                    <TableHead className="font-bold">Rol</TableHead>
                    <TableHead className="font-bold">Email Técnico (Paso 2)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                  ) : users?.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-20 text-muted-foreground italic">No hay usuarios creados.</TableCell></TableRow>
                  ) : users?.map((u) => (
                    <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-bold text-primary">@{u.username}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'ADMIN' ? 'default' : u.role === 'SUPPORT' ? 'secondary' : 'outline'}>
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 bg-primary/5 p-2 rounded-lg border border-primary/20 max-w-fit">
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
          <Card className="bg-orange-50 border-orange-200 shadow-xl border-l-8 border-l-orange-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-orange-800 flex items-center gap-2 font-black">
                <ShieldAlert className="h-6 w-6" />
                ¡Paso 2 Obligatorio!
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-orange-900 font-medium">
                Sin este paso, el usuario verá el error "Usuario o contraseña incorrectos" al intentar entrar.
              </p>
              
              <div className="bg-white/80 p-4 rounded-xl border border-orange-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-orange-800 uppercase">
                  <ArrowRight className="h-3 w-3" /> Guía de Activación
                </div>
                <ol className="text-xs text-orange-900 space-y-3 list-decimal list-inside font-medium">
                  <li><strong>Copia</strong> el Email Técnico de la tabla.</li>
                  <li>Entra a la <strong>Consola de Firebase</strong> abajo.</li>
                  <li>Crea el usuario usando ese <strong>Email</strong> y una <strong>Clave</strong>.</li>
                  <li>¡Ya puede entrar con su username!</li>
                </ol>
              </div>
              
              <Button className="w-full bg-orange-600 hover:bg-orange-700 text-white font-black h-12 shadow-lg" asChild>
                <a href="https://console.firebase.google.com/u/0/project/_/authentication/users" target="_blank">
                  <ExternalLink className="mr-2 h-5 w-5" /> Abrir Firebase Console
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center gap-2 text-primary">
                <Info className="h-4 w-4" />
                Soporte y Seguridad
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[11px] leading-relaxed text-muted-foreground italic">
              Este sistema garantiza que no necesitas correos reales para operar el restaurante, manteniendo la privacidad de tus empleados.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
