"use client"

import { useState, useEffect } from "react"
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
  Sparkles,
  Search,
  MessageSquare,
  ShieldCheck,
  Zap,
  Terminal,
  WifiOff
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
  CartesianGrid
} from "recharts"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRouter } from "next/navigation"
import { useFirestore, useMemoFirebase, useUser, useDoc, useCollection } from "@/firebase"
import { collection, query, where, getDocs, doc } from "firebase/firestore"
import { dispatchStrategicReports, type ReportDistributionOutput } from "@/ai/flows/report-distribution-flow"
import { generateExpertBalance, type ExpertBalanceOutput } from "@/ai/flows/expert-balance-report-flow"
import { analyzeInventory, type InventoryAnalystOutput } from "@/ai/flows/inventory-analyst-flow"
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

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function ReportsPage() {
  const router = useRouter()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [isOnline, setIsOnline] = useState(true)
  
  useEffect(() => {
    setIsOnline(navigator.onLine)
    const h = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', h)
    window.addEventListener('offline', h)
    return () => {
      window.removeEventListener('online', h)
      window.removeEventListener('offline', h)
    }
  }, [])

  const [dispatching, setDispatching] = useState(false)
  const [generatingExpert, setGeneratingExpert] = useState(false)
  const [expertReport, setExpertReport] = useState<ExpertBalanceOutput | null>(null)
  const [chatInput, setChatInput] = useState("")
  const [chatLoading, setChatLoading] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Sincronización establecida. Soy Cero, tu consultor estratégico. ¿Qué sección del inventario o balance de ROI deseas auditar?" }
  ])

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null
    return doc(db, "users", user.email.toLowerCase())
  }, [db, user?.email])

  const { data: profile } = useDoc(userProfileRef)

  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    return collection(db, "supplies")
  }, [db])

  const { data: supplies } = useCollection(suppliesRef)

  const downloadAuditExcel = () => {
    const wb = XLSX.utils.book_new();
    const summaryData = [{ Concepto: "Ventas Totales Brutas", Valor: 0, Estado: "Auditado", Tendencia: "0%" }];
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen Ejecutivo");
    XLSX.writeFile(wb, "Master_Audit_Aurora_Cero_BI_Ready.xlsx");
  }

  const handleDispatch = async () => {
    if (!db || !isOnline) {
      toast({ variant: "destructive", title: "Sin Conexión", description: "Se requiere internet." })
      return
    }
    setDispatching(true)
    try {
      downloadAuditExcel();
      toast({ title: "Auditoría BI Generada" })
    } catch (error) { console.error(error) } finally { setDispatching(false) }
  }

  const handleRequestExpertReport = async () => {
    if (!user?.email || !isOnline) return
    setGeneratingExpert(true)
    try {
      const report = await generateExpertBalance({
        recipientEmail: user.email,
        recipientRole: profile?.role || 'SUPPORT'
      })
      setExpertReport(report)
    } catch (error) { console.error(error) } finally { setGeneratingExpert(false) }
  }

  const handleChatSend = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!chatInput.trim() || chatLoading || !isOnline) return
    const userMsg: Message = { role: 'user', content: chatInput }
    setMessages(prev => [...prev, userMsg])
    setChatInput("")
    setChatLoading(true)
    try {
      const res = await analyzeInventory({ query: userMsg.content, currentInventory: supplies || [] })
      setMessages(prev => [...prev, { role: 'assistant', content: res.response }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Interrupción en el enlace. Protocolo local activo." }])
    } finally { setChatLoading(false) }
  }

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 bg-white min-h-full max-w-[1600px] mx-auto font-body">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-slate-50 pb-6 md:pb-10">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase">Inteligencia Estratégica</h1>
          <p className="text-[9px] md:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Cero Command Center</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full lg:w-auto">
          <div className={cn("flex-1 lg:flex-none px-4 py-3 rounded-[1.2rem] border flex items-center justify-center gap-3", isOnline ? "bg-primary/10 border-primary/20" : "bg-orange-500/10 border-orange-500/20")}>
            {isOnline ? <ShieldCheck className="h-4 w-4 text-primary" /> : <WifiOff className="h-4 w-4 text-orange-500" />}
            <span className={cn("text-[9px] font-black uppercase tracking-[0.2em]", isOnline ? "text-primary" : "text-orange-500")}>
              {isOnline ? "Online" : "Offline"}
            </span>
          </div>
          <Button 
            className="flex-1 lg:flex-none bg-primary hover:bg-primary/90 rounded-[1.2rem] h-12 px-6 md:px-10 font-black text-[9px] uppercase tracking-widest shadow-xl" 
            onClick={handleDispatch} 
            disabled={dispatching || !isOnline}
          >
            {dispatching ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <Send className="mr-2 h-3 w-3" />} Despachar BI
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        {[
          { title: "Ventas Netas", value: "$ 0", icon: DollarSign, color: "text-primary" },
          { title: "ROI Proyectado", value: "0%", icon: Target, color: "text-secondary" },
          { title: "Ticket Promedio", value: "$ 0", icon: TrendingUp, color: "text-emerald-500" },
          { title: "Salud ERP", value: "100%", icon: Scale, color: "text-blue-500" },
        ].map((stat, i) => (
          <Card key={i} className="rounded-[2rem] md:rounded-[2.5rem] border-slate-100 shadow-xl p-2 bg-slate-50/20">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.title}</CardTitle>
                <stat.icon className={cn("h-3.5 w-3.5", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter mb-1">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
        <div className="lg:col-span-7 space-y-6 md:space-y-10">
          {expertReport ? (
            <Card className="rounded-[2.5rem] md:rounded-[3rem] border-slate-100 shadow-2xl overflow-hidden bg-white">
              <div className="bg-slate-900 p-6 md:p-10 text-white flex justify-between items-start relative overflow-hidden">
                <div className="space-y-4 relative z-10">
                  <Badge className="bg-primary text-white font-black text-[9px] px-4 py-1.5 rounded-full uppercase">DIAGNÓSTICO</Badge>
                  <CardTitle className="text-lg md:text-xl font-black uppercase tracking-tighter">{expertReport.reportTitle}</CardTitle>
                </div>
                <Button variant="ghost" onClick={() => setExpertReport(null)} className="text-slate-500 rounded-full h-10 w-10 p-0 relative z-10">
                  <ArrowRight className="h-5 w-5 rotate-180" />
                </Button>
              </div>
              <CardContent className="p-6 md:p-10 bg-slate-50/20">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-10 mb-8 md:mb-12">
                  <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-4 md:space-y-6">
                    <h4 className="text-[9px] font-black uppercase text-orange-600 flex items-center gap-2">
                      <TrendingUp className="h-3 w-3" /> Pico Demanda
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase">Facturación</p>
                        <p className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.busyDayMetrics.revenue)}</p>
                      </div>
                      <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase">Mermas</p>
                        <p className="text-xl md:text-2xl font-black text-destructive tracking-tighter">{expertReport.busyDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-4 md:space-y-6">
                    <h4 className="text-[9px] font-black uppercase text-emerald-600 flex items-center gap-2">
                      <CheckCircle2 className="h-3 w-3" /> Día Normal
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase">Facturación</p>
                        <p className="text-xl md:text-2xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(expertReport.normalDayMetrics.revenue)}</p>
                      </div>
                      <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase">Mermas</p>
                        <p className="text-xl md:text-2xl font-black text-emerald-600 tracking-tighter">{expertReport.normalDayMetrics.wastePercentage}%</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-6 md:p-10 bg-slate-900 text-white rounded-[2rem] shadow-2xl relative">
                  <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-primary mb-4">Dictamen Técnico</h4>
                  <p className="text-base md:text-lg font-bold italic text-slate-200 leading-relaxed">"{expertReport.expertCommentary}"</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-6 md:p-10 bg-white">
              <CardHeader className="p-0 pb-8 md:pb-12">
                <CardTitle className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter">Modelado Global</CardTitle>
                <CardDescription className="text-[9px] md:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Sincronización semanal de eficiencia.</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px] md:h-[450px] w-full p-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData}>
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900, fill: '#94a3b8' }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', fontStyle: 'italic', fontWeight: 700 }} />
                    <Area type="monotone" dataKey="ventas" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1} strokeWidth={4} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6 md:space-y-10">
          <Card className="rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden group flex flex-col h-[500px] md:h-[700px] border border-white/5">
            <CardHeader className="relative z-10 border-b border-white/5 p-6 md:p-8 bg-slate-900/50 backdrop-blur-md">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="h-10 w-10 md:h-12 md:w-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                    <Terminal className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-black uppercase text-[10px] md:text-[11px] tracking-[0.2em] text-white">Consola Cero</h3>
                    <div className="text-[7px] md:text-[8px] font-black text-primary uppercase tracking-[0.3em] flex items-center gap-2">
                      <div className={cn("h-1 w-1 md:h-1.5 md:w-1.5 rounded-full animate-pulse", isOnline ? "bg-emerald-500" : "bg-orange-500")} />
                      {isOnline ? "Engine Online" : "Protocolo Local"}
                    </div>
                  </div>
                </div>
                <Badge variant="outline" className="border-white/10 text-slate-500 font-black text-[7px] md:text-[8px] uppercase">v3.0</Badge>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 flex-1 p-0 overflow-hidden">
              <ScrollArea className="h-full p-6 md:p-8">
                <div className="space-y-6 md:space-y-8">
                  {messages.map((msg, i) => (
                    <div key={i} className={cn("flex flex-col gap-2 md:gap-3 max-w-[95%] md:max-w-[90%]", msg.role === 'user' ? "ml-auto items-end" : "items-start")}>
                      <div className={cn(
                        "p-4 md:p-5 rounded-[1.5rem] text-[12px] md:text-[13px] font-medium leading-relaxed shadow-2xl", 
                        msg.role === 'user' 
                          ? "bg-primary text-white rounded-tr-none border border-white/10" 
                          : "bg-white/5 border border-white/10 text-slate-300 rounded-tl-none font-mono"
                      )}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
            <CardFooter className="relative z-10 p-6 md:p-8 border-t border-white/5 bg-slate-900">
              <div className="flex flex-col gap-4 md:gap-6 w-full">
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                  <Button 
                    className="bg-white/5 hover:bg-white/10 border border-white/10 text-primary font-black text-[8px] md:text-[9px] uppercase tracking-widest rounded-xl h-10 md:h-12" 
                    onClick={handleRequestExpertReport} 
                    disabled={generatingExpert || !isOnline}
                  >
                    {generatingExpert ? <Loader2 className="h-3 w-3 animate-spin" /> : "Balance ROI"}
                  </Button>
                  <Button 
                    variant="outline"
                    className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 font-black text-[8px] md:text-[9px] uppercase tracking-widest rounded-xl h-10 md:h-12"
                    onClick={() => setMessages([{ role: 'assistant', content: "Consola reiniciada." }])}
                  >
                    Limpiar
                  </Button>
                </div>
                <form onSubmit={handleChatSend} className="flex gap-2 md:gap-3">
                  <div className="relative flex-1">
                    <Input 
                      placeholder={isOnline ? "Consulta..." : "Offline"} 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="bg-white/5 border-white/10 h-12 md:h-14 pl-4 md:pl-12 rounded-2xl text-white text-xs"
                      disabled={chatLoading || !isOnline}
                    />
                  </div>
                  <Button type="submit" size="icon" className="h-12 w-12 md:h-14 md:w-14 bg-primary hover:bg-primary/90 shrink-0 rounded-2xl shadow-xl shadow-primary/20" disabled={chatLoading || !isOnline}>
                    <Send className="h-4 w-4 md:h-5 md:w-5" />
                  </Button>
                </form>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
