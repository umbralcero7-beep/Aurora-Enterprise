
"use client"

import { useState } from "react"
import { 
  AlertTriangle, 
  Search, 
  ShieldCheck, 
  RefreshCw,
  Zap,
  CheckCircle2,
  XCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { detectSalesAnomalies, type AnomalyDetectionOutput } from "@/ai/flows/anomaly-detection-flow"
import { Badge } from "@/components/ui/badge"

export default function AnomalyDetectionPage() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<AnomalyDetectionOutput | null>(null)

  const handleScan = async () => {
    setScanning(true)
    try {
      // Simulate data processing delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      const res = await detectSalesAnomalies({
        salesData: [
          { date: "2024-03-01", amount: 1200 },
          { date: "2024-03-02", amount: 1350 },
          { date: "2024-03-03", amount: 8900 }, // Potential anomaly
          { date: "2024-03-04", amount: 1100 },
          { date: "2024-03-05", amount: 1250 },
        ],
        context: "Looking for sudden spikes in transaction amounts."
      })
      setResult(res)
    } catch (error) {
      console.error(error)
    } finally {
      setScanning(false)
    }
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Anomaly Detection</h1>
          <p className="text-muted-foreground">Identify irregular patterns, potential fraud, or reporting errors.</p>
        </div>
        <Button 
          className="bg-secondary hover:bg-secondary/90" 
          onClick={handleScan}
          disabled={scanning}
        >
          {scanning ? (
            <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Scanning Patterns...</>
          ) : (
            <><Zap className="mr-2 h-4 w-4" /> Start Global Scan</>
          )}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-l-4 border-l-emerald-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Safe Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,248</div>
            <p className="text-xs text-muted-foreground mt-1">Verified last 24h</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-orange-500">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Suspicious Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground mt-1">Requiring manual review</p>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-primary">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.2%</div>
            <p className="text-xs text-muted-foreground mt-1">Consistency score</p>
          </CardContent>
        </Card>
      </div>

      {!result && !scanning ? (
        <Card className="bg-muted/30 border-dashed border-2">
          <CardContent className="py-20 flex flex-col items-center justify-center text-center">
            <ShieldCheck className="h-16 w-16 text-muted-foreground mb-6 opacity-30" />
            <h3 className="text-xl font-headline font-bold mb-2">Ready for Analysis</h3>
            <p className="text-muted-foreground max-w-md">
              Click the "Start Global Scan" button to initiate an AI-powered review of recent movements.
            </p>
          </CardContent>
        </Card>
      ) : scanning ? (
        <Card>
          <CardContent className="py-20 space-y-8 flex flex-col items-center">
            <div className="relative h-24 w-24">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
              <div className="absolute inset-0 rounded-full border-t-4 border-primary animate-spin" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Search className="h-8 w-8 text-primary animate-pulse" />
              </div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold">Analyzing 15,402 Records</h3>
              <p className="text-muted-foreground">Running Isolation Forest models across all data points...</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className={result.anomaliesDetected ? "border-destructive/50 bg-destructive/5" : "border-emerald-500/50 bg-emerald-50/50"}>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2 text-xl">
                  {result.anomaliesDetected ? (
                    <AlertTriangle className="h-6 w-6 text-destructive" />
                  ) : (
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                  )}
                  {result.anomaliesDetected ? "Anomalies Detected" : "Data Integrity Verified"}
                </CardTitle>
                <Badge variant={result.anomaliesDetected ? "destructive" : "outline"}>
                  {result.anomaliesDetected ? "ACTION REQUIRED" : "NORMAL"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-lg text-foreground leading-relaxed">
                {result.description}
              </p>
            </CardContent>
          </Card>

          {result.anomaliesDetected && (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Affected Entities</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4">
                    <li className="flex justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="font-medium">Product: Standard Laptop Pro</span>
                      <span className="text-destructive font-bold">+642% spike</span>
                    </li>
                    <li className="flex justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="font-medium">Store Location: North Region</span>
                      <span className="text-destructive font-bold">Unusual volume</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Recommended Response</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">We recommend freezing stock movements for the identified entities until a manual audit is performed.</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="destructive">Freeze Stock</Button>
                    <Button size="sm" variant="outline">Flag for Review</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
