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
  ChevronRight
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
        title: "Paso 1 Completado",
        description: `Perfil guardado. Ahora realiza el Paso 2 en la Consola de Firebase.`,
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
      description: "Email técnico copiado para Firebase",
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
                <strong>Paso 1:</strong> Crea el perfil en la base de datos local.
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
              </div>
              <div className="space-y-2">
                <Label>Nombre real o apodo</Label>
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
                    <SelectItem value="ADMIN">Administrador</SelectItem>
                    <SelectItem value="WAITER">Mesero</SelectItem>
                    <SelectItem value="CASHIER">Cajero</SelectItem>
                    <SelectItem value="SUPPORT">Soporte Técnico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-xs">
                  <Mail className="h-4 w-4" />
                  Email de reportes (Solo para IA)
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
              <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">Cerrar</Button>
              <Button onClick={handleCreateUser} disabled={loading} className="bg-primary flex-1">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                1. Guardar Perfil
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
                Personal del Restaurante
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow>
                    <TableHead className="font-bold">Usuario</TableHead>
                    <TableHead className="font-bold">Rol</TableHead>
                    <TableHead className="font-bold">Email Técnico (Paso 2)</TableHead>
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
                Guía de Activación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center shrink-0 font-bold text-xs">1</div>
                  <p className="text-xs text-blue-900 leading-relaxed">
                    <strong>Paso 1:</strong> Crea al usuario arriba usando el botón <strong>"Agregar Empleado"</strong>.
                  </p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center shrink-0 font-bold text-xs">2</div>
                  <div className="space-y-2">
                    <p className="text-xs text-blue-900 leading-relaxed">
                      <strong>Paso 2 (CRÍTICO):</strong> Ve a tu Consola de Firebase y agrega al usuario con el <strong>Email Técnico</strong> de la tabla.
                    </p>
                    <Button variant="outline" size="sm" className="w-full border-blue-300 text-blue-700 h-8 text-[11px]" asChild>
                      <a href="https://console.firebase.google.com/u/0/project/_/authentication/users" target="_blank">
                        <ExternalLink className="mr-2 h-3 w-3" /> Abrir Consola Firebase
                      </a>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-white/80 rounded border border-blue-100 space-y-2">
                <p className="text-[10px] font-bold text-blue-800 uppercase tracking-widest flex items-center gap-1">
                  <ShieldAlert className="h-3 w-3" /> Recordatorio
                </p>
                <p className="text-[10px] text-blue-700 italic">
                  Si no realizas el Paso 2, el usuario verá el error "auth/invalid-credential" al intentar entrar.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
