
"use client"

import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  DollarSign, 
  Loader2,
  UserX,
  ShieldCheck,
  History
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

// Datos inicializados en cero
const data = [
  { name: "Mon", sales: 0, stock: 0 },
  { name: "Tue", sales: 0, stock: 0 },
  { name: "Wed", sales: 0, stock: 0 },
  { name: "Thu", sales: 0, stock: 0 },
  { name: "Fri", sales: 0, stock: 0 },
  { name: "Sat", sales: 0, stock: 0 },
  { name: "Sun", sales: 0, stock: 0 },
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
        <p className="font-bold text-lg animate-pulse">Sincronizando perfil...</p>
      </div>
    );
  }

  if (!profile && !isSuperUser) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 text-center space-y-6">
        <div className="bg-destructive/10 p-6 rounded-full">
          <UserX className="h-12 w-12 text-destructive" />
        </div>
        <div className="max-w-md space-y-4">
          <h2 className="text-3xl font-headline font-bold text-primary text-balance">Acceso Denegado</h2>
          <p className="text-muted-foreground">
            Tu cuenta de Gmail (<strong>{user?.email}</strong>) no está autorizada.
          </p>
          <div className="p-5 bg-card border rounded-xl shadow-sm text-left border-l-4 border-l-primary space-y-3">
            <p className="font-bold text-sm text-primary flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Instrucciones:
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Un administrador debe registrar tu correo en la sección de <strong>Gestión de Personal</strong>.
            </p>
          </div>
          <Button variant="outline" onClick={() => window.location.reload()} className="w-full h-11">
            Intentar de nuevo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">
            {isSuperUser && !profile ? "Bienvenido (Acceso Maestro)" : t.dashboard.title}
          </h1>
          <p className="text-muted-foreground">
            {isSuperUser && !profile ? "Iniciando sistema sin registros previos." : t.dashboard.subtitle}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">{t.common.export}</Button>
          <Button className="bg-secondary hover:bg-secondary/90">{t.common.newProduct}</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.totalValue}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$0.00</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <span className="text-muted-foreground font-medium flex items-center mr-1">
                 0%
              </span> 
              {t.dashboard.lastMonth}
            </p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-secondary shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.monthlySales}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <span className="text-muted-foreground font-medium flex items-center mr-1">
                0%
              </span> 
              {t.dashboard.lastMonth}
            </p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-destructive shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.lowStock}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">0</div>
            <p className="text-xs text-muted-foreground mt-1">{t.dashboard.safetyThreshold}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-600 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.warehouses}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground mt-1">{t.dashboard.operational}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>{t.dashboard.salesVsInventory}</CardTitle>
            <CardDescription>Seguimiento semanal de ventas y niveles de stock.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  cursor={{fill: 'transparent'}} 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="sales" fill="#1A237E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="stock" fill="#008080" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>{t.dashboard.recentMovements}</CardTitle>
            <CardDescription>Últimos movimientos registrados.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] flex flex-col items-center justify-center text-center space-y-4 text-muted-foreground">
              <History className="h-12 w-12 opacity-20" />
              <p className="text-sm">No hay movimientos recientes para mostrar.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
