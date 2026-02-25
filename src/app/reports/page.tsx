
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
  
  // Expert Report State
  const [generatingExpert, setGeneratingExpert] = useState(false)
  const [expertReport, setExpertReport] = useState<ExpertBalanceOutput | null>(null)

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef)

  const downloadAuditExcel = () => {
    const reportData = [
      { Concepto: "Ventas Totales Brutas", Valor: "$ 4.500.000", Estado: "Auditado" },
      { Concepto: "Costo de Ventas (COGS)", Valor: "$ 1.250.000", Estado: "Optimizado" },
      { Concepto: "Margen de Contribución", Valor: "72%", Estado: "Saludable" },
      { Concepto: "Mermas Detectadas", Valor: "2.1%", Estado: "Bajo Control" },
      { Concepto: "Ticket Promedio", Valor: "$ 85.000", Estado: "En Meta" },
    ];

    const inventoryData = [
      { Insumo: "Carne de Res", Stock: "45 Kg", Costo: "$ 25.000/Kg", Alerta: "Ninguna" },
      { Insumo: "Cebolla Blanca", Stock: "12 Kg", Costo: "$ 3.500/Kg", Alerta: "Crítica" },
      { Insumo: "Aceite Vegetal", Stock: "20 L", Costo: "$ 8.000/L", Alerta: "Ninguna" },
    ];

    const wb = XLSX.utils.book_new();
    const wsReport = XLSX.utils.json_to_sheet(reportData);
    const wsInventory = XLSX.utils.json_to_sheet(inventoryData);

    XLSX.utils.book_append_sheet(wb, wsReport, "Resumen Ejecutivo");
    XLSX.utils.book_append_sheet(wb, wsInventory, "Auditoría Inventario");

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
        recipients.push(
          { email: 'admin@aurora.com', role: 'ADMIN', displayName: 'Admin Ejecutivo' },
          { email: 'stock@aurora.com', role: 'INVENTORY', displayName: 'Jefe de Stock' },
          { email: 'finance@aurora.com', role: 'FINANCE', displayName: 'Auditor Finanzas' },
          { email: 'sistemas@aurora.com', role: 'SUPPORT', displayName: 'Líder Sistemas' }
        )
      }

      const result = await dispatchStrategicReports({
        recipients,
        systemState: {
          inventoryValue: 0,
          dailySales: 0,
          pendingOrders: 0,
        }
      })

      setDispatchResult(result)
      
      // Simular descarga de Excel enviado
      setTimeout(() => {
        downloadAuditExcel();
        toast({
          title: "Auditoría Excel Generada",
          description: "Se ha descargado una copia del Master Audit enviado a los destinatarios.",
        })
      }, 1500);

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
      {/* Header Estilo Power BI */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 pb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <Presentation className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-slate-900 uppercase">
              Dashboard de Inteligencia Híbrida
            </h1>
          </div>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest italic ml-12">
            Modelación de Datos Cero • Auditoría Estratégica ERP + CRM
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="rounded-[1.2rem] h-12 border-primary text-primary hover:bg-primary/5 font-black text-xs uppercase tracking-widest px-8"
            onClick={handleRequestExpertReport}
            disabled={generatingExpert}
          >
            {generatingExpert ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-5 w-5" />}
            Balance Experto Cero
          </Button>
          <Button 
            className="bg-primary hover:bg-primary/90 rounded-[1.2rem] h-12 px-10 font-black text-xs uppercase tracking-widest shadow-2xl shadow-primary/20"
            onClick={handleDispatch}
            disabled={dispatching}
          >
            {dispatching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Despachar Master Audit
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { title: "Ventas Netas", value: "$ 0,00", icon: DollarSign, color: "text-primary", bg: "bg-primary/5", trend: "0% vs mes ant." },
          { title: "ROI Proyectado", value: "0%", icon: Target, color: "text-secondary", bg: "bg-secondary/5", trend: "Optimización Activa" },
          { title: "Ticket Promedio", value: "$ 0,00", icon: TrendingUp, color: "text-emerald-500", bg: "bg-emerald-50", trend: "Meta: $ 85k" },
          { title: "Retorno CRM", value: "0%", icon: Users, color: "text-blue-500", bg: "bg-blue-50", trend: "LTV Score: 0" },
        ].map((stat, i) => (
          <Card key={i} className="rounded-[2.5rem] border-slate-100 shadow-xl shadow-slate-200/40 p-4 relative overflow-hidden group hover:shadow-2xl transition-all duration-500">
            <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center relative z-10">
                <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.title}</CardTitle>
                <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-black text-slate-900 tracking-tighter mb-2">{stat.value}</div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-tight">{stat.trend}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Charts & Expert Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          
          {/* Expert Balance View - Estilo Power BI Reports */}
          {expertReport ? (
            <Card className="rounded-[3rem] border-slate-100 shadow-2xl overflow-hidden bg-white animate-in zoom-in-95 duration-700">
              <div className="bg-slate-900 p-10 text-white flex justify-between items-start">
                <div className="space-y-4">
                  <Badge className="bg-primary text-white font-black text-[10px] px-6 py-2 rounded-full uppercase tracking-widest mb-2 shadow-lg shadow-primary/20">
                    ANÁLISIS COMPARATIVO DE ALTO NIVEL
                  </Badge>
                  <CardTitle className="text-4xl font-black uppercase tracking-tighter flex items-center gap-4">
                    <BrainCircuit className="h-12 w-12 text-primary animate-pulse" />
                    {expertReport.reportTitle}
                  </CardTitle>
                  <p className="text-sm font-bold text-slate-400 italic">"Cero analizando la variabilidad operativa entre picos de demanda y valles de servicio."</p>
                </div>
                <Button variant="ghost" onClick={() => setExpertReport(null)} className="text-slate-500 hover:text-white hover:bg-white/10 rounded-full h-12 w-12 p-0">
                  <ArrowRight className="h-6 w-6 rotate-180" />
                </Button>
              </div>

              <CardContent className="p-10 bg-slate-50/30">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
                  {/* Escenario Día Concurrido */}
                  <div className="bg-white p-10 rounded-[2.5rem] border border-orange-100 shadow-xl space-y-8 relative group overflow-hidden">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-orange-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                    <div className="flex justify-between items-center relative z-10">
                      <h4 className="text-xl font-black uppercase text-orange-600 flex items-center gap-3 tracking-tighter">
                        <Zap className="h-6 w-6" /> Día Concurrido
                      </h4>
                      <Badge className="bg-orange-100 text-orange-700 border-none rounded-full px-4 py-1.5 font-black text-[9px] uppercase">Presión Máxima</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-6 relative z-10">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Venta Proyectada</p>
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.busyDayMetrics.revenue)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Merma (ERP)</p>
                        <p className="text-3xl font-black text-destructive tracking-tighter">{expertReport.busyDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                    <div className="p-6 bg-orange-50/50 rounded-2xl border border-orange-100 relative z-10">
                      <p className="text-xs font-bold text-orange-900 italic leading-relaxed">"{expertReport.busyDayMetrics.highlight}"</p>
                    </div>
                  </div>

                  {/* Escenario Día Normal */}
                  <div className="bg-white p-10 rounded-[2.5rem] border border-emerald-100 shadow-xl space-y-8 relative group overflow-hidden">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                    <div className="flex justify-between items-center relative z-10">
                      <h4 className="text-xl font-black uppercase text-emerald-600 flex items-center gap-3 tracking-tighter">
                        <CheckCircle2 className="h-6 w-6" /> Día Normal
                      </h4>
                      <Badge className="bg-emerald-100 text-emerald-700 border-none rounded-full px-4 py-1.5 font-black text-[9px] uppercase">Control Total</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-6 relative z-10">
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Venta Proyectada</p>
                        <p className="text-3xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.normalDayMetrics.revenue)}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Merma (ERP)</p>
                        <p className="text-3xl font-black text-emerald-600 tracking-tighter">{expertReport.normalDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                    <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100 relative z-10">
                      <p className="text-xs font-bold text-emerald-900 italic leading-relaxed">"{expertReport.normalDayMetrics.highlight}"</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-10">
                  <div className="p-10 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-primary" />
                    <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-primary mb-6 flex items-center gap-3">
                      <ShieldCheck className="h-5 w-5" /> Dictamen del Experto Cero (10+ Años Exp.)
                    </h4>
                    <p className="text-lg font-bold italic leading-relaxed text-slate-200">
                      "{expertReport.expertCommentary}"
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Card className="rounded-[2rem] border-slate-100 shadow-xl p-8 bg-white">
                      <h5 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2 mb-4">
                        <Target className="h-4 w-4" /> Acción ROI Inmediata
                      </h5>
                      <p className="text-xs font-bold text-slate-600 leading-relaxed italic">
                        "{expertReport.strategicRecommendation}"
                      </p>
                    </Card>
                    <Card className="col-span-2 rounded-[2rem] border-slate-100 shadow-xl p-8 bg-white">
                      <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6 flex items-center gap-2">
                        <BarChart className="h-4 w-4" /> Modelado Sugerido Power BI
                      </h5>
                      <div className="flex flex-wrap gap-3">
                        {expertReport.visualHints.map((hint, idx) => (
                          <Badge key={idx} variant="outline" className="rounded-full border-primary/20 text-primary font-black text-[9px] uppercase px-6 py-2.5 hover:bg-primary hover:text-white transition-all cursor-default">
                            {hint}
                          </Badge>
                        ))}
                      </div>
                    </Card>
                  </div>
                </div>
              </CardContent>
              <div className="bg-slate-50 p-8 flex justify-between items-center border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-[0.3em]">Backup Audit .XLSX Generado</span>
                </div>
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-300">
                  AURORA BI ENGINE v2.5
                </p>
              </div>
            </Card>
          ) : (
            /* Main Performance Area Chart - Modelado BI */
            <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 p-10 bg-white relative">
              <div className="absolute top-10 right-10 flex gap-3">
                <Badge variant="outline" className="rounded-full border-primary/20 text-primary font-black text-[9px] uppercase px-6 py-2 shadow-sm">Ventas Brutas</Badge>
                <Badge variant="outline" className="rounded-full border-secondary/20 text-secondary font-black text-[9px] uppercase px-6 py-2 shadow-sm">Costos ERP</Badge>
              </div>
              <CardHeader className="p-0 pb-12">
                <CardTitle className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Modelado de Rendimiento Global</CardTitle>
                <CardDescription className="text-xs font-bold text-slate-400 italic mt-1">Sincronización semanal de eficiencia de insumos vs flujo de caja.</CardDescription>
              </CardHeader>
              <CardContent className="h-[450px] w-full p-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <defs>
                      <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorCostos" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900 }} 
                      dy={10}
                    />
                    <YAxis hide />
                    <Tooltip 
                      contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', padding: '24px', fontFamily: 'Roboto' }}
                    />
                    <Area type="monotone" dataKey="ventas" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorVentas)" strokeWidth={6} />
                    <Area type="monotone" dataKey="costos" stroke="hsl(var(--secondary))" fillOpacity={1} fill="url(#colorCostos)" strokeWidth={6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Log de Despacho Estilo Power BI List */}
          {dispatchResult && (
            <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-700">
              <CardHeader className="bg-slate-900 text-white p-10">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-5">
                    <div className="h-12 w-12 bg-primary/20 rounded-2xl flex items-center justify-center">
                      <ShieldCheck className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl font-black uppercase tracking-tighter">Log de Despacho Híbrido</CardTitle>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Confirmación de entrega estratégica</p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-500 text-white font-black text-[10px] uppercase px-6 py-2 rounded-full shadow-lg">
                    {dispatchResult.overallStatus}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[400px]">
                  <div className="divide-y divide-slate-50">
                    {dispatchResult.dispatches.map((d, i) => (
                      <div key={i} className="p-8 flex items-start gap-8 hover:bg-slate-50 transition-all group">
                        <div className="h-14 w-14 rounded-2xl bg-primary/5 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          {d.role === 'SUPPORT' ? <Wrench className="h-6 w-6 text-primary" /> : <Mail className="h-6 w-6 text-primary" />}
                        </div>
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="font-black text-sm uppercase text-slate-900">{d.email}</span>
                              <Badge variant="outline" className={cn("text-[8px] font-black uppercase border-slate-200 px-3 py-0.5 rounded-full", d.role === 'SUPPORT' ? 'border-secondary text-secondary' : 'border-primary text-primary')}>{d.role}</Badge>
                            </div>
                            <span className="text-[9px] font-black text-slate-300 uppercase">Enviado Hace 1s</span>
                          </div>
                          <p className="text-xs font-bold text-slate-500 italic leading-relaxed bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                            "{d.reportPreview}"
                          </p>
                          <div className="flex items-center gap-3">
                            <div className="h-2 w-2 rounded-full bg-emerald-500" />
                            <span className="text-[9px] font-black uppercase text-emerald-600 tracking-widest">Master_Audit_Aurora.xlsx Adjunto</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar de Insights BI */}
        <div className="lg:col-span-4 space-y-10">
          <Card className="rounded-[2.5rem] bg-slate-900 text-white p-10 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-10">
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-10 w-10 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.3em] text-white">Consultoría Experta Cero</h3>
              </div>
              
              <div className="space-y-6">
                <p className="text-base font-bold italic leading-relaxed text-slate-300">
                  "Como consultor con una década analizando márgenes, he preparado una modelación comparativa estilo Power BI. Solicita el balance experto para optimizar tu ROI en turnos pico."
                </p>
                <Button 
                  className="w-full h-14 bg-primary hover:bg-primary/90 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-primary/20 group"
                  onClick={handleRequestExpertReport}
                  disabled={generatingExpert}
                >
                  Generar Balance Experto <ArrowUpRight className="ml-2 h-4 w-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </Button>
              </div>

              <div className="pt-8 border-t border-white/10 grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Estado IA</p>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black text-emerald-400 uppercase">Sincronizada</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Nivel Consultor</p>
                  <span className="text-[10px] font-black text-primary uppercase">Senior +10Y</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-10 bg-white">
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-50">
              <div>
                <h4 className="font-black text-lg uppercase tracking-tighter text-slate-900">Métricas de Control</h4>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">KPIs de Auditoría Externa</p>
              </div>
              <Activity className="h-6 w-6 text-primary" />
            </div>
            
            <div className="space-y-8">
              {[
                { label: "Eficiencia de Insumos", value: 0, color: "bg-primary" },
                { label: "Cumplimiento Fiscal", value: 0, color: "bg-emerald-500" },
                { label: "Margen Neto", value: 0, color: "bg-secondary" },
              ].map((kpi, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">{kpi.label}</span>
                    <span className="text-slate-900">{kpi.value}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className={cn("h-full transition-all duration-1000", kpi.color)} style={{ width: `${kpi.value}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 p-6 bg-slate-50 rounded-[1.8rem] border border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                <h5 className="text-[10px] font-black uppercase tracking-widest">Exportación BI</h5>
              </div>
              <p className="text-[11px] text-slate-500 font-bold italic leading-relaxed mb-6">
                "El Master Audit consolida toda la modelación en un archivo .xlsx listo para auditoría externa."
              </p>
              <Button 
                variant="ghost" 
                className="w-full h-12 rounded-xl hover:bg-white border-2 border-transparent hover:border-emerald-100 font-black text-[10px] uppercase tracking-widest text-emerald-600 transition-all"
                onClick={downloadAuditExcel}
              >
                Bajar Excel Manual <Download className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <div className="pt-16 pb-8 text-center opacity-30">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">
          AURORA OPERATING SYSTEM • UN PRODUCTO DE UMBRAL CERO • INTELIGENCIA DE DATOS V2.5
        </p>
      </div>
    </div>
  )
}
