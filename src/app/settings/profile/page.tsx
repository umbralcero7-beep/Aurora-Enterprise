
'use client';

import { useMemo } from 'react';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useLanguage } from '@/context/language-context';
import { Label } from '@/components/ui/label';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription
} from '@/components/ui/card';
import { User, ShieldCheck, Mail, BadgeCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function ProfilePage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const db = useFirestore();
  
  const userProfileRef = useMemo(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef);

  return (
    <div className="p-8 space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
          <User className="h-8 w-8" />
          {t.profile.title}
        </h1>
        <p className="text-muted-foreground">Gestionado a través de tu cuenta de Google.</p>
      </div>

      <div className="flex flex-col items-center space-y-4 mb-8">
        <Avatar className="h-24 w-24 border-4 border-primary/20 shadow-xl">
          <AvatarImage src={user?.photoURL || ''} />
          <AvatarFallback className="text-2xl bg-primary text-primary-foreground font-bold">
            {user?.displayName?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="text-center">
          <h2 className="text-2xl font-bold">{user?.displayName || profile?.displayName}</h2>
          <p className="text-muted-foreground flex items-center justify-center gap-1">
            <Mail className="h-3 w-3" /> {user?.email}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="bg-muted/30">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Información de Seguridad
          </CardTitle>
          <CardDescription>Detalles de tu perfil y nivel de acceso en Aurora.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Rol Asignado</Label>
              <div>
                <Badge className={profile?.role === 'SUPPORT' ? 'bg-orange-600 text-white' : 'bg-primary text-white'} variant="default">
                  {profile?.role || 'Buscando rol...'}
                </Badge>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-muted-foreground text-xs uppercase tracking-wider font-bold">Estado de Cuenta</Label>
              <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                <BadgeCheck className="h-4 w-4" /> Activa
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
            <p className="text-xs text-blue-800 leading-relaxed italic">
              <strong>Nota:</strong> Tu seguridad y contraseña son gestionadas directamente por Google. Para cambiar tu clave, debes hacerlo desde la configuración de tu cuenta de Gmail.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
