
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
  TrendingDown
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
import { useRouter } from "next/navigation"
import { useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, where, getDocs, doc } from "firebase/firestore"
import { dispatchStrategicReports, type ReportDistributionOutput } from "@/ai/flows/report-distribution-flow"
import { generateExpertBalance, type ExpertBalanceOutput } from "@/ai/flows/expert-balance-report-flow"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import * as XLSX from 'xlsx'
import { useToast } from "@/hooks/use-toast"

const performanceData = [
  { name: "Lun", ventas: 1200, costos: 400 },
  { name: "Mar", ventas: 1500, costos: 450 },
  { name: "Mie", ventas: 1100, costos: 380 },
  { name: "Jue", ventas: 1800, costos: 500 },
  { name: "Vie", ventas: 2500, costos: 700 },
  { name: "Sab", ventas: 4500, costos: 1200 },
  { name: "Dom", ventas: 3800, costos: 950 },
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
    
    // Sheet 1: Resumen Ejecutivo (KPIs)
    const summaryData = [
      { Concepto: "Ventas Totales Brutas", Valor: "$ 4.500.000,00", Estado: "Auditado", Tendencia: "+12%" },
      { Concepto: "Costo de Ventas (COGS)", Valor: "$ 1.200.000,00", Estado: "Optimizado", Tendencia: "-4%" },
      { Concepto: "Margen de Contribución", Valor: "73%", Estado: "Saludable", Tendencia: "+2%" },
      { Concepto: "Mermas Detectadas", Valor: "2.1%", Estado: "Bajo Control", Tendencia: "-0.5%" },
      { Concepto: "Ticket Promedio", Valor: "$ 42.000,00", Estado: "En Meta", Tendencia: "+5%" },
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen Ejecutivo");

    // Sheet 2: Modelado de Ventas (Para Gráficas de Líneas/Área)
    const salesHistory = [
      { Fecha: "2024-05-01", Dia: "Lun", Ventas: 1200000, Costos: 400000, ROI: 3.0 },
      { Fecha: "2024-05-02", Dia: "Mar", Ventas: 1500000, Costos: 450000, ROI: 3.3 },
      { Fecha: "2024-05-03", Dia: "Mie", Ventas: 1100000, Costos: 380000, ROI: 2.9 },
      { Fecha: "2024-05-04", Dia: "Jue", Ventas: 1800000, Costos: 500000, ROI: 3.6 },
      { Fecha: "2024-05-05", Dia: "Vie", Ventas: 2500000, Costos: 700000, ROI: 3.5 },
      { Fecha: "2024-05-06", Dia: "Sab", Ventas: 4500000, Costos: 1200000, ROI: 3.75 },
      { Fecha: "2024-05-07", Dia: "Dom", Ventas: 3800000, Costos: 950000, ROI: 4.0 },
    ];
    const wsSales = XLSX.utils.json_to_sheet(salesHistory);
    XLSX.utils.book_append_sheet(wb, wsSales, "Modelado Ventas");

    // Sheet 3: Modelado de Inventario (Para Gráficas de Barras)
    const inventoryData = [
      { Categoria: "Carnes", Sku: "RES-001", Insumo: "Proteína Res", Stock: 50, Critico: 10, Valor_Activo: 1250000 },
      { Categoria: "Vegetales", Sku: "VEG-012", Insumo: "Vegetales Mix", Stock: 20, Critico: 5, Valor_Activo: 150000 },
      { Categoria: "Bebidas", Sku: "BEB-99", Insumo: "Bebidas Premium", Stock: 100, Critico: 20, Valor_Activo: 2000000 },
      { Categoria: "Abarrotes", Sku: "ACE-05", Insumo: "Aceites", Stock: 15, Critico: 10, Valor_Activo: 450000 },
    ];
    const wsInv = XLSX.utils.json_to_sheet(inventoryData);
    XLSX.utils.book_append_sheet(wb, wsInv, "Modelado Inventario");

    // Sheet 4: Modelado CRM (Para Gráficas de Pastel/LTV)
    const crmData = [
      { Segmento: "Clientes VIP", Cantidad: 45, LTV_Promedio: 850000, Retorno: "Alto" },
      { Segmento: "Frecuentes", Cantidad: 120, LTV_Promedio: 320000, Retorno: "Medio" },
      { Segmento: "Nuevos", Cantidad: 85, LTV_Promedio: 45000, Retorno: "Bajo" },
      { Segmento: "Inactivos", Cantidad: 30, LTV_Promedio: 12000, Retorno: "Nulo" },
    ];
    const wsCRM = XLSX.utils.json_to_sheet(crmData);
    XLSX.utils.book_append_sheet(wb, wsCRM, "Modelado CRM");

    XLSX.writeFile(wb, "Master_Audit_Aurora_Cero_PowerBI_Ready.xlsx");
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
        systemState: { inventoryValue: 4850000, dailySales: 4500000, pendingOrders: 12 }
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 pb-10">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">Inteligencia Estratégica</h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Modelación de Datos Cero • Auditoría Estilo Power BI</p>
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
          { title: "Ventas Netas", value: "$ 4.5M", icon: DollarSign, color: "text-primary", trend: "Auditado por Cero" },
          { title: "ROI Proyectado", value: "73%", icon: Target, color: "text-secondary", trend: "Meta: 80%" },
          { title: "Ticket Promedio", value: "$ 42k", icon: TrendingUp, color: "text-emerald-500", trend: "Crecimiento: 5%" },
          { title: "Retorno CRM", value: "92%", icon: Users, color: "text-blue-500", trend: "LTV Score: Máximo" },
        ].map((stat, i) => (
          <Card key={i} className="rounded-[2.5rem] border-slate-100 shadow-xl p-2 bg-slate-50/30">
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
              <div className="bg-slate-900 p-10 text-white flex justify-between items-start">
                <div className="space-y-4">
                  <Badge className="bg-primary text-white font-black text-[10px] px-6 py-2 rounded-full uppercase tracking-widest mb-2">DIAGNÓSTICO SENIOR (10+ AÑOS EXP)</Badge>
                  <CardTitle className="text-2xl font-black uppercase tracking-tighter">{expertReport.reportTitle}</CardTitle>
                </div>
                <Button variant="ghost" onClick={() => setExpertReport(null)} className="text-slate-500 hover:text-white rounded-full h-12 w-12 p-0">
                  <ArrowRight className="h-6 w-6 rotate-180" />
                </Button>
              </div>
              <CardContent className="p-10 bg-slate-50/30">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
                  <div className="bg-white p-8 rounded-[2.5rem] border border-orange-100 shadow-xl space-y-6">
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
                  <div className="bg-white p-8 rounded-[2.5rem] border border-emerald-100 shadow-xl space-y-6">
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
                <CardDescription className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Sincronización semanal de eficiencia de insumos vs flujo de caja (Power BI Mode).</CardDescription>
              </CardHeader>
              <CardContent className="h-[450px] w-full p-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: '#94a3b8' }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontStyle: 'italic', fontWeight: 700 }} />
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
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-10">
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-8 w-8 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.3em] text-white">Consultoría Experta Cero</h3>
              </div>
              <div className="space-y-6">
                <p className="text-sm font-bold italic leading-relaxed text-slate-300">
                  "He analizado miles de turnos pico. Mi balance experto desglosa la variabilidad de tu ROI para que tomes decisiones de compra proactivas."
                </p>
                <Button className="w-full h-14 bg-primary hover:bg-primary/90 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/20" onClick={handleRequestExpertReport} disabled={generatingExpert}>
                  {generatingExpert ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <TrendingUp className="mr-2 h-4 w-4" />}
                  Generar Balance Experto <ArrowUpRight className="ml-2 h-3 w-3" />
                </Button>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-10 bg-white">
            <h4 className="font-black text-[10px] uppercase tracking-widest text-slate-400 mb-8 pb-6 border-b border-slate-50">Métricas de Control BI</h4>
            <div className="space-y-8">
              {[
                { label: "Eficiencia de Insumos", val: 88 },
                { label: "Cumplimiento Fiscal", val: 100 },
                { label: "Margen Neto", val: 73 }
              ].map((m, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">{m.label}</span>
                    <span className="text-slate-900">{m.val}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${m.val}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {dispatchResult && (
            <Card className="rounded-[2.5rem] bg-emerald-50 border-emerald-100 p-8 animate-in slide-in-from-bottom-4">
              <div className="flex items-center gap-3 mb-4">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Audit Despachado</h4>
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
