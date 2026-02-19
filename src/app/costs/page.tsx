
"use client"

import { 
  Calculator, 
  Info,
  Layers,
  BarChart3,
  History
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
          <h1 className="text-3xl font-headline font-bold text-primary">Gestión de Costos</h1>
          <p className="text-muted-foreground">Métodos de valoración de inventario y análisis financiero.</p>
        </div>
        <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
          <Calculator className="mr-2 h-4 w-4" /> Calcular Cierre
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Unidades Totales</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalQty} Unidades</div>
          </CardContent>
        </Card>
        <Card className="bg-secondary text-secondary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Costo Total de Adquisición</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardHeader className="pb-2 text-primary">
            <CardTitle className="text-sm font-medium opacity-80">Costo Promedio Ponderado</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">${weightedAverage.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Métodos de Valoración</CardTitle>
              <CardDescription>Visualiza cómo el método afecta tu balance.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="fifo" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="fifo">FIFO</TabsTrigger>
                  <TabsTrigger value="lifo">LIFO</TabsTrigger>
                  <TabsTrigger value="average">Promedio</TabsTrigger>
                </TabsList>
                
                <TabsContent value="fifo" className="space-y-4">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Información</AlertTitle>
                    <AlertDescription>
                      Sin datos de lotes para calcular valoración FIFO.
                    </AlertDescription>
                  </Alert>
                </TabsContent>

                <TabsContent value="lifo" className="space-y-4">
                  <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
                    <Layers className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>No hay lotes activos para el mapeo LIFO.</p>
                  </div>
                </TabsContent>

                <TabsContent value="average" className="space-y-4">
                  <div className="flex flex-col items-center justify-center p-12 bg-muted/30 rounded-lg space-y-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground uppercase font-bold tracking-widest mb-2">Promedio Actual</p>
                      <p className="text-5xl font-black text-primary">$0.00</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Lotes Recientes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-10 text-muted-foreground italic text-sm">
                No hay lotes registrados.
              </div>
              <Button className="w-full mt-6" variant="outline">
                <History className="mr-2 h-4 w-4" /> Ver Historial
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-secondary/5 border-secondary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-secondary" />
                Análisis de Impacto
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Margen Bruto</span>
                  <span className="text-muted-foreground">0%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[0%]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
