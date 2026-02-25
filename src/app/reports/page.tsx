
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
  FileSpreadsheet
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
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from "@/firebase"
import { collection, query, where, getDocs, doc } from "firebase/firestore"
import { dispatchStrategicReports, type ReportDistributionOutput } from "@/ai/flows/report-distribution-flow"
import { generateExpertBalance, type ExpertBalanceOutput } from "@/ai/flows/expert-balance-report-flow"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import * as XLSX from 'xlsx'
import { useToast } from "@/hooks/use-toast"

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
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase">
            Inteligencia Estratégica
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">
            Auditoría Híbrida ERP + CRM • Expert Analysis
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="rounded-xl h-11 border-secondary text-secondary hover:bg-secondary/5 font-black text-xs uppercase tracking-widest px-6"
            onClick={handleRequestExpertReport}
            disabled={generatingExpert}
          >
            {generatingExpert ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Presentation className="mr-2 h-4 w-4" />}
            Balance Experto Cero
          </Button>
          <Button 
            className="bg-primary hover:bg-primary/90 rounded-xl h-11 px-8 font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20"
            onClick={handleDispatch}
            disabled={dispatching}
          >
            {dispatching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Despachar Reportes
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
              <p className="text-[9px] text-muted-foreground mt-2 font-bold uppercase tracking-tight">Sin datos hoy</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {expertReport && (
        <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden bg-slate-50/30 animate-in zoom-in-95 duration-500">
          <CardHeader className="bg-white border-b p-10 flex flex-row justify-between items-start">
            <div className="space-y-2">
              <Badge className="bg-secondary text-white font-black text-[10px] px-4 py-1 rounded-full uppercase tracking-widest mb-4">
                ANÁLISIS POWER BI STYLE
              </Badge>
              <CardTitle className="text-3xl font-black text-slate-900 uppercase tracking-tighter flex items-center gap-4">
                <BrainCircuit className="h-10 w-10 text-primary" />
                {expertReport.reportTitle}
              </CardTitle>
              <p className="text-sm font-bold text-slate-400 italic">"Análisis comparativo de variabilidad operativa by Cero Expert (10+ Years Experience)"</p>
            </div>
            <div className="flex flex-col items-end gap-2">
               <span className="text-[10px] font-black uppercase text-slate-400">Destinatario:</span>
               <span className="text-xs font-bold text-primary">{user?.email}</span>
            </div>
          </CardHeader>
          <CardContent className="p-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">
              {/* Día Concurrido */}
              <div className="bg-white p-8 rounded-[2rem] border border-orange-100 shadow-xl space-y-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                  <Zap className="h-20 w-20 text-orange-500" />
                </div>
                <h4 className="text-lg font-black uppercase text-orange-600 flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" /> Escenario: Día Concurrido
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Venta Proyectada</p>
                    <p className="text-2xl font-black text-slate-900">{formatCurrencyDetailed(expertReport.busyDayMetrics.revenue)}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Merma (ERP)</p>
                    <p className="text-2xl font-black text-destructive">{expertReport.busyDayMetrics.wastePercentage}%</p>
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-500 italic leading-relaxed">"{expertReport.busyDayMetrics.highlight}"</p>
              </div>

              {/* Día Normal */}
              <div className="bg-white p-8 rounded-[2rem] border border-emerald-100 shadow-xl space-y-6 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                  <CheckCircle2 className="h-20 w-20 text-emerald-500" />
                </div>
                <h4 className="text-lg font-black uppercase text-emerald-600 flex items-center gap-2">
                  <PieChart className="h-5 w-5" /> Escenario: Día Normal
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Venta Proyectada</p>
                    <p className="text-2xl font-black text-slate-900">{formatCurrencyDetailed(expertReport.normalDayMetrics.revenue)}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Merma (ERP)</p>
                    <p className="text-2xl font-black text-emerald-600">{expertReport.normalDayMetrics.wastePercentage}%</p>
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-500 italic leading-relaxed">"{expertReport.normalDayMetrics.highlight}"</p>
              </div>
            </div>

            <div className="space-y-8">
              <div className="p-8 bg-slate-900 text-white rounded-[2rem] shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mb-4 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Comentario del Experto Cero
                </h4>
                <p className="text-sm font-bold italic leading-relaxed text-slate-300">
                  "{expertReport.expertCommentary}"
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
                  <h5 className="text-[10px] font-black uppercase text-primary tracking-widest flex items-center gap-2">
                    <Target className="h-4 w-4" /> Acción ROI
                  </h5>
                  <p className="text-[11px] font-bold text-slate-600 leading-relaxed">
                    {expertReport.strategicRecommendation}
                  </p>
                </div>
                <div className="col-span-2 p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                  <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4 flex items-center gap-2">
                    <BarChart className="h-4 w-4" /> Sugerencia de Visualización BI
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {expertReport.visualHints.map((hint, idx) => (
                      <Badge key={idx} variant="outline" className="rounded-xl border-primary/20 text-primary font-black text-[9px] uppercase px-4 py-2">
                        {hint}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-slate-900/5 p-8 flex justify-between items-center border-t">
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-slate-400">
              ESTE REPORTE HA SIDO ENVIADO A TU GMAIL CORPORATIVO
            </p>
            <Button variant="ghost" onClick={() => setExpertReport(null)} className="font-black text-[10px] uppercase text-slate-400">Cerrar Preview</Button>
          </CardFooter>
        </Card>
      )}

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
                          <div className="flex items-center gap-2 mt-2">
                            <FileSpreadsheet className="h-3 w-3 text-emerald-500" />
                            <span className="text-[9px] font-black uppercase text-emerald-600">Archivo Excel Adjunto</span>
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
                <h4 className="text-[10px] font-black uppercase tracking-widest">Consultoría Experta</h4>
              </div>
              <p className="text-[11px] font-bold italic leading-relaxed text-slate-300 relative z-10">
                "He preparado un análisis comparativo estilo BI. Solicita el 'Balance Experto' para visualizar la variabilidad de tu ROI entre días pico y normales."
              </p>
              <Button variant="outline" className="w-full h-12 rounded-xl border-white/10 text-white hover:bg-white/5 font-black uppercase text-[9px] tracking-widest" onClick={handleRequestExpertReport}>
                Generar Balance Experto <ArrowRight className="ml-2 h-3 w-3" />
              </Button>
            </div>

            <div className="p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-emerald-50 flex items-center justify-center">
                  <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                </div>
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Exportación Excel</h4>
              </div>
              <p className="text-[11px] text-slate-500 font-bold leading-relaxed">
                "Los despachos incluyen el Master Audit en formato .xlsx para auditoría externa."
              </p>
              <Button variant="ghost" className="w-full h-10 rounded-xl hover:bg-slate-50 font-black uppercase text-[9px] tracking-widest text-emerald-600" onClick={downloadAuditExcel}>
                Bajar Excel Manual <Download className="ml-2 h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
