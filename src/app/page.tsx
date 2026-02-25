
"use client"

import { 
  BrainCircuit, 
  Search,
  ShoppingCart,
  Bell,
  MoreVertical,
  Package,
  TrendingUp,
  Activity
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { 
  Line, 
  LineChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
} from "recharts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useUser, useDoc, useFirestore, useMemoFirebase } from "@/firebase"
import { doc } from "firebase/firestore"
import { useRouter } from "next/navigation"
import { Checkbox } from "@/components/ui/checkbox"
import { ScrollArea } from "@/components/ui/scroll-area"

// Data inicializada a cero para pruebas
const salesData = [
  { name: "Lun", value: 0 },
  { name: "Mar", value: 0 },
  { name: "Mie", value: 0 },
  { name: "Jue", value: 0 },
  { name: "Vie", value: 0 },
  { name: "Sab", value: 0 },
  { name: "Dom", value: 0 },
]

export default function Dashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const router = useRouter();

  const isSuperUser = user?.email?.toLowerCase() === 'umbralcero7@gmail.com';
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);
  const roleDisplay = profile?.role === 'SUPPORT' || isSuperUser ? 'Soporte Técnico' : (profile?.role || 'Personal');

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto">
      {/* Barra de Navegación Superior */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tighter text-slate-900 uppercase">Dashboard</h1>
        <div className="flex items-center gap-4">
          <div className="relative w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar en el sistema..." 
              className="pl-10 bg-slate-50 border border-slate-100 h-12 rounded-[1.5rem] shadow-none focus-visible:ring-1 focus-visible:ring-primary/20" 
            />
          </div>
          <Button variant="ghost" size="icon" className="rounded-2xl bg-slate-50 h-12 w-12 border border-slate-100">
            <Bell className="h-5 w-5 text-slate-500" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Columna Principal */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Fila de Métricas Superiores */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-4 bg-gradient-to-br from-white to-slate-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor de Activos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black text-primary tracking-tighter">$0</div>
                <p className="text-[10px] text-muted-foreground mt-2 font-bold uppercase">Base ERP</p>
              </CardContent>
            </Card>
            <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-4 bg-gradient-to-br from-white to-slate-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ROI Proyectado</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black text-secondary tracking-tighter">0%</div>
                <p className="text-[10px] text-muted-foreground mt-2 font-bold uppercase">Análisis Cero</p>
              </CardContent>
            </Card>
            <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-4 bg-gradient-to-br from-white to-slate-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Retorno Clientes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black text-slate-900 tracking-tighter">0%</div>
                <p className="text-[10px] text-muted-foreground mt-2 font-bold uppercase">Métrica CRM</p>
              </CardContent>
            </Card>
          </div>

          {/* Gráfico de Análisis ROI */}
          <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-8">
            <CardHeader className="p-0 pb-8 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Análisis de Rendimiento</CardTitle>
                <p className="text-xs text-muted-foreground font-bold">Tendencia semanal de ventas vs costos</p>
              </div>
              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-slate-200 py-1.5 px-4 rounded-full">En Tiempo Real</Badge>
            </CardHeader>
            <CardContent className="h-[300px] w-full p-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={4} 
                    dot={{ r: 6, fill: 'hsl(var(--primary))', strokeWidth: 4, stroke: 'white' }}
                    activeDot={{ r: 10, strokeWidth: 0 }}
                    animationDuration={1500}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Cuadrícula de Accesos Rápidos */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card 
              className="group cursor-pointer shadow-lg hover:shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all p-6"
              onClick={() => router.push('/pos')}
            >
              <CardContent className="p-0 flex flex-col items-center gap-4 text-center">
                <div className="bg-primary/10 h-16 w-16 rounded-[1.5rem] flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-500">
                  <ShoppingCart className="h-8 w-8 text-primary group-hover:text-white" />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-900">Punto de Venta</p>
              </CardContent>
            </Card>
            <Card 
              className="group cursor-pointer shadow-lg hover:shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all p-6"
              onClick={() => router.push('/inventory')}
            >
              <CardContent className="p-0 flex flex-col items-center gap-4 text-center">
                <div className="bg-secondary/10 h-16 w-16 rounded-[1.5rem] flex items-center justify-center group-hover:bg-secondary group-hover:text-white transition-all duration-500">
                  <Package className="h-8 w-8 text-secondary group-hover:text-white" />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-900">Insumos ERP</p>
              </CardContent>
            </Card>
            <Card 
              className="group cursor-pointer shadow-lg hover:shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all p-6"
              onClick={() => router.push('/invoices')}
            >
              <CardContent className="p-0 flex flex-col items-center gap-4 text-center">
                <div className="bg-slate-100 h-16 w-16 rounded-[1.5rem] flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all duration-500">
                  <Activity className="h-8 w-8 text-slate-400 group-hover:text-white" />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-slate-900">Facturación CRM</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Columna Lateral */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Tareas Checklist */}
          <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-8">
            <CardHeader className="pt-0 px-0">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Tareas Pendientes</CardTitle>
              <p className="text-xs text-muted-foreground font-bold italic">Checklist de Auditoría</p>
            </CardHeader>
            <CardContent className="space-y-6 px-0">
              {[
                "Revisar inventario crítico",
                "Autorizar cierres de caja",
                "Auditar facturación electrónica",
                "Sincronizar proveedores",
                "Optimizar ingeniería de menú"
              ].map((task, i) => (
                <div key={i} className="flex items-center space-x-4 group bg-slate-50 p-3 rounded-2xl hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                  <Checkbox id={`task-${i}`} className="h-5 w-5 rounded-lg border-slate-200" />
                  <label 
                    htmlFor={`task-${i}`} 
                    className="text-xs font-bold text-slate-600 cursor-pointer group-hover:text-slate-900 transition-colors uppercase tracking-tight"
                  >
                    {task}
                  </label>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Flujo de Cocina */}
          <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-8">
            <CardHeader className="pt-0 px-0 flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Flujo de Cocina</CardTitle>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 rounded-full">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[300px]">
                <div className="space-y-6 px-0 pb-6">
                  <div className="flex flex-col items-center justify-center py-10 text-center space-y-3 opacity-30">
                    <TrendingUp className="h-10 w-10 text-slate-400" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Sin comandas activas</p>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Strategic Insight Badge */}
          <div className="bg-primary/5 p-8 rounded-[2rem] border border-primary/10 flex items-start gap-5 shadow-inner">
            <BrainCircuit className="h-7 w-7 text-primary shrink-0 mt-1" />
            <div className="space-y-2">
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Sugerencia de Cero</p>
              <p className="text-xs text-slate-600 leading-relaxed font-bold italic">
                "Sistemas listos. Esperando carga de inventario para iniciar análisis de ROI."
              </p>
            </div>
          </div>

        </div>
      </div>

      <div className="pt-16 pb-8 text-center opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">
          AURORA OS • UN PRODUCTO DE UMBRAL CERO
        </p>
      </div>
    </div>
  )
}
