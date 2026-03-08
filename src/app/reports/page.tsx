
"use client"

import { useState, useEffect, useMemo } from "react"
import { 
  DollarSign, 
  Target,
  TrendingUp,
  Send,
  Loader2,
  ShieldCheck,
  Terminal,
  WifiOff,
  ClipboardCheck,
  Printer,
  PackageCheck,
  BrainCircuit,
  X,
  FileSpreadsheet,
  Globe,
  Activity,
  Layers,
  BarChart3
} from "lucide-react"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription,
  CardFooter
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from "@/components/ui/dialog"
import { useFirestore, useMemoFirebase, useUser, useDoc, useCollection } from "@/firebase"
import { collection, query, where, orderBy, doc } from "firebase/firestore"
import { analyzeInventory } from "@/ai/flows/inventory-analyst-flow"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import * as XLSX from 'xlsx'
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

export default function ReportsPage() {
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [mounted, setMounted] = useState(false)
  const [isOnline, setIsOnline] = useState<boolean | null>(null)
  const [isAuditOpen, setIsAuditOpen] = useState(false)
  
  useEffect(() => {
    setMounted(true)
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true)
  }, [])

  const [dispatching, setDispatching] = useState(false)
  const [chatInput, setChatInput] = useState("")
  const [chatLoading, setChatLoading] = useState(false)
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: "Soy Cero. He activado el panel de consolidación global inspirado en NetSuite OneWorld. ¿Deseas auditar el ROI consolidado de todas tus sedes?" }
  ])

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);

  const isSupport = profile?.role === 'SUPPORT' || isSuperUser;
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = isSupport ? 'GLOBAL HQ' : (profile?.assignedVenue || 'Sede Central');

  const invoicesRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return collection(db, "invoices")
    return query(collection(db, "invoices"), where("businessId", "==", effectiveBusinessId))
  }, [db, effectiveBusinessId, isSupport])

  const { data: allInvoices, isLoading: invoicesLoading } = useCollection(invoicesRef)

  const globalTotal = useMemo(() => allInvoices?.reduce((acc, inv) => acc + (Number(inv.total) || 0), 0) || 0, [allInvoices])

  const handleChatSend = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!chatInput.trim() || chatLoading) return
    const userMsg = { role: 'user', content: chatInput }
    setMessages(prev => [...prev, userMsg])
    setChatInput("")
    setChatLoading(true)
    try {
      const res = await analyzeInventory({ query: userMsg.content, currentInventory: [] })
      setMessages(prev => [...prev, { role: 'assistant', content: res.response }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Reconectando..." }])
    } finally { setChatLoading(false) }
  }

  if (!mounted) return null;

  return (
    <div className="p-4 md:p-10 space-y-10 bg-white min-h-full max-w-[1600px] mx-auto font-body">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-slate-50 pb-10">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <Globe className="h-8 w-8 text-secondary" />
            Consolidación Global OneWorld
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic italic">Inteligencia de Negocios Multi-Subsidiaria • {effectiveVenueName}</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl h-12 border-slate-200 font-black text-[9px] uppercase tracking-widest">
            <Layers className="mr-2 h-4 w-4 text-primary" /> Ver Mapa de Sedes
          </Button>
          <Button className="bg-secondary hover:bg-secondary/90 rounded-xl h-12 px-8 font-black text-[9px] uppercase tracking-widest shadow-xl shadow-secondary/20">
            <Activity className="mr-2 h-4 w-4" /> Ejecutar Cierre Global
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="bg-slate-900 text-white border-none shadow-2xl rounded-[2.5rem] p-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue Neto (Grupo)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-secondary tracking-tighter">{formatCurrencyDetailed(globalTotal)}</div>
            <p className="text-[9px] mt-4 font-black uppercase text-emerald-400 tracking-widest flex items-center gap-2">
              <TrendingUp className="h-3 w-3" /> +12.5% vs Mes Anterior
            </p>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2.5rem] p-2">
          <CardHeader className="pb-2"><CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Eficiencia Operativa</CardTitle></CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900 tracking-tighter">92.4%</div>
            <p className="text-[9px] mt-4 text-muted-foreground font-black uppercase tracking-tight">Promedio de cumplimiento en sedes.</p>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2.5rem] p-2">
          <CardHeader className="pb-2"><CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Activos Inmovilizados</CardTitle></CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-primary tracking-tighter">$ 0.00</div>
            <p className="text-[9px] mt-4 text-muted-foreground font-black uppercase tracking-tight">Valor de stock en toda la red.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-10 bg-white">
            <CardHeader className="p-0 pb-10 flex flex-row justify-between items-center">
              <div>
                <CardTitle className="text-xl font-black text-slate-900 uppercase">Performance por Sede</CardTitle>
                <CardDescription className="text-[10px] font-black text-slate-400 uppercase mt-1">Comparativa de ingresos y mermas (UDM Model).</CardDescription>
              </div>
              <BarChart3 className="h-8 w-8 text-slate-100" />
            </CardHeader>
            <CardContent className="p-0 h-[400px] flex flex-col items-center justify-center border-2 border-dashed rounded-3xl bg-slate-50/50">
              <Activity className="h-12 w-12 text-slate-200 mb-4 animate-pulse" />
              <p className="text-xs font-black text-slate-300 uppercase tracking-widest">Procesando cubos de datos UDM...</p>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card className="rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden flex flex-col h-full border border-white/5">
            <CardHeader className="p-8 border-b border-white/5 shrink-0">
              <div className="flex items-center gap-4">
                <BrainCircuit className="h-8 w-8 text-primary" />
                <h3 className="font-black uppercase text-[11px] tracking-[0.2em]">Cero Consolidated BI</h3>
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0 overflow-hidden">
              <ScrollArea className="h-[400px] p-8">
                <div className="space-y-6">
                  {messages.map((msg, i) => (
                    <div key={i} className={cn("p-5 rounded-2xl text-[12px] leading-relaxed", msg.role === 'user' ? "bg-primary ml-auto" : "bg-white/5 border border-white/10 font-mono text-slate-300")}>
                      {msg.content}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
            <CardFooter className="p-8 border-t border-white/5">
              <form onSubmit={handleChatSend} className="flex gap-2 w-full">
                <Input placeholder="Pregunta sobre el ROI global..." value={chatInput} onChange={e => setChatInput(e.target.value)} className="bg-white/5 border-white/10 h-12 text-white" />
                <Button type="submit" className="h-12 w-12 bg-primary"><Send className="h-4 w-4" /></Button>
              </form>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
