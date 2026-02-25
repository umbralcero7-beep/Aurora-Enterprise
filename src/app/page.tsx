
"use client"

import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  Loader2,
  UserX,
  ShieldCheck,
  History,
  ArrowRight,
  Zap,
  Users,
  Target,
  BrainCircuit,
  Scale
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { 
  Bar, 
  BarChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
} from "recharts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/context/language-context"
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase"
import { doc } from "firebase/firestore"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

const data = [
  { name: "Lun", sales: 400, margin: 240 },
  { name: "Mar", sales: 300, margin: 139 },
  { name: "Mie", sales: 200, margin: 980 },
  { name: "Jue", sales: 278, margin: 390 },
  { name: "Vie", sales: 189, margin: 480 },
  { name: "Sab", sales: 239, margin: 380 },
  { name: "Dom", sales: 349, margin: 430 },
]

export default function Dashboard() {
  const { t } = useLanguage();
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const isSuperUser = user?.email?.toLowerCase() === 'umbralcero7@gmail.com';

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile, loading } = useDoc(userProfileRef);

  useEffect(() => {
    if (!loading) {
      const currentRole = profile?.role || (isSuperUser ? 'SUPPORT' : null);
      if (currentRole === 'WAITER' || currentRole === 'CASHIER') {
        router.push('/pos');
      }
    }
  }, [profile, loading, router, isSuperUser]);

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 gap-4 text-primary">
        <Loader2 className="h-10 w-10 animate-spin" />
        <p className="font-bold text-lg animate-pulse">Aurora está sincronizando el núcleo híbrido...</p>
      </div>
    );
  }

  if (!profile && !isSuperUser) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 text-center space-y-6 text-primary">
        <div className="bg-destructive/10 p-6 rounded-full">
          <UserX className="h-12 w-12 text-destructive" />
        </div>
        <div className="max-w-md space-y-4">
          <h2 className="text-3xl font-headline font-bold text-primary text-balance">Acceso de Personal Denegado</h2>
          <p className="text-muted-foreground">
            Tu cuenta de Gmail (<strong>{user?.email}</strong>) no está autorizada en la plataforma.
          </p>
          <div className="p-5 bg-card border rounded-xl shadow-sm text-left border-l-4 border-l-primary space-y-3">
            <p className="font-bold text-sm text-primary flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Instrucciones:
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              El administrador debe autorizar tu correo en el módulo de personal como Mesero, Cajero o Chef.
            </p>
          </div>
          <Button variant="outline" onClick={() => window.location.reload()} className="w-full h-11">
            Reintentar Acceso
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8 flex flex-col min-h-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-black tracking-tighter text-primary uppercase">
              {isSuperUser && !profile ? "Aurora Master Hub" : t.dashboard.title}
            </h1>
            <Badge className="bg-secondary/20 text-secondary border-none px-3 py-1 font-black text-[10px] uppercase tracking-widest animate-pulse">
              <BrainCircuit className="h-3 w-3 mr-2" /> IA Cero Activa
            </Badge>
          </div>
          <p className="text-muted-foreground font-medium italic">
            Inteligencia Híbrida para Restaurantes.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="border-primary/20 text-primary hover:bg-primary/5 font-black uppercase text-xs tracking-widest h-11">
            <Scale className="h-4 w-4 mr-2" /> Auditoría ERP
          </Button>
          <Button className="bg-primary hover:bg-primary/90 shadow-xl px-8 font-black uppercase text-xs tracking-widest h-11">
            <Zap className="h-4 w-4 mr-2 text-secondary" /> Cierre Estratégico
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary shadow-lg hover:-translate-y-1 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">Insumos (ERP)</CardTitle>
            <Package className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-primary">$0.00</div>
            <p className="text-[10px] font-bold text-muted-foreground mt-2">Valoración de Stock Actual</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-secondary shadow-lg hover:-translate-y-1 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">Lealtad (CRM)</CardTitle>
            <Users className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-secondary">0.0%</div>
            <p className="text-[10px] font-bold text-muted-foreground mt-2">Tasa de Retorno de Clientes</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500 shadow-lg hover:-translate-y-1 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">Mermas (ERP)</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-orange-600">0.0%</div>
            <p className="text-[10px] font-bold text-muted-foreground mt-2">Pérdida Estimada de Insumos</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-600 shadow-lg hover:-translate-y-1 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">LTV Promedio (CRM)</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-emerald-700">$0.00</div>
            <p className="text-[10px] font-bold text-muted-foreground mt-2">Lifetime Value por Cliente</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-12 flex-1">
        <div className="md:col-span-8 space-y-8">
          <Card className="border-none shadow-2xl bg-white overflow-hidden rounded-3xl">
            <CardHeader className="bg-slate-50 border-b p-8">
              <div className="flex justify-between items-center">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-3 text-2xl font-black text-primary uppercase tracking-tighter">
                    <BrainCircuit className="h-7 w-7 text-secondary" />
                    Insights Estratégicos de Cero
                  </CardTitle>
                  <CardDescription className="font-bold text-muted-foreground">Cruces inteligentes entre costos de cocina y hábitos de consumo.</CardDescription>
                </div>
                <Badge variant="outline" className="border-primary text-primary font-black text-[10px] tracking-widest px-4 py-1">GENIUS MODE</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-primary/5 rounded-3xl border border-dashed border-primary/20 space-y-4 hover:bg-primary/10 transition-colors">
                  <div className="flex items-center gap-3 text-primary font-black uppercase text-xs tracking-widest">
                    <Target className="h-5 w-5" /> Ingeniería de Menú
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                    "He detectado que el plato **'Hamburguesa Aurora'** tiene un margen de contribución bajo debido al alza del pan. Sin embargo, es el favorito de tus clientes VIP. Sugiero un ajuste sutil de precio."
                  </p>
                  <Button variant="ghost" size="sm" className="text-xs p-0 text-secondary font-black uppercase hover:text-secondary/80 hover:bg-transparent tracking-widest">
                    Ver Análisis de Márgenes <ArrowRight className="h-3 w-3 ml-2" />
                  </Button>
                </div>
                <div className="p-6 bg-secondary/5 rounded-3xl border border-dashed border-secondary/20 space-y-4 hover:bg-secondary/10 transition-colors">
                  <div className="flex items-center gap-3 text-secondary font-black uppercase text-xs tracking-widest">
                    <Users className="h-5 w-5" /> Retención CRM
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                    "Tus clientes que consumen **Vino Tinto** han bajado su recurrencia. Cero sugiere una noche de cata exclusiva para reactivar este segmento."
                  </p>
                  <Button variant="ghost" size="sm" className="text-xs p-0 text-primary font-black uppercase hover:text-primary/80 hover:bg-transparent tracking-widest">
                    Lanzar Campaña VIP <ArrowRight className="h-3 w-3 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl shadow-xl">
            <CardHeader className="p-8">
              <CardTitle className="text-xl font-black uppercase tracking-tighter">Rendimiento Semanal</CardTitle>
              <CardDescription className="font-bold">Ingresos (CRM) vs. Margen Bruto (ERP).</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] px-8 pb-8">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} fontWeight="bold" tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    cursor={{fill: 'rgba(26, 35, 126, 0.05)'}} 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="sales" fill="#1A237E" radius={[6, 6, 0, 0]} name="Ingresos CRM" />
                  <Bar dataKey="margin" fill="#008080" radius={[6, 6, 0, 0]} name="Margen ERP" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 space-y-8">
          <Card className="h-full flex flex-col shadow-xl rounded-3xl bg-slate-900 text-white overflow-hidden border-none">
            <CardHeader className="bg-white/5 border-b border-white/10 p-8">
              <CardTitle className="flex items-center gap-3 text-lg font-black uppercase tracking-tighter">
                <History className="h-5 w-5 text-secondary" />
                Auditoría Live
              </CardTitle>
              <CardDescription className="text-slate-400 font-bold">Flujo de datos en tiempo real.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center text-center p-10 space-y-8">
              <div className="relative">
                <div className="h-24 w-24 bg-white/5 rounded-[2rem] flex items-center justify-center animate-pulse border border-white/10">
                  <Zap className="h-12 w-12 text-secondary opacity-50" />
                </div>
                <div className="absolute -top-3 -right-3 bg-secondary h-8 w-8 rounded-full flex items-center justify-center border-4 border-slate-900 shadow-xl">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                  <div className="h-2 w-2 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="space-y-4">
                <p className="text-sm font-black uppercase tracking-widest text-secondary">Monitorizando Red</p>
                <p className="text-xs text-slate-400 max-w-[220px] mx-auto leading-relaxed font-medium italic">
                  "Cero está esperando la primera comanda del turno para iniciar el análisis."
                </p>
              </div>
              <Button variant="outline" className="text-white font-black uppercase text-[10px] tracking-widest border-white/20 hover:bg-white/10 w-full h-12" onClick={() => router.push('/pos')}>
                Abrir Punto de Venta
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="pt-12 text-center opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-primary">
          AURORA OS • PROPULSADO POR UMBRAL CERO
        </p>
      </div>
    </div>
  )
}
