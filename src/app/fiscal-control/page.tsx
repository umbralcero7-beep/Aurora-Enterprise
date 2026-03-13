
"use client"

import { useState, useMemo } from "react"
import { 
  FileText, 
  Printer, 
  History, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Zap,
  ShieldCheck,
  Banknote,
  CreditCard,
  Smartphone,
  TrendingUp,
  ClipboardCheck,
  PackageCheck,
  BrainCircuit,
  Calculator,
  X,
  AlertTriangle,
  Truck,
  ShoppingBag,
  ListOrdered,
  Hash
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from "@/firebase"
import { collection, query, orderBy, getDocs, where, doc, setDoc, limit } from "firebase/firestore"
import { format } from "date-fns"
import { es, enUS } from "date-fns/locale"
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { cn, formatCurrencyDetailed } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

export default function FiscalControlPage() {
  const { language } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  const router = useRouter()
  
  const [generating, setGenerating] = useState<string | null>(null)
  const [reportPreview, setReportPreview] = useState<any | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [isClosureSuccessOpen, setIsClosureSuccessOpen] = useState(false)
  
  const [cashInDrawer, setCashInDrawer] = useState<string>("")
  const [showCashCount, setShowCashCount] = useState(false)

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user?.email) return null;
    return doc(db, "users", user.email.toLowerCase());
  }, [db, user?.email]);

  const { data: profile } = useDoc(userProfileRef);

  const emailLower = user?.email?.toLowerCase();
  const isSuperUser = emailLower === 'umbralcero7@gmail.com' || emailLower === 'amaroisaias611@gmail.com';
  const effectiveBusinessId = profile?.businessId || (isSuperUser ? 'matu' : null);
  const effectiveVenueName = profile?.assignedVenue || 'Sede Central';

  // Cargamos facturas y domicilios para filtrado local (Mejor rendimiento Offline)
  const invoicesRef = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "invoices"),
      where("businessId", "==", effectiveBusinessId)
    )
  }, [db, effectiveBusinessId])

  const deliveriesRef = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "deliveries"),
      where("venueId", "==", effectiveBusinessId)
    )
  }, [db, effectiveBusinessId])

  // Aumentamos el límite para asegurar que detectamos el último Z
  const fiscalReportsRef = useMemoFirebase(() => {
    if (!db || !effectiveBusinessId) return null
    return query(
      collection(db, "fiscal_reports"), 
      where("businessId", "==", effectiveBusinessId),
      orderBy("timestamp", "desc"),
      limit(50)
    )
  }, [db, effectiveBusinessId])

  const { data: allInvoices, isLoading: invoicesLoading } = useCollection(invoicesRef)
  const { data: allDeliveries, isLoading: deliveriesLoading } = useCollection(deliveriesRef)
  const { data: reports, isLoading: reportsLoading } = useCollection(fiscalReportsRef)

  const sessionStartIso = useMemo(() => {
    const lastZ = reports?.find(r => r.type === 'Z');
    if (lastZ) return lastZ.timestamp;
    
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d.toISOString()
  }, [reports])

  const todayInvoices = useMemo(() => {
    if (!allInvoices) return []
    return allInvoices.filter(inv => (inv.timestamp || "") > sessionStartIso)
  }, [allInvoices, sessionStartIso])

  const todayDeliveries = useMemo(() => {
    if (!allDeliveries) return []
    return allDeliveries.filter(d => (d.createdAt || "") > sessionStartIso && d.status !== 'Anulado')
  }, [allDeliveries, sessionStartIso])

  const dateLocale = language === 'es' ? es : enUS

  const stats = useMemo(() => {
    const invoiceStats = (todayInvoices || []).reduce((acc, inv) => {
      const amt = Number(inv.total || 0)
      acc.total += amt
      acc.count += 1
      if (inv.paymentMethod === 'Efectivo') acc.cash += amt
      if (inv.paymentMethod === 'Datafono') acc.card += amt
      if (inv.paymentMethod === 'Nequi') acc.digital += amt
      return acc
    }, { total: 0, count: 0, cash: 0, card: 0, digital: 0 })

    const deliveryTotal = (todayDeliveries || []).reduce((acc, d) => acc + (Number(d.total) || 0), 0)
    const deliveryCount = todayDeliveries?.length || 0

    return {
      ...invoiceStats,
      totalCombined: invoiceStats.total + deliveryTotal,
      deliveryCount,
      deliveryTotal,
      posCount: invoiceStats.count,
      posTotal: invoiceStats.total,
      count: invoiceStats.count + deliveryCount
    }
  }, [todayInvoices, todayDeliveries])

  const printFiscalReport = (report: any) => {
    const windowPrint = window.open('', '', 'width=600,height=800');
    if (windowPrint) {
      const formattedDate = format(new Date(report.timestamp), 'dd-MM-yyyy');
      const docTitle = `Reporte_${report.type}_Serial_${report.reportNumber}_${formattedDate}`;
      
      windowPrint.document.write(`
        <html>
          <head>
            <title>${docTitle}</title>
            <style>
              body { font-family: 'Courier New', Courier, monospace; padding: 20px; font-size: 12px; line-height: 1.4; color: #000; width: 300px; margin: 0 auto; }
              .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 15px; }
              .section { margin-bottom: 15px; border-bottom: 1px dashed #ccc; padding-bottom: 10px; }
              .section-title { font-weight: bold; display: block; margin-bottom: 5px; text-transform: uppercase; }
              table { width: 100%; border-collapse: collapse; }
              table td { padding: 2px 0; }
              .grand-total { border: 2px solid #000; padding: 10px; text-align: center; margin-top: 15px; }
              .signature { margin-top: 40px; border-top: 1px solid #000; text-align: center; padding-top: 5px; font-size: 10px; }
              .serial-box { background: #000; color: #fff; padding: 5px; margin-bottom: 10px; font-weight: bold; font-size: 14px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div style="font-weight: black; font-size: 16px;">AURORA OS</div>
              <div class="serial-box">REPORTE ${report.type} SERIAL: #${report.reportNumber}</div>
              <div style="font-size: 9px; text-transform: uppercase;">${effectiveVenueName}</div>
              <div style="font-size: 11px; font-weight: bold; margin-top: 5px;">FECHA CIERRE: ${format(new Date(report.timestamp), 'dd/MM/yyyy HH:mm')}</div>
            </div>

            <div class="section">
              <span class="section-title">CANALES DE VENTA</span>
              <table>
                <tr><td>VENTAS POS (${report.posCount}):</td><td align="right">$${report.posTotal.toLocaleString()}</td></tr>
                <tr><td>DOMICILIOS (${report.deliveryCount}):</td><td align="right">$${report.deliveryTotal.toLocaleString()}</td></tr>
              </table>
            </div>

            <div class="section">
              <span class="section-title">DESGLOSE DE RECAUDO</span>
              <table>
                <tr><td>EFECTIVO (SISTEMA):</td><td align="right">$${report.breakdown.cash.toLocaleString()}</td></tr>
                ${report.type === 'Z' ? `
                  <tr><td>EFECTIVO (CONTEO):</td><td align="right">$${(report.actualCashCount || 0).toLocaleString()}</td></tr>
                  <tr style="font-weight:bold;"><td>DIFERENCIA:</td><td align="right">$${(report.discrepancy || 0).toLocaleString()}</td></tr>
                ` : ''}
                <tr><td>DATÁFONO:</td><td align="right">$${report.breakdown.card.toLocaleString()}</td></tr>
                <tr><td>NEQUI/DIGITAL:</td><td align="right">$${report.breakdown.digital.toLocaleString()}</td></tr>
              </table>
            </div>

            <div class="grand-total">
              <div style="font-size: 10px; font-weight: bold;">TOTAL BRUTO SESIÓN</div>
              <div style="font-size: 22px; font-weight: black;">$${report.totalGross.toLocaleString()}</div>
            </div>

            <div class="signature">FIRMA RESPONSABLE DE TURNO</div>
            <div class="signature">FIRMA ADMINISTRACIÓN / AUDITOR</div>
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

  const generateReport = (type: 'X' | 'Z') => {
    if (!db || !user || !effectiveBusinessId) {
      toast({ variant: "destructive", title: "Atención", description: "Identidad no cargada. Reintenta." });
      return;
    }
    
    setGenerating(type)
    const totalGross = stats.totalCombined
    const totalTax = totalGross * 0.15
    const totalNet = totalGross - totalTax
    const nextSerial = (reports?.length || 0) + 1

    const reportData = {
      type,
      reportNumber: nextSerial,
      timestamp: new Date().toISOString(),
      totalGross,
      totalTax,
      totalNet,
      invoiceCount: stats.count,
      posCount: stats.posCount,
      posTotal: stats.posTotal,
      deliveryCount: stats.deliveryCount,
      deliveryTotal: stats.deliveryTotal,
      breakdown: {
        cash: stats.cash,
        card: stats.card,
        digital: stats.digital
      },
      generatedBy: user.email || 'System',
      businessId: effectiveBusinessId,
      venueId: effectiveBusinessId,
      assignedVenue: effectiveVenueName
    }

    setReportPreview(reportData)
    
    if (type === 'Z') {
      setShowCashCount(true)
    } else {
      setIsPreviewOpen(true)
    }
    
    setGenerating(null)
  }

  const handleConfirmCashCount = () => {
    const actualCash = Number(cashInDrawer) || 0
    const expectedCash = reportPreview.breakdown.cash
    const discrepancy = actualCash - expectedCash

    setReportPreview({
      ...reportPreview,
      actualCashCount: actualCash,
      discrepancy: discrepancy
    })
    
    setShowCashCount(false)
    setIsPreviewOpen(true)
  }

  const finalizeReport = () => {
    if (!db || !reportPreview || !effectiveBusinessId) return
    
    const reportRef = doc(collection(db, "fiscal_reports"))
    const finalData = { 
      ...reportPreview, 
      id: reportRef.id,
      finalizedAt: new Date().toISOString(),
      businessId: effectiveBusinessId // Doble verificación para Reglas de Seguridad
    }

    if (reportPreview.type === 'Z') {
      printFiscalReport(finalData);
    }

    setDoc(reportRef, finalData)
      .then(() => {
        toast({
          title: "Reporte Guardado",
          description: `Cierre ${reportPreview.type} #${reportPreview.reportNumber} registrado exitosamente.`,
        })
        setIsPreviewOpen(false)
        setReportPreview(null)
        setCashInDrawer("")
        if (reportPreview.type === 'Z') {
          setIsClosureSuccessOpen(true)
        }
      })
      .catch(async (err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: reportRef.path,
          operation: 'create',
          requestResourceData: finalData
        }))
      })
  }

  return (
    <div className="p-10 space-y-10 bg-white min-h-full font-body max-w-[1600px] mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-slate-900 uppercase flex items-center gap-4">
            <FileText className="h-8 w-8 text-primary" />
            Control Fiscal • {effectiveVenueName}
          </h1>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest mt-1 italic">Gestión de cierres serializados y auditoría multi-canal.</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Button 
            variant="outline" 
            className="rounded-xl h-12 border-primary text-primary font-black text-[9px] uppercase tracking-widest px-6"
            disabled={!!generating || invoicesLoading}
            onClick={() => generateReport('X')}
          >
            {generating === 'X' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
            Auditoría Parcial (X)
          </Button>
          <Button 
            className="bg-primary hover:bg-primary/90 rounded-xl h-12 font-black text-[9px] uppercase tracking-widest px-8 shadow-xl shadow-primary/20"
            disabled={!!generating || invoicesLoading}
            onClick={() => generateReport('Z')}
          >
            {generating === 'Z' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
            Cerrar Jornada (Z)
          </Button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <Card className="bg-slate-900 text-white border-none shadow-2xl rounded-[2.5rem] p-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recaudado Sesión Abierta</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black text-primary tracking-tighter">
              {formatCurrencyDetailed(stats.totalCombined)}
            </div>
            <div className="flex items-center gap-2 mt-4 text-[9px] font-black uppercase text-emerald-400 tracking-widest">
              <TrendingUp className="h-3 w-3" /> 
              Desde {format(new Date(sessionStartIso), 'HH:mm (dd/MM)')}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2.5rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ventas del POS</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-black uppercase text-slate-500">Tickets POS</span>
              <span className="font-black text-slate-900">{stats.posCount}</span>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tighter">{formatCurrencyDetailed(stats.posTotal)}</div>
          </CardContent>
        </Card>

        <Card className="bg-slate-50 border-slate-100 shadow-xl rounded-[2.5rem] p-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ventas Domicilios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-black uppercase text-slate-500">Entregas</span>
              <span className="font-black text-slate-900">{stats.deliveryCount}</span>
            </div>
            <div className="text-2xl font-black text-secondary tracking-tighter">{formatCurrencyDetailed(stats.deliveryTotal)}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[2.5rem] border-slate-100 shadow-2xl overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-8 px-10">
          <CardTitle className="text-lg flex items-center gap-3 font-black uppercase tracking-tighter text-slate-900">
            <History className="h-5 w-5 text-primary" />
            Historial de Auditorías
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow className="border-b border-slate-100">
                <TableHead className="font-black text-[10px] uppercase tracking-widest py-6 px-10">Serial / Tipo</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-widest">Fecha</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest">Discrepancia</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-widest px-10">Total Bruto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reportsLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-24"><Loader2 className="h-10 w-10 animate-spin mx-auto text-primary"/></TableCell></TableRow>
              ) : reports?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-32 text-slate-400 font-bold italic">No hay cierres registrados.</TableCell></TableRow>
              ) : (
                reports.map((report) => (
                  <TableRow key={report.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                    <TableCell className="px-10 py-6">
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-400 text-[10px]">#{report.reportNumber}</span>
                        <Badge className={cn("font-black uppercase text-[9px] rounded-full px-4", report.type === 'Z' ? "bg-primary text-white" : "bg-secondary text-white")}>
                          {report.type}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-[10px] font-black text-slate-500 uppercase">
                      {format(new Date(report.timestamp), "PPpp", { locale: dateLocale })}
                    </TableCell>
                    <TableCell className="text-right">
                      {report.type === 'Z' ? (
                        <span className={cn("font-mono font-black text-[10px]", (report.discrepancy || 0) < 0 ? "text-destructive" : "text-emerald-500")}>
                          {formatCurrencyDetailed(report.discrepancy || 0)}
                        </span>
                      ) : <span className="text-slate-200">---</span>}
                    </TableCell>
                    <TableCell className="text-right font-black text-primary text-lg tracking-tighter px-10">{formatCurrencyDetailed(report.totalGross)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showCashCount} onOpenChange={setShowCashCount}>
        <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black uppercase">Conteo de Caja (Z)</DialogTitle>
            <DialogDescription className="text-xs font-bold text-slate-400 italic">Ingresa el monto real de efectivo físico.</DialogDescription>
          </DialogHeader>
          <div className="py-8 space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-slate-400 ml-2">Efectivo Real</Label>
              <Input type="number" placeholder="0.00" value={cashInDrawer} onChange={(e) => setCashInDrawer(e.target.value)} className="h-16 rounded-2xl bg-slate-50 border-none font-black text-2xl text-primary" />
            </div>
          </div>
          <DialogFooter>
            <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-white rounded-xl font-black text-[10px] uppercase" onClick={handleConfirmCashCount} disabled={!cashInDrawer}>
              Confirmar Conteo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-md p-0 overflow-hidden bg-white rounded-[2.5rem] border-none shadow-2xl">
          <DialogHeader className="p-8 bg-slate-900 text-white">
            <DialogTitle className="flex items-center gap-3 text-2xl font-black uppercase">
              <Printer className="h-6 w-6 text-primary" />
              Recibo Auditoría #{reportPreview?.reportNumber}
            </DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="max-h-[60vh] p-10">
            <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 font-mono text-[11px] space-y-4">
              <div className="text-center border-b border-dashed pb-6 mb-6">
                <p className="font-black uppercase tracking-[0.3em] text-slate-900">AURORA OS</p>
                <p className="text-[9px] opacity-60 uppercase mt-1">{effectiveVenueName}</p>
              </div>
              
              <div className="flex justify-between"><span>SERIAL REPORTE:</span><span className="font-black text-primary">#{reportPreview?.reportNumber}</span></div>
              <div className="flex justify-between"><span>TIPO CIERRE:</span><span className="font-black">{reportPreview?.type}</span></div>
              
              <div className="border-y border-dashed py-6 my-6 space-y-3">
                <div className="flex justify-between"><span>VENTAS POS:</span><span>{formatCurrencyDetailed(reportPreview?.posTotal || 0)}</span></div>
                <div className="flex justify-between"><span>DOMICILIOS:</span><span>{formatCurrencyDetailed(reportPreview?.deliveryTotal || 0)}</span></div>
                <div className="h-px bg-slate-200 border-dashed w-full my-2" />
                <div className="flex justify-between"><span>EFECTIVO:</span><span>{formatCurrencyDetailed(reportPreview?.breakdown.cash || 0)}</span></div>
                {reportPreview?.type === 'Z' && (
                  <div className="flex justify-between font-black"><span>DIFERENCIA:</span><span className={cn((reportPreview?.discrepancy || 0) < 0 ? "text-destructive" : "text-emerald-600")}>{formatCurrencyDetailed(reportPreview?.discrepancy || 0)}</span></div>
                )}
              </div>

              <div className="flex justify-between text-3xl font-black text-slate-900 pt-2 tracking-tighter">
                <span>TOTAL</span>
                <span>{formatCurrencyDetailed(reportPreview?.totalGross || 0)}</span>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="p-8 bg-slate-50 border-t flex gap-4">
            <Button variant="ghost" onClick={() => setIsPreviewOpen(false)} className="flex-1 font-black text-[10px] uppercase">Cancelar</Button>
            <Button className="bg-primary flex-1 font-black text-[10px] uppercase h-14 rounded-2xl" onClick={finalizeReport}>
              Confirmar Cierre
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isClosureSuccessOpen} onOpenChange={setIsClosureSuccessOpen}>
        <DialogContent className="max-w-md rounded-[2.5rem] p-10 bg-white text-center">
          <div className="h-20 w-20 bg-emerald-500 text-white rounded-full mx-auto flex items-center justify-center shadow-xl mb-6">
            <ShieldCheck className="h-10 w-10" />
          </div>
          <DialogTitle className="text-2xl font-black uppercase mb-2">Jornada Cerrada</DialogTitle>
          <DialogDescription className="text-xs font-bold text-slate-400 italic mb-8">El sistema se ha reiniciado para la siguiente sesión.</DialogDescription>
          <Button className="w-full h-14 bg-primary rounded-2xl font-black text-[10px] uppercase" onClick={() => setIsClosureSuccessOpen(false)}>
            Finalizar
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
