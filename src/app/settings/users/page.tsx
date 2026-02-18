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
  Wrench,
  Key,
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

  const [usernameInput, setUsernameInput] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('WAITER');
  const [reportEmail, setReportEmail] = useState('');

  const usersRef = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "users"), orderBy("username"));
  }, [db]);

  const { data: users, loading: usersLoading } = useCollection(usersRef);

  const handleCreateUser = async () => {
    if (!db || !usernameInput) return;
    setLoading(true);
    
    try {
      // Limpieza profunda: solo minúsculas, números y puntos. Quitamos dominios si se escriben.
      const baseName = usernameInput.toLowerCase().trim().split('@')[0];
      const sanitizedId = baseName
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
        description: `Perfil de ${role} guardado. Ahora actívalo en Firebase.`,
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
      description: "Email técnico copiado correctamente.",
    });
  };

  const resetForm = () => {
    setUsernameInput('');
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
            Gestión de Usuarios
          </h1>
          <p className="text-muted-foreground">Gestiona el personal y los niveles de acceso al sistema.</p>
        </div>
        
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-secondary hover:bg-secondary/90 shadow-lg px-6 font-bold h-11">
              <Plus className="mr-2 h-5 w-5" /> Nuevo Empleado
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-primary">
                <UserPlus className="h-5 w-5" />
                Registrar Nuevo Perfil
              </DialogTitle>
              <DialogDescription className="text-xs font-medium text-emerald-600 bg-emerald-50 p-2 rounded border border-emerald-100">
                <strong>Paso 1:</strong> Crea el perfil en la app. Luego usa el email generado en la consola de Firebase.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Nombre de Usuario (Login)</Label>
                <Input 
                  placeholder="ej: soporte.isaias" 
                  value={usernameInput} 
                  onChange={(e) => setUsernameInput(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground italic">Solo letras, números y puntos. No incluyas @ ni espacios.</p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Nombre para Mostrar</Label>
                <Input 
                  placeholder="Juan Pérez" 
                  value={displayName} 
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Rol en el Sistema</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SUPPORT">Soporte Técnico (Acceso Total)</SelectItem>
                    <SelectItem value="ADMIN">Administrador (Gerente)</SelectItem>
                    <SelectItem value="WAITER">Mesero (POS)</SelectItem>
                    <SelectItem value="CASHIER">Cajero (Facturación)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsOpen(false)} className="flex-1">Cancelar</Button>
              <Button onClick={handleCreateUser} disabled={loading} className="bg-primary flex-1 font-bold">
                {loading ? "Guardando..." : "Guardar Perfil"}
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
                Personal Registrado
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow>
                    <TableHead className="font-bold">Username</TableHead>
                    <TableHead className="font-bold">Rol</TableHead>
                    <TableHead className="font-bold">Email para Firebase (Paso 2)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/></TableCell></TableRow>
                  ) : users?.length === 0 ? (
                    <TableRow><TableCell colSpan={3} className="text-center py-20 text-muted-foreground italic">No hay perfiles creados.</TableCell></TableRow>
                  ) : users?.map((u) => (
                    <TableRow key={u.id} className="hover:bg-muted/50 transition-colors">
                      <TableCell className="font-bold text-primary">@{u.username}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'SUPPORT' ? 'secondary' : u.role === 'ADMIN' ? 'default' : 'outline'} className="font-bold">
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
          <Card className="bg-blue-50 border-blue-200 border-l-4 border-l-blue-500">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-800 flex items-center gap-2 font-bold text-lg">
                <ShieldAlert className="h-5 w-5" />
                Activación de Soporte
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4 text-[11px] text-blue-900 leading-relaxed">
                <p>
                  <strong>1. En esta App:</strong> Crea el usuario con rol "Soporte Técnico".
                </p>
                <p>
                  <strong>2. En Firebase Console:</strong> Crea el usuario usando el email técnico que termina en <strong>@aurora.internal</strong>.
                </p>
                <Button variant="default" size="sm" className="w-full bg-blue-600 hover:bg-blue-700 h-9 text-xs font-bold" asChild>
                  <a href="https://console.firebase.google.com/u/0/project/_/authentication/users" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" /> Ir a Firebase Console
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}