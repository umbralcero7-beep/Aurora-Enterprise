
"use client"

import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  DollarSign, 
  Loader2,
  UserX,
  ShieldCheck,
  History,
  Sparkles,
  ArrowRight,
  Zap,
  Utensils,
  Soup,
  Coffee,
  Users,
  Target,
  BarChart3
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
import { useUser, useDoc, useFirestore } from "@/firebase"
import { doc } from "firebase/firestore"
import { useEffect, useMemo } from "react"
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

  const userProfileRef = useMemo(() => {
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
        <p className="font-bold text-lg animate-pulse">Aurora está sincronizando la cocina híbrida...</p>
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
            Tu cuenta de Gmail (<strong>{user?.email}</strong>) no está autorizada en la plataforma del restaurante.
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
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-headline font-bold text-primary">
              {isSuperUser && !profile ? "Aurora Kitchen Hub (Master)" : t.dashboard.title}
            </h1>
            <Badge variant="secondary" className="animate-pulse bg-secondary/20 text-secondary border-none">
              <Sparkles className="h-3 w-3 mr-1" /> IA Cero Conectada
            </Badge>
          </div>
          <p className="text-muted-foreground italic">
            Integración de Inteligencia ERP y CRM Gastronómica.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-secondary text-secondary hover:bg-secondary/10 font-bold">
            <BarChart3 className="h-4 w-4 mr-2" /> Reportes ERP
          </Button>
          <Button className="bg-primary hover:bg-primary/90 shadow-lg px-6 font-bold">
            <Zap className="h-4 w-4 mr-2 text-secondary" /> Cierre Híbrido
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium opacity-60 uppercase tracking-widest">Valor ERP (Stock)</CardTitle>
            <Soup className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$0.00</div>
            <p className="text-xs text-muted-foreground mt-1">Inventario activo de insumos.</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-secondary shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium opacity-60 uppercase tracking-widest">Fidelización CRM</CardTitle>
            <Users className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0%</div>
            <p className="text-xs text-muted-foreground mt-1">Tasa de retorno de clientes.</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-destructive shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium opacity-60 uppercase tracking-widest">Mermas (Fugas)</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">0.0%</div>
            <p className="text-xs text-muted-foreground mt-1">Pérdida de insumos estimada.</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-600 shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium opacity-60 uppercase tracking-widest">Objetivo Mes</CardTitle>
            <Target className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$0</div>
            <p className="text-xs text-muted-foreground mt-1">Meta de ventas establecida.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-8 space-y-6">
          <Card className="border-none shadow-lg bg-white overflow-hidden">
            <CardHeader className="bg-primary/5 border-b">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center gap-2 text-primary font-bold">
                    <Sparkles className="h-5 w-5 text-secondary" />
                    Estrategia de Cero (IA Híbrida)
                  </CardTitle>
                  <CardDescription>Cero analiza el ERP y CRM para darte ventaja competitiva.</CardDescription>
                </div>
                <Badge variant="outline" className="border-primary text-primary">Beta 2.0</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 bg-muted/40 rounded-2xl border border-dashed space-y-3 transition-colors hover:bg-muted/60">
                  <div className="flex items-center gap-2 text-primary font-bold uppercase text-xs tracking-widest">
                    <TrendingUp className="h-4 w-4" /> Inteligencia ERP
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    "He detectado que el costo del **Salmón** subió un 12%. ¿Quieres que Cero analice si debemos actualizar el precio del plato estrella?"
                  </p>
                  <Button variant="ghost" size="sm" className="text-xs p-0 text-secondary font-bold hover:text-secondary hover:bg-transparent">
                    Ver Análisis de Costos <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
                <div className="p-5 bg-muted/40 rounded-2xl border border-dashed space-y-3 transition-colors hover:bg-muted/60">
                  <div className="flex items-center gap-2 text-primary font-bold uppercase text-xs tracking-widest">
                    <Users className="h-4 w-4" /> Inteligencia CRM
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    "Tus clientes frecuentes de los martes no han venido. Cero sugiere enviar un correo con promoción de 'Happy Hour' para reactivarlos."
                  </p>
                  <Button variant="ghost" size="sm" className="text-xs p-0 text-secondary font-bold hover:text-secondary hover:bg-transparent">
                    Lanzar Campaña CRM <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rendimiento por Sección (ERP)</CardTitle>
              <CardDescription>Análisis de margen bruto vs ventas reales.</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    cursor={{fill: 'transparent'}} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="sales" fill="#1A237E" radius={[4, 4, 0, 0]} name="Ingresos (CRM)" />
                  <Bar dataKey="margin" fill="#008080" radius={[4, 4, 0, 0]} name="Margen (ERP)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 space-y-6">
          <Card className="h-full flex flex-col shadow-md">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="h-5 w-5 opacity-40 text-primary" />
                Flujo de Datos Live
              </CardTitle>
              <CardDescription>Auditoría ERP y CRM en tiempo real.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-6">
              <div className="relative">
                <div className="h-20 w-20 bg-primary/5 rounded-full flex items-center justify-center animate-pulse">
                  <Zap className="h-10 w-10 text-primary opacity-20" />
                </div>
                <div className="absolute -top-2 -right-2 bg-secondary h-6 w-6 rounded-full flex items-center justify-center border-2 border-white">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-secondary opacity-75"></span>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-bold text-primary">Esperando Actividad</p>
                <p className="text-xs text-muted-foreground max-w-[200px] mx-auto italic">
                  Las primeras comandas y registros CRM aparecerán aquí para auditoría inmediata.
                </p>
              </div>
              <Button variant="outline" className="text-primary font-bold border-primary/20 w-full" onClick={() => router.push('/pos')}>
                Ir al Salón (CRM Activo)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
