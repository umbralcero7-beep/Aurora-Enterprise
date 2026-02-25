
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
  Wrench,
  Presentation,
  PieChart,
  BarChart,
  FileText,
  FileSpreadsheet,
  Activity,
  ArrowUpRight,
  TrendingDown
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
  AreaChart,
  Bar,
  BarChart as ReBarChart,
  CartesianGrid
} from "recharts"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, where, getDocs, doc } from "firebase/firestore"
import { dispatchStrategicReports, type ReportDistributionOutput } from "@/ai/flows/report-distribution-flow"
import { generateExpertBalance, type ExpertBalanceOutput } from "@/ai/flows/expert-balance-report-flow"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import * as XLSX from 'xlsx'
import { useToast } from "@/hooks/use-toast"

const performanceData = [
  { name: "Lun", ventas: 0, costos: 0, eficiencia: 0 },
  { name: "Mar", ventas: 0, costos: 0, eficiencia: 0 },
  { name: "Mie", ventas: 0, costos: 0, eficiencia: 0 },
  { name: "Jue", ventas: 0, costos: 0, eficiencia: 0 },
  { name: "Vie", ventas: 0, costos: 0, eficiencia: 0 },
  { name: "Sab", ventas: 0, costos: 0, eficiencia: 0 },
  { name: "Dom", ventas: 0, costos: 0, eficiencia: 0 },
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
    const reportData = [
      { Concepto: "Ventas Totales Brutas", Valor: "$ 0,00", Estado: "Auditado" },
      { Concepto: "Costo de Ventas (COGS)", Valor: "$ 0,00", Estado: "Optimizado" },
      { Concepto: "Margen de Contribución", Valor: "0%", Estado: "Saludable" },
      { Concepto: "Mermas Detectadas", Valor: "0%", Estado: "Bajo Control" },
      { Concepto: "Ticket Promedio", Valor: "$ 0,00", Estado: "En Meta" },
    ];
    const wb = XLSX.utils.book_new();
    const wsReport = XLSX.utils.json_to_sheet(reportData);
    XLSX.utils.book_append_sheet(wb, wsReport, "Resumen Ejecutivo");
    XLSX.writeFile(wb, "Master_Audit_Aurora_Cero.xlsx");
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
      toast({ title: "Auditoría Excel Generada", description: "Se ha descargado una copia del Master Audit." })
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 pb-10">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Dashboard de Inteligencia Híbrida</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Modelación de Datos Cero • Auditoría Estratégica ERP + CRM</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-[1.2rem] h-12 border-primary text-primary hover:bg-primary/5 font-black text-[10px] uppercase tracking-widest px-8" onClick={handleRequestExpertReport} disabled={generatingExpert}>
            {generatingExpert ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-5 w-5" />} Balance Experto Cero
          </Button>
          <Button className="bg-primary hover:bg-primary/90 rounded-[1.2rem] h-12 px-10 font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/20" onClick={handleDispatch} disabled={dispatching}>
            {dispatching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />} Despachar Master Audit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { title: "Ventas Netas", value: "$ 0,00", icon: DollarSign, color: "text-primary", trend: "0% vs mes ant." },
          { title: "ROI Proyectado", value: "0%", icon: Target, color: "text-secondary", trend: "Optimización Activa" },
          { title: "Ticket Promedio", value: "$ 0,00", icon: TrendingUp, color: "text-emerald-500", trend: "Meta: $ 0" },
          { title: "Retorno CRM", value: "0%", icon: Users, color: "text-blue-500", trend: "LTV Score: 0" },
        ].map((stat, i) => (
          <Card key={i} className="rounded-[2.5rem] border-slate-100 shadow-xl p-4">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.title}</CardTitle>
                <stat.icon className={cn("h-5 w-5", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-slate-900 tracking-tighter mb-2">{stat.value}</div>
              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tight">{stat.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          {expertReport ? (
            <Card className="rounded-[3rem] border-slate-100 shadow-2xl overflow-hidden bg-white animate-in zoom-in-95 duration-700">
              <div className="bg-slate-900 p-10 text-white flex justify-between items-start">
                <div className="space-y-4">
                  <Badge className="bg-primary text-white font-black text-[10px] px-6 py-2 rounded-full uppercase tracking-widest mb-2">ANÁLISIS COMPARATIVO DE ALTO NIVEL</Badge>
                  <CardTitle className="text-3xl font-black uppercase tracking-tighter">{expertReport.reportTitle}</CardTitle>
                </div>
                <Button variant="ghost" onClick={() => setExpertReport(null)} className="text-slate-500 hover:text-white rounded-full h-12 w-12 p-0">
                  <ArrowRight className="h-6 w-6 rotate-180" />
                </Button>
              </div>
              <CardContent className="p-10 bg-slate-50/30">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-orange-100 shadow-xl space-y-6">
                    <h4 className="text-lg font-black uppercase text-orange-600 flex items-center gap-3">Día Concurrido</h4>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Venta</p>
                        <p className="text-2xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.busyDayMetrics.revenue)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Merma</p>
                        <p className="text-2xl font-black text-destructive tracking-tighter">{expertReport.busyDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white p-8 rounded-[2.5rem] border border-emerald-100 shadow-xl space-y-6">
                    <h4 className="text-lg font-black uppercase text-emerald-600 flex items-center gap-3">Día Normal</h4>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Venta</p>
                        <p className="text-2xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.normalDayMetrics.revenue)}</p>
                      </div>
                      <div>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Merma</p>
                        <p className="text-2xl font-black text-emerald-600 tracking-tighter">{expertReport.normalDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-10 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl relative">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-6">Dictamen del Experto Cero</h4>
                  <p className="text-lg font-bold italic text-slate-200">"{expertReport.expertCommentary}"</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-10 bg-white relative">
              <CardHeader className="p-0 pb-12">
                <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tighter">Modelado de Rendimiento Global</CardTitle>
                <CardDescription className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Sincronización semanal de eficiencia de insumos vs flujo de caja.</CardDescription>
              </CardHeader>
              <CardContent className="h-[450px] w-full p-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <XAxis dataKey="name" hide />
                    <YAxis hide />
                    <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)' }} />
                    <Area type="monotone" dataKey="ventas" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1} strokeWidth={6} />
                    <Area type="monotone" dataKey="costos" stroke="hsl(var(--secondary))" fill="hsl(var(--secondary))" fillOpacity={0.1} strokeWidth={6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-4 space-y-10">
          <Card className="rounded-[2.5rem] bg-slate-900 text-white p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-10">
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-10 w-10 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.3em] text-white">Consultoría Experta Cero</h3>
              </div>
              <div className="space-y-6">
                <p className="text-sm font-bold italic leading-relaxed text-slate-300">
                  "Como consultor con una década analizando márgenes, he preparado una modelación comparativa estilo Power BI. Solicita el balance experto para optimizar tu ROI en turnos pico."
                </p>
                <Button className="w-full h-14 bg-primary hover:bg-primary/90 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/20" onClick={handleRequestExpertReport} disabled={generatingExpert}>
                  Generar Balance Experto <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-10 bg-white">
            <h4 className="font-black text-lg uppercase tracking-tighter text-slate-900 mb-8 pb-6 border-b border-slate-50">Métricas de Control</h4>
            <div className="space-y-8">
              {["Eficiencia de Insumos", "Cumplimiento Fiscal", "Margen Neto"].map((label, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-slate-900">0%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary w-0 transition-all duration-1000" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="pt-16 pb-8 text-center opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">AURORA OPERATING SYSTEM • UN PRODUCTO DE UMBRAL CERO</p>
      </div>
    </div>
  )
}
