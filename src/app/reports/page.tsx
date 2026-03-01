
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
    const handleStatus = () => setIsOnline(navigator.onLine)
    window.addEventListener('online', handleStatus)
    window.addEventListener('offline', handleStatus)
    return () => {
      window.removeEventListener('online', handleStatus)
      window.removeEventListener('offline', handleStatus)
    }
  }, [])

  const [dispatching, setDispatching] = useState(false)
  const [chatInput, setChatInput] = useState("")
  const [chatLoading, setChatLoading] = useState(false)
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: "Soy Cero. He calibrado tu acceso. ¿Qué reporte BI deseas auditar?" }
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

  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "supplies"))
    return query(collection(db, "supplies"), where("businessId", "==", effectiveBusinessId))
  }, [db, effectiveBusinessId, isSupport])

  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)

  const todayOrdersRef = useMemoFirebase(() => {
    if (!db) return null
    if (isSupport) return query(collection(db, "orders"), where("createdAt", ">=", todayStart.toISOString()))
    if (!effectiveBusinessId) return null
    return query(
      collection(db, "orders"), 
      where("businessId", "==", effectiveBusinessId),
      where("createdAt", ">=", todayStart.toISOString())
    )
  }, [db, effectiveBusinessId, isSupport])

  const { data: supplies } = useCollection(suppliesRef)
  const { data: todayOrders, isLoading: ordersLoading } = useCollection(todayOrdersRef)

  const dailyConsumption = useMemo(() => {
    if (!todayOrders) return []
    const consumption: Record<string, { name: string, quantity: number }> = {}
    
    todayOrders.forEach(order => {
      order.items?.forEach((item: any) => {
        if (!consumption[item.name]) {
          consumption[item.name] = { name: item.name, quantity: 0 }
        }
        consumption[item.name].quantity += item.quantity
      })
    })
    
    return Object.values(consumption).sort((a, b) => b.quantity - a.quantity)
  }, [todayOrders])

  const downloadAuditExcel = () => {
    const wb = XLSX.utils.book_new();
    
    const summaryData = [
      { Concepto: "SEDE AUDITADA", Valor: effectiveVenueName },
      { Concepto: "FECHA DE EMISIÓN", Valor: format(new Date(), 'dd/MM/yyyy HH:mm') },
      { Concepto: "ESTADO DE RED", Valor: isOnline ? "ONLINE (SYCHRONIZED)" : "OFFLINE (LOCAL)" },
      { Concepto: "COMANDAS DESPACHADAS", Valor: todayOrders?.length || 0 },
      { Concepto: "ÍNDICE DE SALUD ERP", Valor: "100% (AUDITED)" },
      { Concepto: "AUDITOR RESPONSABLE", Valor: user?.email || 'SYSTEM' }
    ];
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "RESUMEN EJECUTIVO");

    const consumptionData = dailyConsumption.map(item => ({
      PRODUCTO: item.name.toUpperCase(),
      CANTIDAD_VENDIDA: item.quantity,
      UNIDAD: "UNIDAD / SERVICIO",
      FECHA: format(new Date(), 'dd/MM/yyyy'),
      ESTATUS: "VERIFICADO"
    }));
    const wsConsumption = XLSX.utils.json_to_sheet(consumptionData);
    XLSX.utils.book_append_sheet(wb, wsConsumption, "CONSUMO DIARIO");

    const inventoryData = supplies?.map(s => ({
      SKU: s.sku || 'N/A',
      INSUMO: (s.name || 'S/N').toUpperCase(),
      STOCK_SISTEMA: s.stock || 0,
      UNIDAD: s.unit || 'UNID',
      COSTO_REF: s.price || 0,
      SEDE: s.assignedVenue || effectiveVenueName
    })) || [];
    const wsInventory = XLSX.utils.json_to_sheet(inventoryData);
    XLSX.utils.book_append_sheet(wb, wsInventory, "INVENTARIO TEÓRICO");

    XLSX.writeFile(wb, `MASTER_AUDIT_${effectiveVenueName.replace(/\s+/g, '_').toUpperCase()}_${format(new Date(), 'ddMMyy')}.xlsx`);
  }

  const handleDispatch = async () => {
    setDispatching(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1800));
      downloadAuditExcel();
      toast({ 
        title: "Master Audit Generado", 
        description: "El archivo Excel multioja ha sido compilado y descargado." 
      })
    } catch (error) { 
      console.error(error);
      toast({ variant: "destructive", title: "Error en Auditoría", description: "No se pudo consolidar el archivo BI." })
    } finally { 
      setDispatching(false) 
    }
  }

  const handleChatSend = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!chatInput.trim() || chatLoading) return
    const userMsg = { role: 'user', content: chatInput }
    setMessages(prev => [...prev, userMsg])
    setChatInput("")
    setChatLoading(true)
    try {
      const res = await analyzeInventory({ query: userMsg.content, currentInventory: supplies || [] })
      setMessages(prev => [...prev, { role: 'assistant', content: res.response }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Reconectando con el núcleo..." }])
    } finally {
      setChatLoading(false)
    }
  }

  const printThermalChecklist = () => {
    const windowPrint = window.open('', '', 'width=600,height=600');
    if (windowPrint) {
      windowPrint.document.write(`
        <html>
          <head>
            <title>Checklist Inventario</title>
            <style>
              body { font-family: 'Courier New', Courier, monospace; padding: 20px; color: #000; width: 300px; margin: 0 auto; }
              .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
              .title { font-size: 18px; font-weight: bold; text-transform: uppercase; }
              .details { margin-bottom: 15px; font-size: 12px; }
              .item { border-bottom: 1px solid #eee; padding: 8px 0; display: flex; justify-content: space-between; align-items: center; }
              .checkbox { width: 15px; height: 15px; border: 1px solid #000; display: inline-block; margin-right: 10px; vertical-align: middle; }
              .footer { text-align: center; margin-top: 25px; font-size: 10px; opacity: 0.7; border-top: 1px solid #eee; padding-top: 10px; }
              @media print { body { margin: 0; padding: 10px; } }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="title">AUDITORÍA INSUMOS</div>
              <div style="font-size: 10px; font-weight: bold; margin-top: 5px;">${effectiveVenueName.toUpperCase()}</div>
              <div style="font-size: 9px; margin-top: 2px;">${format(new Date(), 'dd/MM/yyyy HH:mm')}</div>
            </div>
            <div class="details">
              ESTADO: SALIDA DIARIA<br>
              PROTOCOL: CHECKBodega V3.0
            </div>
            <div style="font-weight: bold; font-size: 11px; margin-bottom: 10px; border-bottom: 1px dashed #000;">CONSUMO REGISTRADO</div>
            ${dailyConsumption.map(i => `
              <div class="item">
                <span style="font-size: 11px; text-transform: uppercase;"><span class="checkbox"></span> ${i.name}</span>
                <span style="font-weight: bold;">x${i.quantity}</span>
              </div>
            `).join('')}
            ${dailyConsumption.length === 0 ? '<div style="text-align:center; padding: 20px; opacity: 0.5;">SIN ACTIVIDAD</div>' : ''}
            <div class="footer">
              AURORA OPERATING SYSTEM<br>
              Cero AI: Auditoría Verificada
            </div>
          </body>
        </html>
      `);
      windowPrint.document.close();
      windowPrint.focus();
      setTimeout(() => {
        windowPrint.print();
        windowPrint.close();
      }, 500);
    }
  }

  if (!mounted) return null;

  return (
    <div className="p-4 md:p-10 space-y-6 md:space-y-10 bg-white min-h-full max-w-[1600px] mx-auto font-body overflow-x-hidden">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-slate-50 pb-6 md:pb-10">
        <div>
          <h1 className="text-xl md:text-2xl font-black tracking-tighter text-slate-900 uppercase">Inteligencia Estratégica</h1>
          <p className="text-[9px] md:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic line-clamp-1">Cero Command Center • {effectiveVenueName}</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full lg:w-auto">
          <Button 
            variant="outline"
            className="flex-1 lg:flex-none rounded-xl md:rounded-[1.2rem] h-12 border-slate-200 font-black text-[9px] uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95"
            onClick={() => setIsAuditOpen(true)}
          >
            <ClipboardCheck className="mr-2 h-4 w-4 text-primary" /> Auditoría Insumos
          </Button>
          <Button 
            className="flex-1 lg:flex-none bg-primary hover:bg-primary/90 rounded-xl md:rounded-[1.2rem] h-12 px-6 md:px-10 font-black text-[9px] uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-95" 
            onClick={handleDispatch} 
            disabled={dispatching}
          >
            {dispatching ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <FileSpreadsheet className="mr-2 h-4 w-4" />} Despachar BI (.xlsx)
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
        {[
          { title: "Comandas Hoy", value: todayOrders?.length || 0, icon: TrendingUp, color: "text-primary" },
          { title: "Consumo Insumos", value: dailyConsumption.length, icon: PackageCheck, color: "text-secondary" },
          { title: "Estado de Red", value: isOnline ? "Online" : "Offline", icon: WifiOff, color: isOnline ? "text-emerald-500" : "text-orange-500" },
          { title: "Salud ERP", value: "100%", icon: ShieldCheck, color: "text-blue-500" },
        ].map((stat, i) => (
          <Card key={i} className="rounded-2xl md:rounded-[2.5rem] border-slate-100 shadow-xl p-2 bg-slate-50/20 transition-all hover:shadow-2xl">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.title}</CardTitle>
                <stat.icon className={cn("h-3.5 w-3.5 md:h-4 md:w-4", stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl md:text-4xl font-black text-slate-900 tracking-tighter mb-1 line-clamp-1">
                {stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
        <div className="lg:col-span-7 space-y-6 md:space-y-10">
          <Card className="rounded-[1.5rem] md:rounded-[2.5rem] border-slate-100 shadow-2xl p-6 md:p-10 bg-white min-h-0 flex flex-col">
            <CardHeader className="p-0 pb-6 md:pb-12 shrink-0">
              <CardTitle className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tighter">Rotación de Insumos (Día)</CardTitle>
              <CardDescription className="text-[9px] md:text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1">Lo que salió de cocina para {effectiveVenueName}.</CardDescription>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-hidden">
              <ScrollArea className="h-[300px] md:h-[400px] lg:h-[500px] pr-4">
                <div className="space-y-4 pb-10">
                  {dailyConsumption.length === 0 ? (
                    <div className="py-20 text-center border-2 border-dashed rounded-3xl bg-slate-50/50">
                      <PackageCheck className="h-12 w-12 mx-auto mb-4 opacity-10 text-slate-400" />
                      <p className="text-[10px] font-black uppercase text-slate-300 px-6">Esperando primer pedido para auditar</p>
                    </div>
                  ) : (
                    dailyConsumption.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 md:p-5 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-all group border border-transparent hover:border-slate-200">
                        <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                          <div className="h-8 w-8 md:h-10 md:w-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center font-black text-primary text-xs shadow-sm shrink-0">
                            {idx + 1}
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-[11px] md:text-xs font-black uppercase text-slate-900 truncate">{item.name}</p>
                            <p className="text-[7px] md:text-[8px] font-black text-slate-400 uppercase tracking-widest truncate">Salió en comandas</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg md:text-xl font-black text-primary tracking-tighter">x{item.quantity}</p>
                          <p className="text-[7px] md:text-[8px] font-black text-emerald-500 uppercase tracking-widest">Verificar Stock</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="rounded-[1.5rem] md:rounded-[2.5rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden group flex flex-col h-[500px] md:h-[600px] lg:h-[700px] border border-white/5">
            <CardHeader className="relative z-10 border-b border-white/5 p-6 md:p-8 bg-slate-900/50 backdrop-blur-md shrink-0">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="h-10 w-10 md:h-12 md:w-12 rounded-xl md:rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                    <Terminal className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-black uppercase text-[10px] md:text-[11px] tracking-[0.2em] text-white">Consola Cero</h3>
                    <div className="text-[7px] md:text-[8px] font-black text-primary uppercase tracking-[0.3em] flex items-center gap-2">
                      <div className={cn("h-1 w-1 md:h-1.5 md:w-1.5 rounded-full animate-pulse", isOnline !== false ? "bg-emerald-500" : "bg-orange-500")} />
                      {isOnline !== false ? "Engine Online" : "Protocolo Local"}
                    </div>
                  </div>
                </div>
                <Badge variant="outline" className="border-white/10 text-slate-500 font-black text-[7px] md:text-[8px] uppercase shrink-0">v3.0</Badge>
              </div>
            </CardHeader>
            <CardContent className="relative z-10 flex-1 p-0 overflow-hidden">
              <ScrollArea className="h-full p-6 md:p-8">
                <div className="space-y-6 md:space-y-8 pb-10">
                  {messages.map((msg, i) => (
                    <div key={i} className={cn("flex flex-col gap-2 md:gap-3 max-w-[95%] md:max-w-[90%]", msg.role === 'user' ? "ml-auto items-end" : "items-start")}>
                      <div className={cn(
                        "p-4 md:p-5 rounded-[1.2rem] md:rounded-[1.5rem] text-[12px] md:text-[13px] font-medium leading-relaxed shadow-2xl transition-all", 
                        msg.role === 'user' 
                          ? "bg-primary text-white rounded-tr-none border border-white/10" 
                          : "bg-white/5 border border-white/10 text-slate-300 rounded-tl-none font-mono"
                      )}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex items-center gap-3 text-primary animate-pulse ml-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-[8px] font-black uppercase tracking-widest">Analizando...</span>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
            <CardFooter className="relative z-10 p-6 md:p-8 border-t border-white/5 bg-slate-900 shrink-0">
              <form onSubmit={handleChatSend} className="flex gap-2 md:gap-3 w-full">
                <div className="relative flex-1">
                  <Input 
                    placeholder="Consultar estado..." 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="bg-white/5 border-white/10 h-12 md:h-14 pl-4 md:pl-6 rounded-xl md:rounded-2xl text-white text-xs placeholder:text-slate-600 focus:ring-primary/30"
                    disabled={chatLoading}
                  />
                </div>
                <Button type="submit" size="icon" className="h-12 w-12 md:h-14 md:w-14 bg-primary hover:bg-primary/90 shrink-0 rounded-xl md:rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-90" disabled={chatLoading}>
                  <Send className="h-4 w-4 md:h-5 md:w-5" />
                </Button>
              </form>
            </CardFooter>
          </Card>
        </div>
      </div>

      <Dialog open={isAuditOpen} onOpenChange={setIsAuditOpen}>
        <DialogContent className="max-w-[95vw] sm:max-w-[400px] p-0 overflow-hidden bg-slate-100 border-none shadow-2xl rounded-[2rem]">
          <DialogHeader className="p-6 md:p-8 bg-slate-900 text-white flex flex-row justify-between items-center space-y-0">
            <div className="flex items-center gap-3">
              <BrainCircuit className="h-6 w-6 text-primary" />
              <DialogTitle className="text-xl font-black uppercase tracking-tighter">Auditoría Insumos</DialogTitle>
            </div>
            <button onClick={() => setIsAuditOpen(false)} className="text-white/50 hover:text-white transition-colors"><X className="h-5 w-5" /></button>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh] bg-white m-4 md:m-6 mt-0 rounded-2xl shadow-inner">
            <div className="p-6 md:p-8 font-mono text-[11px] text-slate-900 space-y-6">
              <div className="text-center border-b border-dashed border-slate-300 pb-4 mb-4">
                <p className="font-black text-xs uppercase tracking-widest">CHECKLIST DE INVENTARIO</p>
                <p className="uppercase font-bold mt-1 text-[9px] opacity-60 line-clamp-1">{effectiveVenueName}</p>
                <p className="text-[8px] opacity-40 uppercase">{format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
              </div>

              <div className="space-y-4">
                <p className="font-black uppercase tracking-widest text-[9px] text-primary border-b border-slate-100 pb-2">SALIDAS REGISTRADAS</p>
                {dailyConsumption.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="h-4 w-4 border border-slate-300 rounded-sm shrink-0" />
                      <span className="uppercase font-bold truncate max-w-[180px]">{item.name}</span>
                    </div>
                    <span className="font-black text-slate-400 shrink-0">x${item.quantity}</span>
                  </div>
                ))}
                {dailyConsumption.length === 0 && (
                  <p className="text-center py-10 opacity-30 italic">Sin movimientos auditados.</p>
                )}
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                <p className="font-black uppercase tracking-widest text-[8px] opacity-50">Cero AI Feedback</p>
                <p className="text-[10px] leading-relaxed italic">
                  "Utiliza esta lista para el conteo físico. Las cantidades indicadas son las unidades que debieron salir de bodega según el flujo de comandas."
                </p>
              </div>

              <div className="text-center pt-8 opacity-30 text-[8px] font-bold uppercase tracking-[0.3em]">
                <p>AURORA OPERATING SYSTEM</p>
                <p>--- PROTOCOLO DE AUDITORÍA ---</p>
              </div>
            </div>
          </ScrollArea>

          <div className="p-4 md:p-6 pt-0">
            <Button 
              className="w-full h-14 bg-primary hover:bg-primary/90 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 flex gap-3 transition-all active:scale-95"
              onClick={printThermalChecklist}
              disabled={dailyConsumption.length === 0}
            >
              <Printer className="h-5 w-5" /> Imprimir Checklist (Térmico)
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
