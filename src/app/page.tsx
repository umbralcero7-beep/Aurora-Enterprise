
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
  ArrowUpRight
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
  const router = useRouter();

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">Aurora Hub</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Inteligencia Híbrida ERP + CRM</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Consultar a Cero..." 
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
          {/* Cero Strategic Cards - The edge over legacy ERPs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-4 bg-primary text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-white/60 uppercase tracking-widest">Valor de Activos ERP</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black tracking-tighter">$ 0,00</div>
                <p className="text-[9px] mt-3 font-bold uppercase tracking-widest opacity-80 flex items-center gap-1">
                  <Package className="h-3 w-3" /> Auditoría en tiempo real
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-4 bg-white hover:translate-y-[-4px] transition-all duration-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ROI Híbrido Cero</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black text-secondary tracking-tighter">0%</div>
                <p className="text-[9px] text-muted-foreground mt-3 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Target className="h-3 w-3 text-secondary" /> Meta: Optimización de margen
                </p>
              </CardContent>
            </Card>

            <Card className="shadow-xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-4 bg-white hover:translate-y-[-4px] transition-all duration-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lealtad CRM (LTV)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-black text-slate-900 tracking-tighter">0%</div>
                <p className="text-[9px] text-muted-foreground mt-3 font-bold uppercase tracking-widest flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-emerald-500" /> Retorno de clientes
                </p>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-10 bg-white relative overflow-hidden">
            <div className="absolute top-10 right-10 flex gap-2">
              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-primary/20 text-primary py-2 px-6 rounded-full">Operativo</Badge>
              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-secondary/20 text-secondary py-2 px-6 rounded-full">Estratégico</Badge>
            </div>
            <CardHeader className="p-0 pb-10">
              <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tighter">Motor de Rendimiento</CardTitle>
              <p className="text-xs text-muted-foreground font-bold italic">Ventas vs Eficiencia de Insumos</p>
            </CardHeader>
            <CardContent className="h-[350px] w-full p-0">
              <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                <Zap className="h-64 w-64 text-primary" />
              </div>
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
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: ShoppingCart, label: "Punto de Servicio", path: "/pos", bg: "bg-primary/10", color: "text-primary" },
              { icon: Package, label: "Insumos ERP", path: "/inventory", bg: "bg-secondary/10", color: "text-secondary" },
              { icon: Activity, label: "Auditoría Fiscal", path: "/fiscal-control", bg: "bg-slate-100", color: "text-slate-500" },
            ].map((item, i) => (
              <Card 
                key={i}
                className="group cursor-pointer shadow-xl hover:shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-all duration-500 p-8"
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
          {/* Cero Command Center - Decision Engine */}
          <div className="bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="flex items-center gap-4 mb-6 relative z-10">
              <BrainCircuit className="h-8 w-8 text-primary" />
              <h3 className="text-white font-black uppercase text-[11px] tracking-[0.2em]">Cero Command Center</h3>
            </div>
            <div className="space-y-6 relative z-10">
              <p className="text-sm text-slate-300 leading-relaxed font-bold italic">
                "No hay anomalías detectadas. El sistema está listo para procesar la carta. Sube tu Excel en Configuración para activar la optimización de márgenes."
              </p>
              <div className="flex flex-col gap-3">
                <Button className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 font-black text-[10px] uppercase tracking-widest" onClick={() => router.push('/settings')}>
                  Cargar Menú vía Excel <ArrowUpRight className="ml-2 h-3 w-3" />
                </Button>
                <div className="flex items-center gap-2 px-2 pt-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">IA Híbrida Sincronizada</span>
                </div>
              </div>
            </div>
          </div>

          <Card className="shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-10 bg-white">
            <CardHeader className="pt-0 px-0 pb-8 border-b border-slate-50">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Prioridades de Cero</CardTitle>
              <p className="text-xs text-muted-foreground font-bold italic">Checklist Estratégico</p>
            </CardHeader>
            <CardContent className="space-y-6 px-0 pt-8">
              {[
                { task: "Importar platos vía Excel", priority: "Alta" },
                { task: "Cargar stock inicial ERP", priority: "Alta" },
                { task: "Definir metas de ROI", priority: "Media" },
                { task: "Activar perfiles CRM", priority: "Media" }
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

          <Card className="shadow-2xl shadow-slate-200/40 border-slate-100 rounded-[2rem] p-10 bg-slate-50 border-none overflow-hidden text-center">
            <CardContent className="p-0 space-y-6 opacity-40">
              <TrendingUp className="h-16 w-16 mx-auto text-slate-300" />
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Predicción de Demanda</p>
                <p className="text-[11px] font-bold italic text-slate-400">Esperando datos históricos</p>
              </div>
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
