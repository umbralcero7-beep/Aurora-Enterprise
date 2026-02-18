
"use client"

import { useState } from "react"
import { 
  Calculator, 
  ArrowRight, 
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

const purchaseBatches = [
  { id: "B1", date: "2024-02-01", qty: 100, unitCost: 10, totalCost: 1000 },
  { id: "B2", date: "2024-02-15", qty: 50, unitCost: 12, totalCost: 600 },
  { id: "B3", date: "2024-03-01", qty: 80, unitCost: 11, totalCost: 880 },
]

export default function CostsPage() {
  const totalQty = purchaseBatches.reduce((acc, b) => acc + b.qty, 0)
  const totalValue = purchaseBatches.reduce((acc, b) => acc + b.totalCost, 0)
  const weightedAverage = totalValue / totalQty

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Cost Management</h1>
          <p className="text-muted-foreground">Advanced inventory valuation methods and financial analysis.</p>
        </div>
        <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
          <Calculator className="mr-2 h-4 w-4" /> Calculate Closing Stock
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Total Units</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalQty} Units</div>
          </CardContent>
        </Card>
        <Card className="bg-secondary text-secondary-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Total Acquisition Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardHeader className="pb-2 text-primary">
            <CardTitle className="text-sm font-medium opacity-80">Weighted Avg. Cost</CardTitle>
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
              <CardTitle>Valuation Methods</CardTitle>
              <CardDescription>Choose a method to see how it affects your balance sheet.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="fifo" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="fifo">FIFO (First-In, First-Out)</TabsTrigger>
                  <TabsTrigger value="lifo">LIFO (Last-In, First-Out)</TabsTrigger>
                  <TabsTrigger value="average">Weighted Average</TabsTrigger>
                </TabsList>
                
                <TabsContent value="fifo" className="space-y-4">
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertTitle>Note</AlertTitle>
                    <AlertDescription>
                      In periods of rising prices, FIFO results in a higher ending inventory value and lower Cost of Goods Sold (COGS).
                    </AlertDescription>
                  </Alert>
                  <div className="rounded-lg border overflow-hidden">
                    <div className="grid grid-cols-4 bg-muted p-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      <div>Batch</div>
                      <div>Quantity</div>
                      <div>Unit Cost</div>
                      <div className="text-right">Valuation</div>
                    </div>
                    {purchaseBatches.map((batch, i) => (
                      <div key={batch.id} className="grid grid-cols-4 p-3 border-t text-sm items-center">
                        <div className="font-medium">{batch.id} <span className="text-xs text-muted-foreground ml-1">({batch.date})</span></div>
                        <div>{batch.qty}</div>
                        <div>${batch.unitCost}</div>
                        <div className="text-right font-bold text-primary">${(batch.qty * batch.unitCost).toFixed(2)}</div>
                      </div>
                    ))}
                    <div className="grid grid-cols-4 p-4 bg-primary text-primary-foreground font-bold">
                      <div className="col-span-3 text-right">Estimated Closing Stock Value (FIFO):</div>
                      <div className="text-right">$2,480.00</div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="lifo" className="space-y-4">
                  <Alert variant="destructive" className="bg-orange-50 border-orange-200 text-orange-800">
                    <Info className="h-4 w-4 text-orange-800" />
                    <AlertTitle>Tax Warning</AlertTitle>
                    <AlertDescription className="text-orange-700">
                      LIFO is often used for tax advantages in inflationary environments but may result in lower reported net income.
                    </AlertDescription>
                  </Alert>
                  <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
                    <Layers className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>LIFO calculation engine mapping active batches in reverse chronological order.</p>
                  </div>
                </TabsContent>

                <TabsContent value="average" className="space-y-4">
                  <div className="flex flex-col items-center justify-center p-12 bg-muted/30 rounded-lg space-y-4">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground uppercase font-bold tracking-widest mb-2">Current Weighted Average</p>
                      <p className="text-5xl font-black text-primary">${weightedAverage.toFixed(2)}</p>
                    </div>
                    <p className="text-sm text-center max-w-sm text-muted-foreground">
                      Calculated by dividing the total cost of goods available for sale by the total units available for sale.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Batches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {purchaseBatches.map(batch => (
                  <div key={batch.id} className="flex items-center justify-between p-3 border rounded-lg bg-card shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center font-bold">
                        {batch.id}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{batch.qty} units</p>
                        <p className="text-xs text-muted-foreground">{batch.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">${batch.unitCost}/ea</p>
                      <Badge variant="outline" className="text-[10px]">VERIFIED</Badge>
                    </div>
                  </div>
                ))}
              </div>
              <Button className="w-full mt-6" variant="outline">
                <History className="mr-2 h-4 w-4" /> View Full History
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-secondary/5 border-secondary/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-secondary" />
                Impact Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Gross Margin Impact</span>
                  <span className="text-emerald-600 font-bold">+2.4%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[75%]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Tax Optimization</span>
                  <span className="text-primary font-bold">Medium</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[45%]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
