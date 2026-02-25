
"use client"

import { useState } from "react"
import { 
  DollarSign, 
  Users, 
  Target,
  TrendingUp,
  BrainCircuit,
  ArrowRight,
  Send,
  Loader2,
  CheckCircle2,
  FileSpreadsheet,
  ArrowUpRight,
  TrendingDown,
  Scale,
  BarChart3,
  PieChart,
  Bot,
  Sparkles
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
  AreaChart,
  CartesianGrid
} from "recharts"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, where, getDocs, doc } from "firebase/firestore"
import { dispatchStrategicReports, type ReportDistributionOutput } from "@/ai/flows/report-distribution-flow"
import { generateExpertBalance, type ExpertBalanceOutput } from "@/ai/flows/expert-balance-report-flow"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import * as XLSX from 'xlsx'
import { useToast } from "@/hooks/use-toast"

const performanceData = [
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
  const { user } = useUser()
  const { toast } = useToast()
  const [dispatching, setDispatching] = useState(false)
  const [dispatchResult, setDispatchResult] = useState<ReportDistributionOutput | null>(null)
  const [generatingExpert, setGeneratingExpert] = useState(false)
  const [expertReport, setExpertReport] = useState<ExpertBalanceOutput | null>(null)

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef)

  const downloadAuditExcel = () => {
    const wb = XLSX.utils.book_new();
    
    const summaryData = [
      { Concepto: "Ventas Totales Brutas", Valor: 0, Estado: "Auditado", Tendencia: "0%" },
      { Concepto: "Costo de Ventas (COGS)", Valor: 0, Estado: "Optimizado", Tendencia: "0%" },
      { Concepto: "Margen de Contribución", Valor: "0%", Estado: "Saludable", Tendencia: "0%" },
      { Concepto: "Mermas Detectadas", Valor: "0%", Estado: "Bajo Control", Tendencia: "0%" },
      { Concepto: "Ticket Promedio", Valor: 0, Estado: "En Meta", Tendencia: "0%" },
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen Ejecutivo");

    const inventoryData = [
      { SKU: "---", Insumo: "Sin Datos", Categoria: "---", Stock: 0, Unidad: "---", CostoUnit: 0, ValorTotal: 0, NivelCritico: 0, Estatus: "PENDIENTE" },
    ];
    const wsInv = XLSX.utils.json_to_sheet(inventoryData);
    XLSX.utils.book_append_sheet(wb, wsInv, "Auditoría Inventario");

    const salesHistory = [
      { Fecha: "---", Dia: "---", Ventas: 0, Costos: 0, ROI: 0 },
    ];
    const wsSales = XLSX.utils.json_to_sheet(salesHistory);
    XLSX.utils.book_append_sheet(wb, wsSales, "Modelado Ventas");

    XLSX.writeFile(wb, "Master_Audit_Aurora_Cero_BI_Ready.xlsx");
  }

  const handleDispatch = async () => {
    if (!db) return
    setDispatching(true)
    setDispatchResult(null)
    try {
      const usersRef = collection(db, "users")
      const q = query(usersRef, where("role", "in", ["ADMIN", "INVENTORY", "FINANCE", "SUPPORT"]))
      const snapshot = await getDocs(q)
      const recipients = snapshot.docs.map(doc => ({
        email: doc.data().email,
        role: doc.data().role,
        displayName: doc.data().displayName,
      }))
      if (recipients.length === 0) {
        recipients.push({ email: 'admin@aurora.com', role: 'ADMIN', displayName: 'Admin Ejecutivo' })
      }
      const result = await dispatchStrategicReports({
        recipients,
        systemState: { inventoryValue: 0, dailySales: 0, pendingOrders: 0 }
      })
      setDispatchResult(result)
      downloadAuditExcel();
      toast({ title: "Auditoría BI Generada", description: "El Master Audit Excel con modelado de datos ha sido descargado." })
    } catch (error) {
      console.error(error)
    } finally {
      setDispatching(false)
    }
  }

  const handleRequestExpertReport = async () => {
    if (!user?.email) return
    setGeneratingExpert(true)
    try {
      const report = await generateExpertBalance({
        recipientEmail: user.email,
        recipientRole: profile?.role || 'SUPPORT'
      })
      setExpertReport(report)
    } catch (error) {
      console.error(error)
    } finally {
      setGeneratingExpert(false)
    }
  }

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1600px] mx-auto font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-50 pb-10">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Inteligencia Estratégica</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Modelación de Datos Cero • Auditoría BI Ready</p>
        </div>
        <div className="flex gap-3">
          <Button className="bg-primary hover:bg-primary/90 rounded-[1.2rem] h-12 px-10 font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20" onClick={handleDispatch} disabled={dispatching}>
            {dispatching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />} Despachar Master Audit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { title: "Ventas Netas", value: "$ 0", icon: DollarSign, color: "text-primary", trend: "Sin actividad" },
          { title: "ROI Proyectado", value: "0%", icon: Target, color: "text-secondary", trend: "Meta: 80%" },
          { title: "Ticket Promedio", value: "$ 0", icon: TrendingUp, color: "text-emerald-500", trend: "Sin tickets" },
          { title: "Retorno CRM", value: "0%", icon: Users, color: "text-blue-500", trend: "LTV Score: ---" },
        ].map((stat, i) => (
          <Card key={i} className="rounded-[2.5rem] border-slate-100 shadow-xl p-2 bg-slate-50/20">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.title}</CardTitle>
                <stat.icon className={cn("h-4 w-4", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-slate-900 tracking-tighter mb-1">{stat.value}</div>
              <p className="text-[9px] text-muted-foreground font-black uppercase tracking-tight">{stat.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          {expertReport ? (
            <Card className="rounded-[3rem] border-slate-100 shadow-2xl overflow-hidden bg-white animate-in zoom-in-95 duration-700">
              <div className="bg-slate-900 p-10 text-white flex justify-between items-start relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="space-y-4 relative z-10">
                  <Badge className="bg-primary text-white font-black text-[10px] px-6 py-2 rounded-full uppercase tracking-widest mb-2">DIAGNÓSTICO SENIOR</Badge>
                  <CardTitle className="text-xl font-black uppercase tracking-tighter">{expertReport.reportTitle}</CardTitle>
                </div>
                <Button variant="ghost" onClick={() => setExpertReport(null)} className="text-slate-500 hover:text-white rounded-full h-12 w-12 p-0 relative z-10">
                  <ArrowRight className="h-6 w-6 rotate-180" />
                </Button>
              </div>
              <CardContent className="p-10 bg-slate-50/20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-orange-600 flex items-center gap-2">
                      <TrendingUp className="h-3 w-3" /> Día Concurrido
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Facturación</p>
                        <p className="text-2xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.busyDayMetrics.revenue)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mermas</p>
                        <p className="text-2xl font-black text-destructive tracking-tighter">{expertReport.busyDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                    <p className="text-[11px] font-bold italic text-slate-500 leading-relaxed">"{expertReport.busyDayMetrics.highlight}"</p>
                  </div>
                  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-600 flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3" /> Día Normal
                    </h4>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Facturación</p>
                        <p className="text-2xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.normalDayMetrics.revenue)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mermas</p>
                        <p className="text-2xl font-black text-emerald-600 tracking-tighter">{expertReport.normalDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                    <p className="text-[11px] font-bold italic text-slate-500 leading-relaxed">"{expertReport.normalDayMetrics.highlight}"</p>
                  </div>
                </div>
                <div className="p-10 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl relative">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <BrainCircuit className="h-32 w-32" />
                  </div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-6">Dictamen Técnico de Cero</h4>
                  <p className="text-lg font-bold italic text-slate-200 leading-relaxed">"{expertReport.expertCommentary}"</p>
                  <div className="mt-8 pt-8 border-t border-white/10 flex gap-4">
                    {expertReport.visualHints.map((hint, i) => (
                      <Badge key={i} variant="outline" className="border-white/20 text-slate-400 font-black text-[8px] uppercase tracking-widest">{hint}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-10 bg-white relative">
              <CardHeader className="p-0 pb-12">
                <CardTitle className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Modelado de Rendimiento Global</CardTitle>
                <CardDescription className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Sincronización semanal de eficiencia de insumos vs flujo de caja.</CardDescription>
              </CardHeader>
              <CardContent className="h-[450px] w-full p-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', fontStyle: 'italic', fontWeight: 700 }} />
                    <Area type="monotone" dataKey="ventas" stroke="hsl(var(--primary))" fill="url(#colorVentas)" strokeWidth={6} dot={{ r: 6, fill: 'white', strokeWidth: 4, stroke: 'hsl(var(--primary))' }} />
                    <Area type="monotone" dataKey="costos" stroke="hsl(var(--secondary))" fill="transparent" strokeWidth={4} strokeDasharray="10 10" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-4 space-y-10">
          <Card className="rounded-[2.5rem] bg-slate-900 text-white p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-black uppercase text-[11px] tracking-[0.2em] text-white">Consultoría Experta</h3>
                  <p className="text-[8px] font-black text-primary uppercase tracking-[0.3em]">Cero Command Center</p>
                </div>
              </div>
              <div className="space-y-6">
                <p className="text-[13px] font-bold italic leading-relaxed text-slate-300">
                  "El ecosistema está en blanco. Una vez registres ventas, generaré un balance experto cruzando COGS y ROI automáticamente."
                </p>
                <Button 
                  className="w-full h-14 bg-primary hover:bg-primary/90 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/20" 
                  onClick={handleRequestExpertReport} 
                  disabled={generatingExpert}
                >
                  {generatingExpert ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <><Sparkles className="mr-2 h-4 w-4" /> Generar Diagnóstico Cero</>
                  )}
                </Button>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-xl p-10 bg-slate-50/30">
            <div className="flex items-center gap-3 mb-8">
               <Scale className="h-6 w-6 text-primary" />
               <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-900">Salud de Inventario</h4>
            </div>
            <div className="space-y-8">
              {[
                { label: "Eficiencia de Stock", val: 0, color: "bg-primary" },
                { label: "Precisión de Auditoría", val: 0, color: "bg-emerald-500" },
                { label: "Mermas (Meta < 3%)", val: 0, color: "bg-orange-500" }
              ].map((m, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">{m.label}</span>
                    <span className="text-slate-900">{m.val}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full transition-all duration-1000", m.color)} style={{ width: `${m.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {dispatchResult && (
            <Card className="rounded-[2.5rem] bg-emerald-50 border-emerald-100 p-8 animate-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3 mb-4">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Audit BI Ready</h4>
              </div>
              <p className="text-[11px] font-bold italic text-emerald-800 leading-relaxed">
                "{dispatchResult.summary}"
              </p>
            </Card>
          )}
        </div>
      </div>

      <div className="pt-16 pb-8 text-center opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">AURORA OPERATING SYSTEM • UN PRODUCTO DE UMBRAL CERO</p>
      </div>
    </div>
  )
}
