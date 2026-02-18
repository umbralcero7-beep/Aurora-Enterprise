
'use client';

import { useState, useMemo } from 'react';
import { useAuth, useUser, useDoc, useFirestore } from '@/firebase';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { useLanguage } from '@/context/language-context';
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
import { useToast } from '@/hooks/use-toast';
import { User, Key, ShieldCheck, Loader2, Mail } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ProfilePage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const username = user?.email?.split('@')[0];

  const userProfileRef = useMemo(() => {
    if (!db || !username) return null
    return doc(db, "users", username)
  }, [db, username])

  const { data: profile } = useDoc(userProfileRef);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !user) return;

    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Error",
        description: t.profile.mismatch,
      });
      return;
    }

    setLoading(true);

    try {
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(user, credential);
      
      await updatePassword(user, newPassword);
      
      toast({
        title: "Success",
        description: t.profile.success,
      });
      
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      console.error(err);
      toast({
        variant: "destructive",
        title: "Error",
        description: t.profile.error,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
          <User className="h-8 w-8" />
          {t.profile.title}
        </h1>
        <p className="text-muted-foreground">{t.profile.subtitle}</p>
      </div>

      <Card>
        <CardHeader className="bg-muted/30">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Información de Cuenta
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider">Username</Label>
              <p className="font-bold text-lg">@{profile?.username || '...'}</p>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider">Rol</Label>
              <div>
                <Badge className={profile?.role === 'SUPPORT' ? 'bg-orange-600' : 'bg-primary'}>
                  {profile?.role || '...'}
                </Badge>
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-muted-foreground text-xs uppercase tracking-wider flex items-center gap-1">
              <Mail className="h-3 w-3" /> Email de Reportes (IA)
            </Label>
            <p className="text-sm italic">{profile?.reportEmail || 'No configurado'}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Key className="h-5 w-5 text-secondary" />
            {t.profile.changePassword}
          </CardTitle>
          <CardDescription>
            Por seguridad, se recomienda cambiar tu clave periódicamente.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleUpdatePassword}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current">{t.profile.currentPassword}</Label>
              <Input 
                id="current" 
                type="password" 
                required 
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new">{t.profile.newPassword}</Label>
              <Input 
                id="new" 
                type="password" 
                required 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm">{t.profile.confirmPassword}</Label>
              <Input 
                id="confirm" 
                type="password" 
                required 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t.profile.updateButton}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
