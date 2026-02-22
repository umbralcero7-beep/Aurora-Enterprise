
"use client"

import { 
  Calculator, 
  Info,
  Layers,
  BarChart3,
  History,
  TrendingDown,
  TrendingUp,
  Scale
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
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <Scale className="h-8 w-8" />
            Control de Costos (ERP Core)
          </h1>
          <p className="text-muted-foreground">Valoración de inventario y optimización de márgenes operativos.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white font-bold">
            <Calculator className="mr-2 h-4 w-4" /> Recalcular Márgenes
          </Button>
          <Button className="bg-primary hover:bg-primary/90 font-bold shadow-lg">
             Generar Balance ERP
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-primary text-primary-foreground shadow-xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black opacity-60 uppercase tracking-widest">Activos en Insumos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{totalQty} Unidades</div>
            <p className="text-[10px] mt-2 opacity-70 flex items-center gap-1 font-bold">
              <TrendingUp className="h-3 w-3" /> Basado en auditoría ERP actual.
            </p>
          </CardContent>
        </Card>
        <Card className="bg-secondary text-secondary-foreground shadow-xl border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black opacity-60 uppercase tracking-widest">Valor de Adquisición</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">${totalValue.toLocaleString()}</div>
            <p className="text-[10px] mt-2 opacity-70 flex items-center gap-1 font-bold">
              <TrendingDown className="h-3 w-3" /> Optimización de compras: 0%
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white border-primary/10 shadow-xl">
          <CardHeader className="pb-2 text-primary">
            <CardTitle className="text-xs font-black opacity-60 uppercase tracking-widest">Promedio Ponderado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-primary">${weightedAverage.toFixed(2)}</div>
            <p className="text-[10px] mt-2 text-muted-foreground flex items-center gap-1 font-bold italic">
              Cero sugiere: Revisar costo del Café.
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <Card className="shadow-lg border-primary/5">
            <CardHeader className="bg-primary/5 rounded-t-xl border-b">
              <CardTitle className="text-lg font-black text-primary uppercase tracking-tighter">Métodos de Valoración ERP</CardTitle>
              <CardDescription>Cómo impactan los precios de compra en tu rentabilidad final.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <Tabs defaultValue="fifo" className="space-y-8">
                <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1 h-12 rounded-xl">
                  <TabsTrigger value="fifo" className="font-bold">FIFO (PEPS)</TabsTrigger>
                  <TabsTrigger value="lifo" className="font-bold">LIFO (UEPS)</TabsTrigger>
                  <TabsTrigger value="average" className="font-bold">P. PONDERADO</TabsTrigger>
                </TabsList>
                
                <TabsContent value="fifo" className="space-y-4 animate-in fade-in slide-in-from-left-4">
                  <Alert className="bg-blue-50 border-blue-100">
                    <Info className="h-4 w-4 text-blue-600" />
                    <AlertTitle className="text-blue-800 font-black">Información del Sistema</AlertTitle>
                    <AlertDescription className="text-blue-700 font-medium">
                      Actualmente no hay lotes de entrada registrados para calcular una valoración FIFO real. Sube un Excel de compras para activar este análisis.
                    </AlertDescription>
                  </Alert>
                </TabsContent>

                <TabsContent value="lifo" className="space-y-4">
                  <div className="text-center p-16 text-muted-foreground border-2 border-dashed rounded-2xl bg-muted/10">
                    <Layers className="h-16 w-16 mx-auto mb-6 opacity-20 text-primary" />
                    <p className="font-bold text-lg text-primary/40 uppercase tracking-widest">Mapeo LIFO Inactivo</p>
                    <p className="text-sm mt-2 opacity-60">Requiere historial de precios de insumos.</p>
                  </div>
                </TabsContent>

                <TabsContent value="average" className="space-y-4">
                  <div className="flex flex-col items-center justify-center p-16 bg-primary/5 rounded-2xl space-y-4 border border-primary/10">
                    <div className="text-center">
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-3 opacity-60">Costo Base Promedio</p>
                      <p className="text-6xl font-black text-primary tracking-tighter">$0.00</p>
                      <Badge variant="outline" className="mt-4 border-primary text-primary font-black uppercase text-[10px]">
                        Estado: Auditoría OK
                      </Badge>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 space-y-6">
          <Card className="shadow-lg border-primary/5">
            <CardHeader>
              <CardTitle className="text-lg font-black text-primary">Auditoría de Lotes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-16 text-muted-foreground italic text-sm opacity-50 font-bold border rounded-xl border-dashed">
                No hay lotes en tránsito.
              </div>
              <Button className="w-full mt-6 h-12 font-black uppercase tracking-widest text-xs" variant="outline">
                <History className="mr-2 h-4 w-4" /> Historial de Precios
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-secondary/5 border-secondary/20 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2 font-black text-secondary">
                <BarChart3 className="h-5 w-5" />
                Impacto ERP
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-black uppercase tracking-widest opacity-70">
                  <span>Margen Bruto (Menú)</span>
                  <span className="text-secondary font-black">0%</span>
                </div>
                <div className="h-3 w-full bg-muted rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-emerald-500 w-[0%] transition-all duration-1000" />
                </div>
              </div>
              <div className="p-4 bg-white rounded-xl border border-secondary/10 shadow-inner">
                <p className="text-[10px] text-muted-foreground italic font-bold">
                  "Cero: Tus costos de cocina están balanceados con tu facturación actual. Sigue así."
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
