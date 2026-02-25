
'use client';

import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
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
  
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef);

  return (
    <div className="p-10 space-y-10 max-w-2xl mx-auto font-body">
      <div>
        <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
          <User className="h-8 w-8 text-primary" />
          {t.profile.title}
        </h1>
        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Gestión de identidad Aurora.</p>
      </div>

      <div className="flex flex-col items-center space-y-6 mb-12">
        <Avatar className="h-28 w-28 border-4 border-slate-100 shadow-2xl rounded-[2.5rem]">
          <AvatarImage src={user?.photoURL || ''} className="rounded-[2.5rem]" />
          <AvatarFallback className="text-3xl bg-primary text-white font-black uppercase rounded-[2.5rem]">
            {user?.displayName?.charAt(0) || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{user?.displayName || profile?.displayName}</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center justify-center gap-2">
            <Mail className="h-3 w-3 text-primary" /> {user?.email}
          </p>
        </div>
      </div>

      <Card className="rounded-[2.5rem] border-slate-100 shadow-xl overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
          <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter text-slate-900">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Autoridad y Seguridad
          </CardTitle>
          <CardDescription className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Nivel de acceso en la red Aurora.</CardDescription>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          <div className="grid grid-cols-2 gap-10">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t.profile.role}</Label>
              <div>
                <Badge className={profile?.role === 'SUPPORT' ? 'bg-secondary font-black text-[10px] uppercase rounded-full px-4 py-1' : 'bg-primary font-black text-[10px] uppercase rounded-full px-4 py-1'} variant="default">
                  {profile?.role || 'Buscando rol...'}
                </Badge>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">{t.profile.status}</Label>
              <div className="flex items-center gap-2 text-emerald-500 font-black text-xs uppercase">
                <BadgeCheck className="h-4 w-4" /> Activa y Auditada
              </div>
            </div>
          </div>
          
          <div className="p-6 bg-blue-50 border border-blue-100 rounded-3xl">
            <p className="text-[10px] text-blue-800 font-black leading-relaxed uppercase italic">
              <strong>Nota:</strong> {t.profile.note}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
