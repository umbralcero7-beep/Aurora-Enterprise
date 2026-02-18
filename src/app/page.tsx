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
  ShieldCheck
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
  { name: "Mon", sales: 4000, stock: 2400 },
  { name: "Tue", sales: 3000, stock: 1398 },
  { name: "Wed", sales: 2000, stock: 9800 },
  { name: "Thu", sales: 2780, stock: 3908 },
  { name: "Fri", sales: 1890, stock: 4800 },
  { name: "Sat", sales: 2390, stock: 3800 },
  { name: "Sun", sales: 3490, stock: 4300 },
]

const recentMovements = [
  { id: "1", product: "Hamburguesa Aurora", type: "OUT", qty: 5, time: "10 mins ago", status: "Completed" },
  { id: "2", product: "Cerveza Artesanal", type: "OUT", qty: 12, time: "45 mins ago", status: "Completed" },
  { id: "3", product: "Insumos Carne", type: "IN", qty: 100, time: "2 hours ago", status: "Completed" },
]

export default function Dashboard() {
  const { t } = useLanguage();
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();

  // Identificamos al usuario por la parte local de su email técnico
  const username = useMemo(() => {
    if (!user?.email) return null;
    return user.email.split('@')[0];
  }, [user]);
  
  const userProfileRef = useMemo(() => {
    if (!db || !username) return null;
    return doc(db, "users", username);
  }, [db, username]);

  const { data: profile, loading } = useDoc(userProfileRef);

  useEffect(() => {
    if (!loading && profile) {
      // Redirección inmediata según el rol para agilizar la operativa
      if (profile.role === 'WAITER' || profile.role === 'CASHIER') {
        router.push('/pos');
      }
    }
  }, [profile, loading, router]);

  if (loading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 gap-4 text-primary">
        <Loader2 className="h-10 w-10 animate-spin" />
        <p className="font-bold text-lg animate-pulse">Sincronizando perfil de {username}...</p>
      </div>
    );
  }

  // Caso: No hay perfil en Firestore (Paso 1 no realizado)
  if (!profile) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 text-center space-y-6">
        <div className="bg-destructive/10 p-6 rounded-full">
          <UserX className="h-12 w-12 text-destructive" />
        </div>
        <div className="max-w-md space-y-4">
          <h2 className="text-3xl font-headline font-bold text-primary text-balance">Perfil no configurado</h2>
          <p className="text-muted-foreground">
            El usuario <strong>{username}</strong> está autenticado, pero falta completar su registro en el sistema.
          </p>
          <div className="p-5 bg-card border rounded-xl shadow-sm text-left border-l-4 border-l-primary space-y-3">
            <p className="font-bold text-sm text-primary flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" /> Instrucciones para el Administrador:
            </p>
            <ol className="text-xs space-y-2 list-decimal list-inside text-muted-foreground leading-relaxed">
              <li>Inicia sesión con una cuenta de <strong>ADMIN</strong> o <strong>SUPPORT</strong>.</li>
              <li>Ve a <strong>Gestión de Usuarios</strong>.</li>
              <li>Agrega un nuevo empleado con el nombre exacto: <code className="bg-primary/10 px-1 rounded font-bold text-primary">{username}</code></li>
            </ol>
          </div>
          <Button variant="outline" onClick={() => window.location.reload()} className="w-full h-11">
            Verificar nuevamente
          </Button>
        </div>
      </div>
    );
  }

  // Los ADMIN y SUPPORT ven el Dashboard principal
  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t.dashboard.title}</h1>
          <p className="text-muted-foreground">{t.dashboard.subtitle}</p>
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
            <div className="text-2xl font-bold">$12,450.00</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <span className="text-emerald-500 font-medium flex items-center mr-1">
                <ArrowUpRight className="h-3 w-3" /> +12.5%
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
            <div className="text-2xl font-bold">+1,240</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <span className="text-emerald-500 font-medium flex items-center mr-1">
                <ArrowUpRight className="h-3 w-3" /> +18.2%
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
            <div className="text-2xl font-bold text-destructive">8</div>
            <p className="text-xs text-muted-foreground mt-1">{t.dashboard.safetyThreshold}</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-emerald-600 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.dashboard.warehouses}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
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
            <CardDescription>Últimos movimientos registrados en sala y bodega.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentMovements.map((item) => (
                <div key={item.id} className="flex items-center justify-between space-x-4">
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-full ${item.type === 'IN' ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'}`}>
                      {item.type === 'IN' ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium leading-none">{item.product}</p>
                      <p className="text-xs text-muted-foreground mt-1">{item.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${item.type === 'IN' ? 'text-emerald-600' : 'text-orange-600'}`}>
                      {item.type === 'IN' ? '+' : '-'}{item.qty}
                    </p>
                    <Badge variant="outline" className="text-[10px] h-4 uppercase">{item.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <Button className="w-full mt-6" variant="ghost">{t.dashboard.viewAll}</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}