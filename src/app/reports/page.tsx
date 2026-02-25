"use client"

import { useState } from "react"
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Target,
  Download,
  Filter,
  BrainCircuit,
  ArrowRight,
  Send,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Mail,
  Wrench
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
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
import { useRouter } from "next/navigation"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query, where, getDocs } from "firebase/firestore"
import { dispatchStrategicReports, type ReportDistributionOutput } from "@/ai/flows/report-distribution-flow"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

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
  const router = useRouter()
  const db = useFirestore()
  const [dispatching, setDispatching] = useState(false)
  const [dispatchResult, setDispatchResult] = useState<ReportDistributionOutput | null>(null)

  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    return collection(db, "supplies")
  }, [db])

  const invoicesRef = useMemoFirebase(() => {
    if (!db) return null
    return collection(db, "invoices")
  }, [db])

  const { data: supplies } = useCollection(suppliesRef)
  const { data: invoices } = useCollection(invoicesRef)

  const handleDispatch = async () => {
    if (!db) return
    setDispatching(true)
    setDispatchResult(null)

    try {
      // 1. Obtener usuarios clave (Incluyendo SUPPORT)
      const usersRef = collection(db, "users")
      const q = query(usersRef, where("role", "in", ["ADMIN", "INVENTORY", "FINANCE", "SUPPORT"]))
      const snapshot = await getDocs(q)
      
      const recipients = snapshot.docs.map(doc => ({
        email: doc.data().email,
        role: doc.data().role,
        displayName: doc.data().displayName,
      }))

      if (recipients.length === 0) {
        // Fallback para pruebas con el nuevo rol
        recipients.push(
          { email: 'admin@aurora.com', role: 'ADMIN', displayName: 'Admin Ejecutivo' },
          { email: 'stock@aurora.com', role: 'INVENTORY', displayName: 'Jefe de Stock' },
          { email: 'finance@aurora.com', role: 'FINANCE', displayName: 'Auditor Finanzas' },
          { email: 'sistemas@aurora.com', role: 'SUPPORT', displayName: 'Líder Sistemas' }
        )
      }

      // 2. Ejecutar flujo de distribución
      const result = await dispatchStrategicReports({
        recipients,
        systemState: {
          inventoryValue: supplies?.reduce((acc, s) => acc + (s.price * s.stock), 0) || 0,
          dailySales: invoices?.reduce((acc, i) => acc + Number(i.total), 0) || 0,
          pendingOrders: 0, // Simulado
        }
      })

      setDispatchResult(result)
    } catch (error) {
      console.error(error)
    } finally {
      setDispatching(false)
    }
  }

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">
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
          <Button 
            className="bg-primary hover:bg-primary/90 rounded-xl h-11 px-8 font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20"
            onClick={handleDispatch}
            disabled={dispatching}
          >
            {dispatching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Despachar Reportes Cero
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { title: "Ventas Netas", value: "$ 0,00", icon: DollarSign, color: "text-primary", bg: "bg-primary/5" },
          { title: "Margen Operativo", value: "0%", icon: Target, color: "text-secondary", bg: "bg-secondary/5" },
          { title: "Ticket Promedio", value: "$ 0,00", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-50" },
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
        <div className="lg:col-span-8 space-y-8">
          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 p-10 bg-white">
            <CardHeader className="p-0 pb-10 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Rendimiento Operativo</CardTitle>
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

          {dispatchResult && (
            <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
              <CardHeader className="bg-slate-900 text-white p-8">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                    <CardTitle className="text-lg font-black uppercase tracking-tighter">Log de Despacho Cero</CardTitle>
                  </div>
                  <Badge className="bg-emerald-500 text-white font-black text-[10px] uppercase px-4 py-1 rounded-full">
                    {dispatchResult.overallStatus}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[300px]">
                  <div className="divide-y divide-slate-50">
                    {dispatchResult.dispatches.map((d, i) => (
                      <div key={i} className="p-6 flex items-start gap-6 hover:bg-slate-50 transition-colors">
                        <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                          {d.role === 'SUPPORT' ? <Wrench className="h-5 w-5 text-primary" /> : <Mail className="h-5 w-5 text-primary" />}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-xs uppercase text-slate-900">{d.email}</span>
                            <Badge variant="outline" className={cn("text-[8px] font-black uppercase border-slate-200", d.role === 'SUPPORT' ? 'border-secondary text-secondary' : '')}>{d.role}</Badge>
                          </div>
                          <p className="text-[11px] font-bold text-slate-500 italic leading-relaxed">
                            "{d.reportPreview}"
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
              <CardFooter className="p-6 bg-slate-50 border-t">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  {dispatchResult.summary}
                </p>
              </CardFooter>
            </Card>
          )}
        </div>

        <Card className="lg:col-span-4 rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 p-10 bg-slate-50/50 h-fit">
          <CardHeader className="pt-0 px-0">
            <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">IA Cero: Insights</CardTitle>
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
    </div>
  )
}
