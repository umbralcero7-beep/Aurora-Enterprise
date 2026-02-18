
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
  Wrench
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';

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
              El rol <strong>SUPPORT</strong> está diseñado para personal técnico. Permite el acceso total a la configuración del sistema para resolver incidencias sin afectar las estadísticas operativas del restaurante.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
