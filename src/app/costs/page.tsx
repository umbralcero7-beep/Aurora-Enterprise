"use client"

import { 
  Calculator, 
  Info,
  Layers,
  BarChart3,
  History,
  Scale,
  BrainCircuit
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
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function CostsPage() {
  const totalQty = 0
  const totalValue = 0
  const weightedAverage = 0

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
          <Button variant="outline" className="rounded-xl h-11 border-primary text-primary hover:bg-primary/5 font-black uppercase text-[10px] tracking-widest px-6">
            <Calculator className="mr-2 h-4 w-4" /> Recalcular Márgenes
          </Button>
          <Button className="bg-primary hover:bg-primary/90 rounded-xl h-11 font-black shadow-lg shadow-primary/20 uppercase text-[10px] tracking-widest px-8">
             Generar Balance ERP
          </Button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <Card className="bg-slate-50 border-slate-100 shadow-xl shadow-slate-200/40 rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Activos en Insumos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-slate-900 tracking-tighter">{totalQty} Unidades</div>
            <p className="text-[9px] mt-2 text-muted-foreground font-black uppercase tracking-tight">Basado en auditoría actual.</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 border-slate-100 shadow-xl shadow-slate-200/40 rounded-[2rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor de Adquisición</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-primary tracking-tighter">${totalValue.toLocaleString('es-CO')}</div>
            <p className="text-[9px] mt-2 text-primary font-black uppercase tracking-tight">Optimización de compras: 0%</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-50 border-slate-100 shadow-xl shadow-slate-200/40 rounded-[2rem] p-2">
          <CardHeader className="pb-2 text-primary">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Promedio Ponderado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-secondary tracking-tighter">${weightedAverage.toFixed(2).replace('.', ',')}</div>
            <p className="text-[9px] mt-2 text-secondary font-black italic">Cero: Esperando datos de Excel.</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 p-8">
            <CardHeader className="p-0 pb-10">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Métodos de Valoración ERP</CardTitle>
              <CardDescription className="text-xs font-black text-slate-400 uppercase tracking-widest">Análisis dinámico de rentabilidad por lotes.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="fifo" className="space-y-10">
                <TabsList className="bg-slate-50 p-1.5 rounded-[1.5rem] h-14 w-full grid grid-cols-3 border border-slate-100">
                  <TabsTrigger value="fifo" className="rounded-[1rem] font-black text-[10px] uppercase tracking-widest">FIFO (PEPS)</TabsTrigger>
                  <TabsTrigger value="lifo" className="rounded-[1rem] font-black text-[10px] uppercase tracking-widest">LIFO (UEPS)</TabsTrigger>
                  <TabsTrigger value="average" className="rounded-[1rem] font-black text-[10px] uppercase tracking-widest">P. PONDERADO</TabsTrigger>
                </TabsList>
                
                <TabsContent value="fifo" className="space-y-4">
                  <Alert className="bg-blue-50/50 border-blue-100 rounded-3xl p-6">
                    <Info className="h-5 w-5 text-blue-600" />
                    <AlertTitle className="text-blue-900 font-black uppercase text-[10px] tracking-widest ml-4">Información del Sistema</AlertTitle>
                    <AlertDescription className="text-blue-700 font-black text-xs ml-4 leading-relaxed uppercase tracking-tight">
                      Actualmente no hay lotes de entrada registrados para calcular una valoración real. Sube un Excel de compras para activar este análisis de ingeniería.
                    </AlertDescription>
                  </Alert>
                </TabsContent>

                <TabsContent value="lifo" className="space-y-4">
                  <div className="text-center p-20 text-slate-300 border-2 border-dashed rounded-[2rem] bg-slate-50/50">
                    <Layers className="h-16 w-16 mx-auto mb-6 opacity-20 text-primary" />
                    <p className="font-black text-xs uppercase tracking-widest">Mapeo LIFO Inactivo</p>
                    <p className="text-[10px] mt-2 font-black italic opacity-60 uppercase">Requiere historial de precios de insumos.</p>
                  </div>
                </TabsContent>

                <TabsContent value="average" className="space-y-4">
                  <div className="flex flex-col items-center justify-center p-20 bg-primary/5 rounded-[2rem] space-y-4 border border-primary/10">
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-4 opacity-60">Costo Base Promedio</p>
                      <p className="text-6xl font-black text-primary tracking-tighter">$0,00</p>
                      <Badge variant="outline" className="mt-6 border-primary text-primary font-black uppercase text-[9px] rounded-full px-6 py-1.5">
                        Estado: Auditoría OK
                      </Badge>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 space-y-10">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white space-y-6 shadow-2xl group relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
             <div className="flex items-center gap-3 relative z-10">
               <BrainCircuit className="h-7 w-7 text-primary" />
               <h4 className="text-[10px] font-black uppercase tracking-[0.3em]">IA Cero Costos</h4>
             </div>
             <p className="text-xs font-black italic text-slate-400 relative z-10 leading-relaxed uppercase tracking-tight">
               "He escaneado los márgenes operativos. Sin datos de entrada vía Excel, no puedo detectar fugas de capital o mermas críticas."
             </p>
          </div>

          <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl shadow-slate-200/40 p-8">
            <CardHeader className="p-0 pb-6">
              <CardTitle className="text-lg font-black text-slate-900 uppercase tracking-tighter">Auditoría de Lotes</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-center py-20 text-slate-300 italic text-[10px] font-black border-2 border-dashed rounded-[2rem] uppercase tracking-widest">
                No hay lotes en tránsito.
              </div>
              <Button className="w-full mt-8 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px]" variant="outline">
                <History className="mr-2 h-4 w-4" /> Historial de Precios
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-50 text-slate-900 rounded-[2.5rem] shadow-xl p-8 border-slate-100">
            <CardHeader className="p-0 pb-8">
              <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter">
                <BarChart3 className="h-5 w-5 text-primary" />
                Impacto ERP
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-60">
                  <span>Margen Bruto (Menú)</span>
                  <span className="text-primary font-black">0%</span>
                </div>
                <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[0%] transition-all duration-1000" />
                </div>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-inner">
                <p className="text-[11px] text-slate-400 italic font-black leading-relaxed uppercase tracking-tight">
                  "Sube tu archivo de Excel para calcular el retorno real por cada kilo de insumo procesado."
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}