
"use client"

import { 
  BrainCircuit, 
  Search,
  ShoppingCart,
  Bell,
  Package,
  TrendingUp,
  Activity,
  Target,
  Zap,
  ArrowUpRight,
  Receipt,
  LayoutDashboard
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
import { useRouter } from "next/navigation"
import { Checkbox } from "@/components/ui/checkbox"
import { useLanguage } from "@/context/language-context"

const salesData = [
  { name: "Lun", value: 450000 },
  { name: "Mar", value: 520000 },
  { name: "Mie", value: 480000 },
  { name: "Jue", value: 610000 },
  { name: "Vie", value: 890000 },
  { name: "Sab", value: 1200000 },
  { name: "Dom", value: 950000 },
]

export default function Dashboard() {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-3">
            <LayoutDashboard className="h-7 w-7 text-primary" />
            Resumen Aurora
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">V3.0 • Standard Global de Alto Rendimiento</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Consulta el estado del ecosistema..." 
              className="pl-12 bg-slate-50 border-slate-100 h-14 rounded-[1.5rem] shadow-none font-medium focus:ring-primary/20" 
            />
          </div>
          <Button variant="ghost" size="icon" className="rounded-[1.5rem] bg-slate-50 h-14 w-14 border border-slate-100">
            <Bell className="h-6 w-6 text-slate-500" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="shadow-xl shadow-slate-200/20 border-slate-100 rounded-[2rem] p-4 bg-primary text-white overflow-hidden relative group">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-white/60 uppercase tracking-widest">Ventas del Mes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black tracking-tighter">$ 5.1M</div>
                <p className="text-[9px] mt-3 font-bold uppercase tracking-widest opacity-80 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +12% vs mes pasado
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xl shadow-slate-200/20 border-slate-100 rounded-[2rem] p-4 bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Gastos Auditados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black text-destructive tracking-tighter">$ 1.2M</div>
                <p className="text-[9px] text-muted-foreground mt-3 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Receipt className="h-3 w-3 text-destructive" /> Compras y Reparaciones
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xl shadow-slate-200/20 border-slate-100 rounded-[2rem] p-4 bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Meta de ROI</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black text-slate-900 tracking-tighter">78%</div>
                <p className="text-[9px] text-muted-foreground mt-3 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Target className="h-3 w-3 text-emerald-500" /> Rendimiento en Meta
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-2xl shadow-slate-200/20 border-slate-100 rounded-[2rem] p-10 bg-white relative overflow-hidden">
            <CardHeader className="p-0 pb-10">
              <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tighter">Flujo de Caja Semanal</CardTitle>
              <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Sincronización de Ventas V3.0</p>
            </CardHeader>
            <CardContent className="h-[350px] w-full p-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '20px' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={6} 
                    dot={{ r: 8, fill: 'hsl(var(--primary))', strokeWidth: 4, stroke: 'white' }}
                    activeDot={{ r: 12, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: ShoppingCart, label: t.nav.pos, path: "/pos", bg: "bg-primary/5", color: "text-primary" },
              { icon: Package, label: t.nav.products, path: "/inventory", bg: "bg-secondary/5", color: "text-secondary" },
              { icon: Activity, label: t.nav.fiscalControl, path: "/fiscal-control", bg: "bg-slate-50", color: "text-slate-500" },
            ].map((item, i) => (
              <Card 
                key={i}
                className="group cursor-pointer shadow-xl hover:shadow-2xl shadow-slate-200/20 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all duration-500 p-8"
                onClick={() => router.push(item.path)}
              >
                <CardContent className="p-0 flex flex-col items-center gap-6 text-center">
                  <div className={`${item.bg} h-20 w-20 rounded-[1.8rem] flex items-center justify-center group-hover:bg-slate-900 transition-all duration-700`}>
                    <item.icon className={`h-10 w-10 ${item.color} group-hover:text-white transition-all`} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-900">{item.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-10">
          <div className="bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group border border-white/5">
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <BrainCircuit className="h-8 w-8 text-primary" />
              <h3 className="text-white font-black uppercase text-[11px] tracking-[0.3em]">Cero Command Center</h3>
            </div>
            <div className="space-y-6 relative z-10">
              <p className="text-sm text-slate-300 leading-relaxed font-bold italic">
                "Auditoría V3.0 activa. He integrado los últimos gastos de mantenimiento al balance. La rentabilidad operativa supera el standard regional."
              </p>
              <Button className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20" onClick={() => router.push('/inventory')}>
                Registrar Gasto Técnico <ArrowUpRight className="ml-2 h-3 w-3" />
              </Button>
            </div>
          </div>

          <Card className="shadow-2xl shadow-slate-200/20 border-slate-100 rounded-[2rem] p-10 bg-white">
            <CardHeader className="pt-0 px-0 pb-8 border-b border-slate-50">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Prioridades de Sede</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 px-0 pt-8">
              {[
                { task: "Forecasting de Stock Semanal", priority: "Crítico" },
                { task: "Auditoría de Mermas en Cocina", priority: "Alta" },
                { task: "Revisión de Margen por Plato", priority: "Media" }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between group bg-slate-50/50 p-4 rounded-[1.2rem] hover:bg-white border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                  <div className="flex items-center gap-4">
                    <Checkbox id={`task-${i}`} className="h-6 w-6 rounded-[0.8rem] border-slate-200 data-[state=checked]:bg-primary" />
                    <label htmlFor={`task-${i}`} className="text-xs font-bold text-slate-600 cursor-pointer uppercase tracking-tight">{item.task}</label>
                  </div>
                  <Badge variant="ghost" className="text-[8px] font-black uppercase text-slate-400">{item.priority}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
