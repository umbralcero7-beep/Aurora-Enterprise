"use client"

import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Target,
  Download,
  Filter,
  BrainCircuit,
  ArrowRight
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Area,
  AreaChart
} from "recharts"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const emptyData = [
  { name: "Lun", ventas: 0, costos: 0 },
  { name: "Mar", ventas: 0, costos: 0 },
  { name: "Mie", ventas: 0, costos: 0 },
  { name: "Jue", ventas: 0, costos: 0 },
  { name: "Vie", ventas: 0, costos: 0 },
  { name: "Sab", ventas: 0, costos: 0 },
  { name: "Dom", ventas: 0, costos: 0 },
]

export default function ReportsPage() {
  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase font-michroma">
            Inteligencia Estratégica
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Auditoría Híbrida ERP + CRM</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl h-11 border-slate-200 font-bold text-xs uppercase tracking-widest px-6 hover:bg-slate-50">
            <Filter className="mr-2 h-4 w-4" /> Filtros
          </Button>
          <Button variant="outline" className="rounded-xl h-11 border-slate-200 font-bold text-xs uppercase tracking-widest px-6 hover:bg-slate-50">
            <Download className="mr-2 h-4 w-4" /> Exportar PDF
          </Button>
          <Button className="bg-primary hover:bg-primary/90 rounded-xl h-11 px-8 font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20">
            Generar Reporte IA
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { title: "Ventas Netas", value: "$0.00", icon: DollarSign, color: "text-primary", bg: "bg-primary/5" },
          { title: "Margen Operativo", value: "0%", icon: Target, color: "text-secondary", bg: "bg-secondary/5" },
          { title: "Ticket Promedio", value: "$0.00", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-50" },
          { title: "Nuevos Clientes", value: "0", icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
        ].map((stat, i) => (
          <Card key={i} className="rounded-[2rem] border-slate-100 shadow-xl shadow-slate-200/40 p-2 overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.title}</CardTitle>
                <div className={`${stat.bg} ${stat.color} p-2 rounded-xl`}>
                  <stat.icon className="h-4 w-4" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black text-slate-900 tracking-tighter">{stat.value}</div>
              <p className="text-[9px] text-muted-foreground mt-2 font-bold uppercase tracking-tight flex items-center gap-1">
                <TrendingUp className="h-3 w-3" /> Sin datos previos
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <Card className="lg:col-span-8 rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 p-10 bg-white">
          <CardHeader className="p-0 pb-10 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">Rendimiento Operativo</CardTitle>
              <CardDescription className="text-xs font-bold text-slate-400">Ventas vs Costos de Insumos (ERP)</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="rounded-full border-primary/20 text-primary font-black text-[9px] uppercase px-4 py-1.5">Ventas</Badge>
              <Badge variant="outline" className="rounded-full border-secondary/20 text-secondary font-black text-[9px] uppercase px-4 py-1.5">Costos</Badge>
            </div>
          </CardHeader>
          <CardContent className="h-[400px] w-full p-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={emptyData}>
                <defs>
                  <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCostos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '16px' }}
                />
                <Area type="monotone" dataKey="ventas" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorVentas)" strokeWidth={4} />
                <Area type="monotone" dataKey="costos" stroke="hsl(var(--secondary))" fillOpacity={1} fill="url(#colorCostos)" strokeWidth={4} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4 rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 p-10 bg-slate-50/50">
          <CardHeader className="pt-0 px-0">
            <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter font-michroma">IA Cero: Insights</CardTitle>
            <p className="text-xs text-muted-foreground font-bold italic">Consultoría Estratégica</p>
          </CardHeader>
          <CardContent className="px-0 space-y-8 pt-6">
            <div className="p-8 bg-slate-900 text-white rounded-[2rem] shadow-xl space-y-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <div className="flex items-center gap-3 relative z-10">
                <BrainCircuit className="h-6 w-6 text-primary" />
                <h4 className="text-[10px] font-black uppercase tracking-widest">Estado del Motor ROI</h4>
              </div>
              <p className="text-[11px] font-bold italic leading-relaxed text-slate-300 relative z-10">
                "Sin datos de menú cargados. Sube tu archivo Excel en Configuración para activar el análisis de márgenes y lealtad CRM."
              </p>
              <Button variant="outline" className="w-full h-12 rounded-xl border-white/10 text-white hover:bg-white/5 font-black uppercase text-[9px] tracking-widest" onClick={() => router.push('/settings')}>
                Ir a Importación <ArrowRight className="ml-2 h-3 w-3" />
              </Button>
            </div>

            <div className="p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-secondary/10 flex items-center justify-center">
                  <Target className="h-5 w-5 text-secondary" />
                </div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Métrica CRM</h4>
              </div>
              <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                "Base de datos de fidelización inicializada. Listo para capturar datos en POS."
              </p>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary mb-2">Supervisión Activa</p>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Sincronización Aurora</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="text-center pb-8 opacity-20">
        <p className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-400">
          SISTEMA DE AUDITORÍA AVANZADA • AURORA OS
        </p>
      </div>
    </div>
  )
}
