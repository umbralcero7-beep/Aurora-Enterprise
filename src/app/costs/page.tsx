
"use client"

import { 
  Calculator, 
  BarChart3,
  Scale,
  BrainCircuit,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase"
import { collection, query } from "firebase/firestore"
import { cn, formatCurrencyDetailed } from "@/lib/utils"

export default function CostsPage() {
  const db = useFirestore()
  const suppliesRef = useMemoFirebase(() => {
    if (!db) return null
    return query(collection(db, "supplies"))
  }, [db])
  const { data: supplies, isLoading } = useCollection(suppliesRef)

  const totalQty = supplies?.reduce((acc, s) => acc + (Number(s.stock) || 0), 0) || 0
  const totalValue = supplies?.reduce((acc, s) => acc + ((Number(s.stock) || 0) * (Number(s.price) || 0)), 0) || 0
  const weightedAverage = supplies && supplies.length > 0 ? totalValue / totalQty : 0

  if (isLoading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-20 gap-4 bg-white">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="font-black text-primary animate-pulse uppercase text-[10px] tracking-[0.3em]">Calculando Márgenes ERP...</p>
      </div>
    )
  }

  return (
    <div className="p-10 space-y-10 bg-white min-h-full max-w-[1400px] mx-auto font-body">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <Scale className="h-8 w-8 text-primary" />
            Control de Costos (ERP)
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] mt-1 italic">Valoración de inventario y optimización de márgenes.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl h-11 border-primary text-primary font-black uppercase text-[10px] tracking-widest px-6">
            <Calculator className="mr-2 h-4 w-4" /> Recalcular Márgenes
          </Button>
          <Button className="bg-primary hover:bg-primary/90 rounded-xl h-11 font-black shadow-lg shadow-primary/20 uppercase text-[10px] tracking-widest px-8">
             Generar Balance ERP
          </Button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {[
          { label: "Activos en Insumos", value: `${totalQty.toLocaleString()} Unidades`, trend: "Basado en auditoría" },
          { label: "Valor de Adquisición", value: formatCurrencyDetailed(totalValue), trend: "Optimización: 0%", color: "text-primary" },
          { label: "Promedio Ponderado", value: formatCurrencyDetailed(weightedAverage), trend: supplies?.length ? "Sincronizado" : "Sin Datos", color: "text-secondary" },
        ].map((item, i) => (
          <Card key={i} className="bg-slate-50 border-slate-100 shadow-xl rounded-[2rem] p-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={cn("text-4xl font-black tracking-tighter", item.color || "text-slate-900")}>{item.value}</div>
              <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight">{item.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl p-8">
            <CardHeader className="p-0 pb-10">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Métodos de Valoración ERP</CardTitle>
              <CardDescription className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Análisis dinámico de rentabilidad por lotes.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="fifo" className="space-y-10">
                <TabsList className="bg-slate-100 p-1.5 rounded-[1.5rem] h-14 w-full grid grid-cols-3 border border-slate-100">
                  {["FIFO (PEPS)", "LIFO (UEPS)", "P. PONDERADO"].map((v, i) => (
                    <TabsTrigger key={i} value={v.split(' ')[0].toLowerCase()} className="rounded-[1rem] font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:shadow-sm">
                      {v}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value="fifo" className="space-y-4">
                  {supplies?.length ? (
                    <div className="space-y-6">
                      <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-3xl">
                        <p className="text-[10px] font-black text-emerald-600 uppercase mb-2">Simulación FIFO Activa</p>
                        <p className="text-sm font-bold text-emerald-900 italic">"Aurora está priorizando la salida de los lotes más antiguos."</p>
                      </div>
                    </div>
                  ) : (
                    <Alert className="bg-blue-50/50 border-blue-100 rounded-3xl p-6">
                      <AlertTitle className="text-blue-900 font-black uppercase text-[10px] tracking-widest">Información del Sistema</AlertTitle>
                      <AlertDescription className="text-blue-700 font-black text-xs leading-relaxed uppercase mt-2">
                        No hay lotes registrados. Sube un Excel para activar este análisis.
                      </AlertDescription>
                    </Alert>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-4 space-y-10">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white space-y-6 shadow-2xl relative overflow-hidden">
             <div className="flex items-center gap-3"><BrainCircuit className="h-7 w-7 text-primary" /><h4 className="text-[10px] font-black uppercase tracking-[0.3em]">IA Cero Costos</h4></div>
             <p className="text-[11px] font-black italic text-slate-400 leading-relaxed uppercase tracking-tight">
               {supplies?.length ? `"He escaneado ${supplies.length} activos. No detecto fugas de capital en este ciclo."` : `"Sube un archivo de Excel para calcular el retorno real."`}
             </p>
          </div>
          <Card className="bg-slate-50 rounded-[2.5rem] p-8 border-slate-100 shadow-xl">
            <CardHeader className="p-0 pb-8"><CardTitle className="text-lg font-black uppercase tracking-tighter flex items-center gap-3"><BarChart3 className="h-5 w-5 text-primary" /> Impacto ERP</CardTitle></CardHeader>
            <div className="space-y-4">
              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-60"><span>Eficiencia de Stock</span><span className="text-primary font-black">0%</span></div>
              <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden"><div className="h-full bg-primary w-0 transition-all duration-1000" /></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
