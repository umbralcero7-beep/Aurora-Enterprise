"use client"

import { 
  BrainCircuit, 
  Search,
  ShoppingCart,
  Bell,
  Package,
  TrendingUp,
  Activity,
  CheckCircle2,
  ArrowRight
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

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase font-michroma">Dashboard</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Gestión Híbrida Aurora OS</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Buscar en el sistema..." 
              className="pl-12 bg-slate-50 border-slate-100 h-14 rounded-[1.5rem] shadow-none font-medium" 
            />
          </div>
          <Button variant="ghost" size="icon" className="rounded-2xl bg-slate-50 h-14 w-14 border border-slate-100">
            <Bell className="h-6 w-6 text-slate-500" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { label: "Valor de Activos", value: "$0.00", sub: "Base ERP", color: "text-primary" },
              { label: "ROI Proyectado", value: "0%", sub: "Análisis Cero", color: "text-secondary" },
              { label: "Retorno Clientes", value: "0%", sub: "Métrica CRM", color: "text-slate-900" },
            ].map((stat, i) => (
              <Card key={i} className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-4 bg-white hover:translate-y-[-4px] transition-all duration-500">
                <CardHeader className="pb-2">
                  <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-4xl font-black ${stat.color} tracking-tighter`}>{stat.value}</div>
                  <p className="text-[9px] text-muted-foreground mt-3 font-bold uppercase tracking-widest">{stat.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-10 bg-white">
            <CardHeader className="p-0 pb-10 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">Análisis de Rendimiento</CardTitle>
                <p className="text-xs text-muted-foreground font-bold italic">Tendencia semanal de eficiencia operativa</p>
              </div>
              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-[0.2em] border-primary/20 text-primary py-2 px-6 rounded-full">Sistemas Listos</Badge>
            </CardHeader>
            <CardContent className="h-[350px] w-full p-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '20px' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={6} 
                    dot={{ r: 8, fill: 'hsl(var(--primary))', strokeWidth: 4, stroke: 'white' }}
                    activeDot={{ r: 12, strokeWidth: 0 }}
                    animationDuration={2000}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: ShoppingCart, label: "Punto de Venta", path: "/pos", bg: "bg-primary/10", color: "text-primary", hColor: "hover:bg-primary" },
              { icon: Package, label: "Insumos ERP", path: "/inventory", bg: "bg-secondary/10", color: "text-secondary", hColor: "hover:bg-secondary" },
              { icon: Activity, label: "Facturación CRM", path: "/invoices", bg: "bg-slate-100", color: "text-slate-400", hColor: "hover:bg-slate-900" },
            ].map((item, i) => (
              <Card 
                key={i}
                className="group cursor-pointer shadow-xl hover:shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all duration-500 p-8"
                onClick={() => router.push(item.path)}
              >
                <CardContent className="p-0 flex flex-col items-center gap-6 text-center">
                  <div className={`${item.bg} h-20 w-20 rounded-[1.8rem] flex items-center justify-center ${item.hColor} group-hover:text-white transition-all duration-700`}>
                    <item.icon className={`h-10 w-10 ${item.color} group-hover:text-white`} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">{item.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <div className="bg-slate-900 p-10 rounded-[2.5rem] flex items-start gap-6 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-1000" />
            <BrainCircuit className="h-10 w-10 text-primary shrink-0 mt-1" />
            <div className="space-y-3 relative z-10">
              <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">IA Cero Estratégica</p>
              <p className="text-sm text-slate-300 leading-relaxed font-bold italic">
                "Sistemas sincronizados. Sube tu carta vía Excel en Configuración para activar el análisis de ingeniería de menú y ROI."
              </p>
              <div className="flex items-center gap-2 pt-2">
                <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Motor Híbrido Activo</span>
              </div>
            </div>
          </div>

          <Card className="shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-10 bg-white">
            <CardHeader className="pt-0 px-0 pb-8 border-b border-slate-50">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">Tareas Pendientes</CardTitle>
              <p className="text-xs text-muted-foreground font-bold italic">Checklist de Auditoría</p>
            </CardHeader>
            <CardContent className="space-y-6 px-0 pt-8">
              {[
                "Importar carta de platos (Excel)",
                "Cargar inventario inicial",
                "Asignar roles de personal",
                "Configurar tasas impositivas",
                "Activar facturación electrónica"
              ].map((task, i) => (
                <div key={i} className="flex items-center space-x-5 group bg-slate-50/50 p-4 rounded-[1.2rem] hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                  <Checkbox id={`task-${i}`} className="h-6 w-6 rounded-xl border-slate-200 data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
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

          <Card className="shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-10 bg-white overflow-hidden">
            <CardHeader className="pt-0 px-0 pb-6">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">Flujo de Cocina</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[250px]">
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-6 opacity-30">
                  <div className="h-20 w-20 rounded-[1.8rem] bg-slate-100 flex items-center justify-center">
                    <TrendingUp className="h-10 w-10 text-slate-400" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Sin comandas activas</p>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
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
