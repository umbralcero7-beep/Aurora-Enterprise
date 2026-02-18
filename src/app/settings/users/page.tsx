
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
  ShieldCheck, 
  Mail, 
  UserPlus, 
  Loader2,
  Settings2,
  Wrench,
  Key,
  Info,
  ExternalLink
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function UserManagementPage() {
  const { t } = useLanguage();
  const db = useFirestore();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form State
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('WAITER');
  const [reportEmail, setReportEmail] = useState('');
  const [password, setPassword] = useState('');

  const usersRef = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "users"), orderBy("username"));
  }, [db]);

  const { data: users, loading: usersLoading } = useCollection(usersRef);

  const handleCreateUser = async () => {
    if (!db || !username) return;
    setLoading(true);
    
    try {
      const userId = username.toLowerCase().trim();
      const userRef = doc(db, 'users', userId);
      
      await setDoc(userRef, {
        username: userId,
        displayName: displayName || userId,
        role: role,
        reportEmail: reportEmail,
        createdAt: serverTimestamp(),
        lastLogin: null
      }, { merge: true });

      setIsOpen(false);
      resetForm();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setUsername('');
    setDisplayName('');
    setRole('WAITER');
    setReportEmail('');
    setPassword('');
  };

  const getRoleIcon = (role: string) => {
    if (role === 'SUPPORT') return <Wrench className="h-3 w-3" />;
    return <ShieldCheck className="h-3 w-3" />;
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
            <Button className="bg-secondary hover:bg-secondary/90">
              <Plus className="mr-2 h-4 w-4" /> {t.users.newUser}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-secondary" />
                {t.users.newUser}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>{t.users.username}</Label>
                <Input 
                  placeholder="ej: pedro.ventas" 
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{t.users.password}</Label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    type="password"
                    placeholder="••••••••" 
                    className="pl-10"
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground italic">{t.users.passwordHint}</p>
              </div>
              <div className="space-y-2">
                <Label>Nombre Completo</Label>
                <Input 
                  placeholder="Pedro Pérez" 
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
                  {t.users.reportEmail}
                </Label>
                <Input 
                  type="email" 
                  placeholder="empleado@email.com" 
                  value={reportEmail} 
                  onChange={(e) => setReportEmail(e.target.value)}
                />
                <p className="text-[10px] text-muted-foreground italic">{t.users.emailHint}</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>{t.common.cancel}</Button>
              <Button onClick={handleCreateUser} disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t.users.create}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Alert className="bg-blue-50 border-blue-200">
        <Info className="h-4 w-4 text-blue-700" />
        <div className="flex-1">
          <AlertTitle className="text-blue-800 font-bold">Instrucción para Administrador</AlertTitle>
          <AlertDescription className="text-blue-700 space-y-2">
            <p>
              Para activar el acceso de un nuevo empleado, crea primero el perfil aquí y luego registra la credencial en la sección de **Authentication** de tu consola de Firebase.
            </p>
            <div className="flex items-center gap-4 mt-2">
              <code className="bg-blue-100 px-2 py-1 rounded text-xs">
                {username || 'usuario'}@aurora.internal
              </code>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-8 text-xs border-blue-300 text-blue-700 hover:bg-blue-100"
                asChild
              >
                <a href="https://console.firebase.google.com/u/0/project/_/authentication/providers" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-3 w-3" /> Abrir Consola de Firebase
                </a>
              </Button>
            </div>
          </AlertDescription>
        </div>
      </Alert>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>{t.users.username}</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>{t.users.role}</TableHead>
                <TableHead className="flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  Report Email (IA)
                </TableHead>
                <TableHead className="text-right">{t.common.search}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                  </TableCell>
                </TableRow>
              ) : users?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                    No hay empleados registrados.
                  </TableCell>
                </TableRow>
              ) : (
                users?.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-mono text-sm font-bold text-primary">@{user.username}</TableCell>
                    <TableCell className="font-medium">{user.displayName}</TableCell>
                    <TableCell>
                      <Badge 
                        variant={user.role === 'ADMIN' || user.role === 'SUPPORT' ? 'default' : 'outline'} 
                        className={`flex w-fit items-center gap-1 ${user.role === 'SUPPORT' ? 'bg-orange-600 text-white' : ''}`}
                      >
                        {getRoleIcon(user.role)}
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm italic">
                      {user.reportEmail || 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon">
                        <Settings2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-primary/5 border-primary/10">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              Configuración de Auditoría de IA
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Aurora IA utiliza los correos electrónicos registrados aquí para enviar el reporte de auditoría diario y el análisis de anomalías al finalizar el turno de cada rol específico.
            </p>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 border-orange-100">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-orange-700">
              <Wrench className="h-5 w-5" />
              Soporte Técnico
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-orange-800 leading-relaxed">
              El rol <strong>SUPPORT</strong> está diseñado para personal técnico. Permite el acceso total a la configuración del sistema para resolver icidencias sin afectar las estadísticas operativas del restaurante.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
