
"use client"

import { useState, useMemo } from "react"
import { 
  FileText, 
  Printer, 
  History, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  Search,
  Zap,
  Clock,
  ChevronRight,
  ShieldCheck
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
import { useLanguage } from "@/context/language-context"
import { useCollection, useFirestore, useUser } from "@/firebase"
import { collection, query, orderBy, addDoc, getDocs, where, limit, Timestamp } from "firebase/firestore"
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

export default function FiscalControlPage() {
  const { t, language } = useLanguage()
  const db = useFirestore()
  const { user } = useUser()
  const { toast } = useToast()
  
  const [generating, setGenerating] = useState<string | null>(null)
  const [reportPreview, setReportPreview] = useState<any | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const fiscalReportsRef = useMemo(() => {
    if (!db) return null
    return query(collection(db, "fiscal_reports"), orderBy("timestamp", "desc"))
  }, [db])

  const { data: reports, loading } = useCollection(fiscalReportsRef)

  const dateLocale = language === 'es' ? es : enUS

  const generateReport = async (type: 'X' | 'Z') => {
    if (!db || !user) return
    
    setGenerating(type)
    try {
      // 1. Obtener facturas del día (simulación de jornada fiscal)
      const now = new Date()
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      
      const invoicesQuery = query(
        collection(db, "invoices"),
        where("timestamp", ">=", startOfDay.toISOString())
      )
      
      const invoicesSnapshot = await getDocs(invoicesQuery)
      let totalGross = 0
      let totalTax = 0
      let invoiceCount = 0

      invoicesSnapshot.forEach(doc => {
        const data = doc.data()
        totalGross += Number(data.total || 0)
        invoiceCount++
      })

      // Cálculo de impuesto basado en configuración (15% por defecto)
      totalTax = totalGross * 0.15
      const totalNet = totalGross - totalTax

      const reportData = {
        type,
        timestamp: new Date().toISOString(),
        totalGross,
        totalTax,
        totalNet,
        invoiceCount,
        generatedBy: user.email || 'System'
      }

      setReportPreview(reportData)
      setIsPreviewOpen(true)
      
      toast({
        title: `Reporte ${type} Generado`,
        description: "Los datos han sido calculados correctamente.",
      })

    } catch (error) {
      console.error(error)
      toast({
        variant: "destructive",
        title: "Error Fiscal",
        description: "No se pudieron calcular los totales de la jornada.",
      })
    } finally {
      setGenerating(null)
    }
  }

  const finalizeReport = async () => {
    if (!db || !reportPreview) return
    
    try {
      await addDoc(collection(db, "fiscal_reports"), reportPreview)
      toast({
        title: "Reporte Guardado",
        description: `El Reporte ${reportPreview.type} ha sido registrado en la base de datos fiscal.`,
      })
      setIsPreviewOpen(false)
      if (reportPreview.type === 'Z') {
        // En un sistema real aquí se cerrarían las mesas o el turno
        toast({
          title: "Jornada Cerrada",
          description: "La jornada fiscal ha sido finalizada correctamente.",
        })
      }
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary flex items-center gap-3">
            <FileText className="h-8 w-8" />
            {t.fiscal.title}
          </h1>
          <p className="text-muted-foreground">{t.fiscal.subtitle}</p>
        </div>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="border-primary text-primary hover:bg-primary/5 font-bold"
            disabled={!!generating}
            onClick={() => generateReport('X')}
          >
            {generating === 'X' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Zap className="mr-2 h-4 w-4" />}
            {t.fiscal.reportX}
          </Button>
          <Button 
            className="bg-primary hover:bg-primary/90 font-bold shadow-lg"
            disabled={!!generating}
            onClick={() => generateReport('Z')}
          >
            {generating === 'Z' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
            {t.fiscal.reportZ}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest opacity-60">Ventas Brutas Hoy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-primary">$0.00</div>
            <p className="text-[10px] mt-2 text-muted-foreground font-bold italic">Cero: Sin reportes generados hoy.</p>
          </CardContent>
        </Card>
        <Card className="bg-secondary/5 border-secondary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest opacity-60">Documentos Emitidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-secondary">0</div>
            <p className="text-[10px] mt-2 text-muted-foreground font-bold">Desde el último Reporte Z.</p>
          </CardContent>
        </Card>
        <Card className="bg-white border-primary/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest opacity-60">Último Reporte Z</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-primary">---</div>
            <p className="text-[10px] mt-2 text-muted-foreground font-bold">Estado: Esperando Cierre.</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            {t.fiscal.history}
          </CardTitle>
          <CardDescription>Auditoría de todos los eventos X y Z registrados por la impresora fiscal virtual.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border overflow-hidden">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Sincronizando auditoría fiscal...</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="font-bold">{t.fiscal.type}</TableHead>
                    <TableHead className="font-bold">{t.fiscal.date}</TableHead>
                    <TableHead className="text-right font-bold">{t.fiscal.invoices}</TableHead>
                    <TableHead className="text-right font-bold">{t.fiscal.tax}</TableHead>
                    <TableHead className="text-right font-bold">{t.fiscal.total}</TableHead>
                    <TableHead className="text-right font-bold">Auditor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-12 text-muted-foreground italic">
                        No hay reportes fiscales generados aún.
                      </TableCell>
                    </TableRow>
                  ) : (
                    reports?.map((report) => (
                      <TableRow key={report.id} className="hover:bg-muted/30">
                        <TableCell>
                          <Badge className={report.type === 'Z' ? "bg-primary" : "bg-secondary"}>
                            REPORTE {report.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          {format(new Date(report.timestamp), "PPpp", { locale: dateLocale })}
                        </TableCell>
                        <TableCell className="text-right font-mono">{report.invoiceCount}</TableCell>
                        <TableCell className="text-right font-mono">${report.totalTax.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-black text-primary">${report.totalGross.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-xs opacity-60 font-bold">{report.generatedBy}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-md p-0 overflow-hidden bg-slate-50">
          <DialogHeader className="p-6 bg-primary text-primary-foreground border-b border-white/10">
            <DialogTitle className="flex items-center gap-2 text-2xl font-black uppercase tracking-tighter">
              <Printer className="h-6 w-6" />
              {t.fiscal.printPreview}
            </DialogTitle>
            <DialogDescription className="text-primary-foreground/70 font-bold">
              Confirmación de montos para Reporte {reportPreview?.type}.
            </DialogDescription>
          </DialogHeader>
          
          <div className="p-8 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-inner border border-primary/5 font-mono text-sm space-y-4">
              <div className="text-center border-b border-dashed pb-4 mb-4">
                <p className="font-black uppercase tracking-widest text-primary">AURORA HÍBRIDO - ERP</p>
                <p className="text-[10px] opacity-60 uppercase">CONTROL FISCAL V2.0</p>
              </div>
              
              <div className="flex justify-between">
                <span>REPORTE TIPO:</span>
                <span className="font-black">[{reportPreview?.type}]</span>
              </div>
              <div className="flex justify-between">
                <span>FECHA/HORA:</span>
                <span className="text-[10px] font-bold">
                  {reportPreview && format(new Date(reportPreview.timestamp), "dd/MM/yyyy HH:mm:ss")}
                </span>
              </div>
              <div className="flex justify-between">
                <span>FACTURAS EMITIDAS:</span>
                <span className="font-bold">{reportPreview?.invoiceCount}</span>
              </div>
              
              <div className="border-y border-dashed py-4 my-4 space-y-2">
                <div className="flex justify-between">
                  <span>VENTAS EXENTAS:</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between">
                  <span>VENTAS GRAVADAS:</span>
                  <span>${reportPreview?.totalNet.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span>TOTAL IVA (15%):</span>
                  <span>${reportPreview?.totalTax.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-black text-primary pt-2">
                <span>TOTAL BRUTO:</span>
                <span>${reportPreview?.totalGross.toFixed(2)}</span>
              </div>

              <div className="text-center pt-6 opacity-40 text-[10px]">
                <p>--- FIN DE REPORTE ---</p>
                <p>COD. VERIF: {Math.random().toString(36).substring(7).toUpperCase()}</p>
              </div>
            </div>

            {reportPreview?.type === 'Z' && (
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-orange-800 font-bold leading-tight">
                  {t.fiscal.confirmZ}
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="p-6 bg-white border-t gap-3">
            <Button variant="ghost" onClick={() => setIsPreviewOpen(false)} className="font-black text-xs uppercase flex-1 h-12">Cancelar</Button>
            <Button className="bg-primary hover:bg-primary/90 font-black text-xs uppercase flex-1 h-12 shadow-lg" onClick={finalizeReport}>
              <CheckCircle2 className="mr-2 h-4 w-4" /> Ejecutar Impresión
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
